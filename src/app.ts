import { Hono } from 'hono';
import { AD_FRAME_ORIGIN, AD_PARENT_ORIGIN, adDocument, adFramePolicy, adsterraUnits, socialBarObserver } from './lib/adsterra';
import { localizedSignalLabel } from './data/global-signals';
import { getTypeById } from './data/types';
import { localizeType } from './data/type-locales';
import type { Env } from './env';
import { evidenceLabels, secondaryAura, typeIdFromUsername, MAX_BIO_LENGTH, MAX_TWEETS_LENGTH } from './lib/analyzer';
import { resolveAnalysis } from './lib/assist/router';
import { recordAnalysis, recordResultEvent } from './lib/metrics';
import { asLocale, homePath, LOCALES, type Locale } from './lib/locale';
import { cardPath, parseResultParams } from './lib/result-url';
import { buildTweetIntentUrl } from './lib/share';
import { ANONYMOUS_HANDLE, normalizeUsername } from './lib/username';
import { getAdsConfig } from './views/ads';
import { contactPage, contactPath } from './views/contact';
import { resultPage } from './views/result';

const app = new Hono<{ Bindings: Env }>();
const labelsFor = (keys: Parameters<typeof evidenceLabels>[0], locale: Locale) =>
  locale === 'ko' ? evidenceLabels(keys) : keys.map(k => localizedSignalLabel(k, locale));
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  const banner = c.req.path === '/api/ad-banner' || c.req.path === '/api/ad-social';
  c.header('Referrer-Policy', banner ? 'strict-origin' : 'no-referrer');
  if (!banner || new URL(c.req.url).origin !== AD_FRAME_ORIGIN) {
    c.header('X-Frame-Options', banner ? 'SAMEORIGIN' : 'DENY');
  }
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
});
type Raw = { username?: unknown; nickname?: unknown; bio?: unknown; tweets?: unknown; mode?: unknown; lang?: unknown };
type InputError = 'empty' | 'empty_text' | 'empty_nickname' | 'invalid_username';
function readInput(raw: Raw) {
  const str = (v: unknown) => typeof v === 'string' ? v : '';
  const bio = str(raw.bio).trim().slice(0, MAX_BIO_LENGTH);
  const tweets = str(raw.tweets).trim().slice(0, MAX_TWEETS_LENGTH);
  const oldName = str(raw.username).trim();
  const locale = asLocale(raw.lang);
  const error = (error: InputError) => ({ error, locale });
  if (raw.mode === 'text' || bio || tweets) {
    if (!bio && !tweets) return error('empty_text');
    return { username: ANONYMOUS_HANDLE, bio, tweets, locale } as const;
  }
  if (raw.mode === 'draw') {
    const name = str(raw.nickname).trim().normalize('NFKC').slice(0, 64);
    if (!name) return error('empty_nickname');
    return { username: name, locale } as const;
  }
  if (!oldName) return error('empty');
  const username = normalizeUsername(oldName);
  if (!username) return error('invalid_username');
  return { username, locale } as const;
}

app.post('/analyze', async (c) => {
  const raw = await c.req.parseBody();
  const input = readInput(raw);
  if ('error' in input) return c.redirect(homePath(input.locale) + '?error=' + input.error, 303);
  // 자체 엔진이 항상 먼저 판정한다. Gemini Assist 는 기본 OFF 이며 어떤 실패도 엔진 결과로 이어진다.
  const { result: r, assist } = await resolveAnalysis(input, c.env);
  recordAnalysis(c.env, input.locale, r, assist);
  if (raw.view === 'personal' && r.mode === 'text') {
    const locale = input.locale;
    const origin = new URL(c.req.url).origin;
    const type = localizeType(getTypeById(r.typeId)!, locale);
    const link = (lang: Locale) => new URL(cardPath(r.typeId, 'text', lang), origin).href;
    const canonicalUrl = link(locale);
    const secondary = secondaryAura(r);
    const frameOrigin = origin === AD_PARENT_ORIGIN ? AD_FRAME_ORIGIN : '';
    const units = adsterraUnits(c.env);
    c.header('Cache-Control', 'private, no-store');
    return c.html(resultPage({
      type, locale, mode: 'text', canonicalUrl, ogImage: origin + `/og/types/${r.typeId}.jpg`,
      alternates: Object.fromEntries(LOCALES.map(lang => [lang, link(lang)])) as Record<Locale,string>,
      tweetIntentUrl: buildTweetIntentUrl(type, canonicalUrl, locale),
      evidenceLabels: labelsFor(r.evidence, locale),
      personal: {
        lowInformation: r.detail?.sufficiency === 'low',
        signals: labelsFor((r.detail?.signals ?? []).filter(signal => !r.evidence.includes(signal)).slice(0, 3), locale),
        secondary: secondary && {
          type: localizeType(getTypeById(secondary.typeId)!, locale),
          reason: labelsFor([secondary.signal], locale)[0]!,
        },
      },
      ads: getAdsConfig(undefined), adFrameOrigin: frameOrigin,
      adsterra: Boolean(frameOrigin && (units.bannerKey || units.bannerHtml)),
      socialBar: Boolean(frameOrigin && units.socialBar), popunder: '', metrics: c.env?.AURA_METRICS === 'log',
    }));
  }
  return c.redirect(cardPath(r.typeId, r.mode, input.locale, r.evidence), 303);
});

