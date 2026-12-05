/**
 * AuraCheck 서버 (Hono)
 *
 * Cloudflare Pages Functions 로 실행된다 (functions/[[path]].ts 가 이 앱을 연결).
 * 정적 파일(홈, CSS, JS, 이미지)은 Pages 가 직접 서빙하고, 아래 경로만 여기로 온다.
 * (public/_routes.json 에서 지정 → 무료 플랜의 Functions 호출 수를 아낀다)
 *
 *   POST /analyze           폼 제출 → 분석 → 결과 페이지로 303 리다이렉트 (JS 없어도 동작)
 *   POST /api/analyze       같은 분석을 JSON 으로 (나중에 SPA/앱에서 쓰기 용)
 *   GET  /result/:username  결과 페이지 (동적 OG 메타태그 포함)
 */
import { Hono } from 'hono';
import { SITE, USE_TYPE_OG_IMAGES } from './config';
import { getTypeById } from './data/types';
import type { Env } from './env';
import { analyze, evidenceLabels, typeIdFromUsername, MAX_BIO_LENGTH, MAX_TWEETS_LENGTH } from './lib/analyzer';
import { buildResultPath, parseResultParams } from './lib/result-url';
import { buildTweetIntentUrl } from './lib/share';
import { ANONYMOUS_HANDLE, normalizeUsername } from './lib/username';
import { getAdsConfig } from './views/ads';
import { resultPage } from './views/result';

const app = new Hono<{ Bindings: Env }>();

// ─────────────────────────────────────────────────────────────
// 공통 응답 헤더
// ─────────────────────────────────────────────────────────────
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

// ─────────────────────────────────────────────────────────────
// 입력 검증
// ─────────────────────────────────────────────────────────────
type InputError = 'empty' | 'invalid_username';

interface ValidInput {
  username: string;
  bio: string;
  tweets: string;
}

function readInput(raw: { username?: unknown; bio?: unknown; tweets?: unknown }): ValidInput | { error: InputError } {
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const usernameRaw = str(raw.username).trim();
  const bio = str(raw.bio).slice(0, MAX_BIO_LENGTH);
  const tweets = str(raw.tweets).slice(0, MAX_TWEETS_LENGTH);
  const hasText = bio.trim().length > 0 || tweets.trim().length > 0;

  if (!usernameRaw && !hasText) return { error: 'empty' };

  if (usernameRaw) {
    const username = normalizeUsername(usernameRaw);
    if (!username) return { error: 'invalid_username' };
    return { username, bio, tweets };
  }
  // 아이디 없이 텍스트만 넣은 경우
  return { username: ANONYMOUS_HANDLE, bio, tweets };
}

// ─────────────────────────────────────────────────────────────
// POST /analyze — HTML 폼 제출
// ─────────────────────────────────────────────────────────────
app.post('/analyze', async (c) => {
  const body = await c.req.parseBody();
  const input = readInput(body);
  if ('error' in input) {
    return c.redirect(`/?error=${input.error}`, 303);
  }
  const result = analyze(input);
  // 303: 새로고침해도 폼이 다시 제출되지 않게 (POST → GET)
  return c.redirect(buildResultPath(input.username, result), 303);
});

// ─────────────────────────────────────────────────────────────
// POST /api/analyze — JSON API
//   요청: { "username": "...", "bio": "...", "tweets": "..." }
// ─────────────────────────────────────────────────────────────
app.post('/api/analyze', async (c) => {
  let json: Record<string, unknown>;
  try {
    json = await c.req.json();
  } catch {
    return c.json({ ok: false, error: 'invalid_json' }, 400);
  }
  const input = readInput(json ?? {});
  if ('error' in input) return c.json({ ok: false, error: input.error }, 400);

  const result = analyze(input);
  const type = getTypeById(result.typeId)!;
  const origin = new URL(c.req.url).origin;

  return c.json({
    ok: true,
    username: input.username,
    mode: result.mode,
    type: {
      id: type.id,
      name: type.name,
      roast: type.roast,
      strength: type.strength,
      weakness: type.weakness,
    },
    evidence: evidenceLabels(result.evidence),
    url: origin + buildResultPath(input.username, result),
    ranking: result.ranking,
  });
});

// ─────────────────────────────────────────────────────────────
// GET /result/:username — 결과 페이지
// ─────────────────────────────────────────────────────────────
app.get('/result/:username', (c) => {
  const username = normalizeUsername(c.req.param('username'));
  if (!username) return c.redirect('/?error=invalid_username', 302);

  // ?t= 가 유효하면 텍스트 분석 결과, 아니면 아이디 해시로 결정
  const parsed = parseResultParams(c.req.query('t'), c.req.query('e'));
  const mode = parsed.typeId ? 'text' : 'username';
  const typeId = parsed.typeId ?? typeIdFromUsername(username);
  const type = getTypeById(typeId)!;

  // 절대 URL (pages.dev 든 커스텀 도메인이든 요청 들어온 도메인 기준)
  const origin = new URL(c.req.url).origin;
  const canonicalUrl =
    origin + buildResultPath(username, { typeId, evidence: parsed.evidence, mode });
  const ogImage = origin + (USE_TYPE_OG_IMAGES ? `/og/types/${typeId}.png` : SITE.defaultOgImage);

  // 결과는 URL 만으로 결정되므로 캐시해도 안전하다
  c.header('Cache-Control', 'public, max-age=600');

  return c.html(
    resultPage({
      type,
      username,
      mode,
      evidenceLabels: evidenceLabels(parsed.evidence),
      canonicalUrl,
      ogImage,
      tweetIntentUrl: buildTweetIntentUrl(type, canonicalUrl),
      ads: getAdsConfig(c.env),
    }),
  );
});

// '/result' 만 치고 들어온 경우 등
app.notFound((c) => c.redirect('/', 302));

app.onError((err, c) => {
  console.error('[AuraCheck] unhandled error', err);
  return c.text('서버가 잠깐 매운맛을 못 견뎠다. 잠시 후 다시 시도해줘.', 500);
});

export default app;