app.post('/api/analyze', async (c) => {
  let data: unknown;
  try { data = await c.req.json(); } catch { return c.json({ ok: false, error: 'invalid_json' }, 400); }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return c.json({ ok: false, error: 'invalid_json' }, 400);
  const input = readInput(data);
  if ('error' in input) return c.json({ ok: false, error: input.error }, 400);
  const { result: r, assist } = await resolveAnalysis(input, c.env);
  recordAnalysis(c.env, input.locale, r, assist);
  const type = localizeType(getTypeById(r.typeId)!, input.locale);
  return c.json({ ok: true, mode: r.mode, type, evidence: labelsFor(r.evidence, input.locale),
    url: new URL(cardPath(r.typeId, r.mode, input.locale), c.req.url).href, ranking: r.ranking });
});

app.get('/api/ad-banner', c => {
  const { bannerKey, bannerHtml } = adsterraUnits(c.env);
  const code = bannerKey
    ? `<script>window.atOptions={key:'${bannerKey}',format:'iframe',height:250,width:300,params:{}};</script>
<script data-cfasync="false" src="https://bicea.org/22/${bannerKey}"></script>`
    : bannerHtml;
  c.header('Cache-Control', 'no-store');
  if (!code) return c.notFound();
  c.header('X-Robots-Tag', 'noindex');
  c.header('Content-Security-Policy', adFramePolicy(new URL(c.req.url).origin));
  return c.html(adDocument(code));
});

app.get('/api/ad-social', c => {
  const { socialBar } = adsterraUnits(c.env);
  c.header('Cache-Control', 'no-store');
  if (!socialBar) return c.body(null, 204);
  c.header('X-Robots-Tag', 'noindex');
  c.header('Content-Security-Policy', adFramePolicy(new URL(c.req.url).origin));
  return c.html(adDocument(socialBarObserver + `<script data-cfasync="false" src="${socialBar}"></script>`));
});

app.post('/api/e', async c => {
  if (c.env?.AURA_METRICS !== 'log') return c.body(null, 204);
  // WebKit can omit the beacon Origin under no-referrer. Fetch metadata still identifies the same-origin request.
  const origin = c.req.header('origin');
  const sameOrigin = origin === new URL(c.req.url).origin ||
    ((!origin || origin === 'null') && c.req.header('sec-fetch-site') === 'same-origin');
  if (!sameOrigin) return c.body(null, 403);
  const length = Number(c.req.header('content-length'));
  if (!Number.isInteger(length) || length < 1 || length > 256) return c.body(null, 400);
  const body = new URLSearchParams(await c.req.text());
  recordResultEvent(body);
  return c.body(null, 204);
});

app.get('/contact', c => {
  const locale = asLocale(c.req.query('lang'));
  const a = parseResultParams(c.req.query('a'), undefined).typeId;
  const b = parseResultParams(c.req.query('b'), undefined).typeId;
  const url = new URL(c.req.url);
  if (a && b && url.pathname + url.search !== contactPath(a, locale, b)) {
    return c.redirect(contactPath(a, locale, b), 302);
  }
  return c.html(contactPage(url.origin, locale, a, a ? b : undefined));
});

app.get('/result/card', (c) => {
  const locale = asLocale(c.req.query('lang'));
  const { typeId, evidence } = parseResultParams(c.req.query('t'), c.req.query('e'));
  if (!typeId) return c.redirect(homePath(locale), 302);
  const preview = c.req.query('sample') === '1';
  const mode = !preview && c.req.query('m') === 'draw' ? 'username' : 'text';
  const type = localizeType(getTypeById(typeId)!, locale);
  const url = new URL(c.req.url);
  const link = (lang: Locale, withEvidence = false) => {
    const target = new URL(cardPath(typeId, mode, lang, withEvidence && !preview ? evidence : []), url.origin);
    if (preview) target.searchParams.set('sample', '1');
    return target.href;
  };
  const canonicalUrl = link(locale);
  const alternates = Object.fromEntries(LOCALES.map(l => [l, link(l, true)])) as Record<Locale, string>;
  const ogImage = url.origin + `/og/types/${typeId}.jpg`;
  const publicResult = !c.req.query('e') && (preview || mode === 'text');
  const frameOrigin = url.origin === AD_PARENT_ORIGIN ? AD_FRAME_ORIGIN : '';
  const frameEligible = publicResult || Boolean(frameOrigin);
  const units = adsterraUnits(c.env);
  const popunderEligible = publicResult && !preview &&
    [...url.searchParams].every(([key, value]) =>
      (key === 't' && value === String(typeId)) || (key === 'lang' && value === locale));
  const labels = !preview && mode === 'text' ? labelsFor(evidence, locale) : [];
  c.header('Cache-Control', evidence.length ? 'private, no-store' : 'no-cache');
  return c.html(resultPage({ type, locale, mode, preview, evidenceLabels: labels,
    canonicalUrl, alternates, ogImage, tweetIntentUrl: buildTweetIntentUrl(type, canonicalUrl, locale), ads: getAdsConfig(c.env),
    adsterra: Boolean(frameEligible && (units.bannerKey || units.bannerHtml)),
    adFrameOrigin: frameOrigin,
    socialBar: Boolean(frameEligible && units.socialBar),
    popunder: popunderEligible ? units.popunder : '',
    metrics: c.env?.AURA_METRICS === 'log' }));
});

// Preserve earlier links but never show or re-share their account identifiers.
app.get('/result/:username', (c) => {
  const username = normalizeUsername(c.req.param('username'));
  const locale = asLocale(c.req.query('lang'));
  if (!username) return c.redirect(homePath(locale), 302);
  const { typeId } = parseResultParams(c.req.query('t'), undefined);
  return c.redirect(cardPath(typeId ?? typeIdFromUsername(username), typeId ? 'text' : 'username', locale), 302);
});
app.notFound((c) => c.redirect('/', 302));
app.onError((err, c) => {
  console.error('[AuraCheck] request failed:', err.name);
  return c.text('AuraCheck could not load this result. Please try again.', 500);
});
export default app;
