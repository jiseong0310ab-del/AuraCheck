import { appStyleUrl, appScriptUrl } from '../src/ui-assets';
import { describe, expect, it } from 'vitest';
import app from '../src/app';
import { getTypeById } from '../src/data/types';
import { typeIdFromUsername } from '../src/lib/analyzer';

const BASE = 'https://auracheck.test';
const AGENT = 'synthetic_private_handle';
const form = (body: Record<string,string>) => app.request(BASE + '/analyze',{method:'POST',body:new URLSearchParams(body)});
const json = (body: string) => app.request(BASE + '/api/analyze',{method:'POST',headers:{'content-type':'application/json'},body});

describe('POST /analyze', () => {
  it('analyzes text, but never stores the handle or writing in the result URL', async () => {
    const res = await form({ mode:'text', username:AGENT, tweets:'RT @a: x\nRT @b: y\nRT @c: z' });
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toMatch(/^\/result\/card\?t=21/);
    expect(res.headers.get('location')).not.toContain(AGENT);
    expect(res.headers.get('location')).not.toContain('RT');
  });
  it('does not use supplied identity when analyzing the same writing',async () => {
    const input = { mode:'text', bio:'혼밥 혼술 혼영 전문. 혼자가 편함' };
    expect((await form({...input,username:'user_one'})).headers.get('location')).toBe((await form({...input,username:'user_two'})).headers.get('location'));
  });
  it('allows text in Japanese and routes to the correct locale', async () => {
    const res = await form({mode:'text',lang:'ja',tweets:'今日は映画を観ました。'});
    expect(res.headers.get('location')).toMatch(/^\/result\/card\?t=\d+&lang=ja/);
  });
  it('deterministically draws from a normalized nickname, with no nickname in the link',async () => {
    const first = await form({mode:'draw',nickname:'테스트 Ａ',lang:'en'});
    const second = await form({mode:'draw',nickname:' 테스트 A ',lang:'en'});
    const href = first.headers.get('location');
    expect(href).toMatch(/^\/result\/card\?t=\d+&m=draw&lang=en$/);
    expect(second.headers.get('location')).toBe(href);
  });
  it('does not silently fall back to draw when mode is text',async () => {
    const result = await form({mode:'text', username:'tester', lang:'en'});
    expect(result.headers.get('location')).toBe('/en/?error=empty_text');
  });
  it('returns a distinct localized error for an empty draw', async () => {
    const result = await form({mode:'draw', nickname:'  ', lang:'ja'});
    expect(result.headers.get('location')).toBe('/ja/?error=empty_nickname');
  });
  it('handles an empty legacy form',async () => expect((await form({})).headers.get('location')).toBe('/?error=empty'));
  it('retains old URL/handle input compatibility without publishing the identifier',async () => {
    const res = await form({username:'https://x.com/someone'});
    expect(res.headers.get('location')).toBe('/result/card?t='+typeIdFromUsername('someone')+'&m=draw');
  });
});
describe('GET result cards', () => {
  it('renders evidence locally but shares only the type and locale', async () => {
    const res = await app.request(BASE+'/result/card?t=12&e=attention.exclaim');
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    const html = await res.text();
    expect(html).toContain('<meta name="robots" content="noindex, follow">');
    expect(html).toContain(getTypeById(12)!.name);
    expect(html).toContain('반응 갈구');
    expect(html).toContain('data-copy-url="https://auracheck.test/result/card?t=12"');
    expect(html).toContain('https://auracheck.test/og/types/12.jpg');
    expect(html).not.toContain('data-ad-key=');
  });
  it('exposes only public result data to the downloadable card', async () => {
    const response = await app.request(BASE+'/result/card?t=12&lang=ja&e=attention.exclaim');
    const html = await response.text();
    const start = html.indexOf('data-share-card');
    const end = html.indexOf('>',start);
    const cardAttrs = html.slice(start,end);
    expect(cardAttrs).toContain('data-card-type="12"');
    expect(cardAttrs).toContain('data-card-mode="text"');
    expect(cardAttrs).not.toContain('attention');
    expect(html).toContain('download="auracheck-12.png"');
    expect(html).toContain('PNGを保存');
    expect(html).toContain('data-card-share class="btn btn--ghost" hidden');
    expect(html).toContain('画像をシェア');
  });
  it('revalidates public result HTML and loads the same versioned assets as the home', async () => {
    const response = await app.request(BASE+'/result/card?t=12');
    expect(response.headers.get('cache-control')).toBe('no-cache');
    const document = await response.text();
    expect(document).toContain('href="' + appStyleUrl + '"');
    expect(document).toContain('src="' + appScriptUrl + '"');
  });
  it('clearly marks nickname results and links back to the actual analysis',async () => {
    const res = await app.request(BASE+'/result/card?t=1&m=draw&lang=en&e=attention');
    const html = await res.text();
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('No profile or posts were read');
    expect(html).toContain('href="/en/#shot"');
    expect(html).not.toContain('Patterns that tipped');
  });
  it('makes old links anonymous, even when originally named',async () => {
    const res = await app.request(BASE+'/result/oldUser?t=12&e=attention');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/result/card?t=12');
    expect(res.headers.get('referrer-policy')).toBe('no-referrer');
  });
  it('redirects invalid type ids to the selected home',async () => {
    expect((await app.request(BASE+'/result/card?t=102&lang=en')).headers.get('location')).toBe('/en/');
  });
  it('renders only one configured ad after share and result content', async () => {
    const res = await app.request(BASE+'/result/card?t=3',{}, {
      ADSENSE_CLIENT:'ca-pub-1234567890123456', ADSENSE_SLOT_RESULT_MIDDLE:'1111111111', ADSENSE_SLOT_RESULT_BOTTOM:'2222222222',
    });
    const html = await res.text();
    expect(html).toContain('data-ad-slot="2222222222"');
    expect(html).not.toContain('data-ad-slot="1111111111"');
    expect(html.indexOf('data-ad-slot')).toBeGreaterThan(html.indexOf('data-copy-url'));
  });
});
describe('JSON API', () => {
  it('returns a workable share URL, not the identifier',async () => {
    const result = await json(JSON.stringify({username:AGENT,bio:'혼밥 혼술 혼영 전문. 혼자가 편함'}));
    const body = await result.json() as {ok:boolean;type:{id:number};url:string};
    expect(body.ok).toBe(true);
    expect(body.type.id).toBe(63);
    expect(body.url).toBe(BASE+'/result/card?t=63');
    expect(JSON.stringify(body)).not.toContain(AGENT);
  });
  it.each(['{nope','null','[]','123','"text"'])('rejects invalid body %s',async (body) => expect((await json(body)).status).toBe(400));
});

 it('labels archive examples as examples, strips evidence, and preserves language and preview links', async () => {
  const res = await app.request(BASE + '/result/card?t=12&lang=en&sample=1&e=attention');
  expect(res.status).toBe(200);
  const markup=await res.text();
  expect(markup).toContain('Archive specimen preview');
  expect(markup).toContain('This is a public example');
  expect(markup).toContain('data-card-mode="preview"');
  expect(markup).not.toContain('Patterns that tipped');
  expect(markup).toContain('sample=1');
  expect(markup).toContain('href="/en/#archive"');
  // 공개 자료실 예시만 색인한다
  expect(markup).toContain('<meta name="robots" content="index, follow">');
  expect(markup).toContain('hreflang="ja" href="https://auracheck.test/result/card?t=12&amp;lang=ja&amp;sample=1"');
 });

 it('keeps personal and shared result cards out of search and sets frame/permission headers', async () => {
  for (const path of ['/result/card?t=12&e=attention', '/result/card?t=12', '/result/card?t=12&m=draw']) {
    const res = await app.request(BASE + path);
    expect(await res.text()).toContain('<meta name="robots" content="noindex, follow">');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('permissions-policy')).toContain('camera=()');
  }
 });

describe('public sharing upgrades', () => {
  it('canonicalizes a contact pair and renders its two types without private parameters', async () => {
    const response = await app.request(BASE + '/contact?a=23&b=12&lang=ja&e=attention');
    expect(response.headers.get('location')).toBe('/contact?a=12&b=23&lang=ja');
    const page = await (await app.request(BASE + '/contact?a=12&b=23&lang=ja')).text();
    expect(page).toContain('インターネット人間接触実験');
    expect(page).toContain('download="auracheck-contact-12-23.png"');
    expect(page).not.toContain('e=attention');
  });

  it('accepts same-origin WebKit beacons under no-referrer', async () => {
    const post = (site: string) => app.request(BASE + '/api/e', {
      method: 'POST', headers: { origin: 'null', 'sec-fetch-site': site, 'content-length': '4' }, body: 'test',
    }, { AURA_METRICS: 'log' });
    expect((await post('same-origin')).status).toBe(204);
    expect((await post('cross-site')).status).toBe(403);
  });

  it('renders the Adsterra slot only on configured public cards and isolates its document', async () => {
    const code = '<script>document.body.textContent = "banner";</script>';
    const opts = { ADSTERRA_BANNER_HTML: code };
    const request = (path: string, env = opts) => app.request(BASE + path, {}, env);
    expect(await (await request('/result/card?t=12', { ADSTERRA_BANNER_HTML: '' })).text()).not.toContain('/api/ad-banner');
    expect(await (await request('/result/card?t=12&e=attention')).text()).not.toContain('/api/ad-banner');
    expect(await (await request('/result/card?t=12&m=draw')).text()).not.toContain('/api/ad-banner');
    const result = await (await request('/result/card?t=12&sample=1')).text();
    expect(result).toContain('src="/api/ad-banner"');
    expect(result).not.toContain(code);
    const frame = await request('/api/ad-banner');
    expect(frame.headers.get('content-security-policy')).toMatch(/sandbox allow-scripts allow-popups/);
    expect(frame.headers.get('x-frame-options')).toBe('SAMEORIGIN');
    expect(await frame.text()).toContain(code);
  });
});

it('places the configured Adsterra formats on eligible pages', async () => {
  const env = {
    ADSTERRA_BANNER_KEY: 'a'.repeat(32),
    ADSTERRA_SOCIAL_BAR_URL: 'https://bicea.org/14/' + 'b'.repeat(32),
    ADSTERRA_POPUNDER_URL: 'https://afders.org/1/' + 'c'.repeat(32),
  };
  const route = (path: string) => app.request(BASE + path, {}, env);
  const result = await (await route('/result/card?t=12')).text();
  expect(result.indexOf('data-share-card')).toBeLessThan(result.indexOf('/api/ad-banner'));
  expect(result.indexOf('/api/ad-banner')).toBeLessThan(result.indexOf('<section class="sw"'));
  expect(result).toContain('data-social-ad');
  expect(result).toContain('data-popunder="' + env.ADSTERRA_POPUNDER_URL + '"');
  for (const path of ['/result/card?t=12&e=attention', '/result/card?t=12&m=draw']) {
    const page = await (await route(path)).text();
    expect(page).not.toMatch(/data-popunder|data-social-ad|api\/ad-banner/);
  }
  for (const path of ['/result/card?t=12&sample=1', '/result/card?t=12&extra=value']) {
    expect(await (await route(path)).text()).not.toContain('data-popunder');
  }
  expect(await (await route('/api/ad-banner')).text()).toContain('https://bicea.org/22/' + env.ADSTERRA_BANNER_KEY);
  const social = await route('/api/ad-social');
  expect(await social.text()).toContain(env.ADSTERRA_SOCIAL_BAR_URL);
  expect(social.headers.get('content-security-policy')).toContain('sandbox allow-scripts allow-popups');
  const disabled = await app.request(BASE + '/api/ad-social', {}, { ADSTERRA_SOCIAL_BAR_URL: 'https://example.com/anything' });
  expect(disabled.status).toBe(204);
});

it('isolates production ad frames while rendering them on an analysis result with evidence', async () => {
  const production = 'https://auracheck.dark-smoke-6a9b.workers.dev';
  const frameOrigin = production + ':8443';
  const env = {
    ADSTERRA_BANNER_KEY: 'a'.repeat(32),
    ADSTERRA_SOCIAL_BAR_URL: 'https://bicea.org/14/' + 'b'.repeat(32),
    ADSTERRA_POPUNDER_URL: 'https://afders.org/1/' + 'c'.repeat(32),
  };
  const result = await (await app.request(production + '/result/card?t=99&e=attention', {}, env)).text();
  expect(result).toContain('src="' + frameOrigin + '/api/ad-banner"');
  expect(result).toContain('data-ad-origin="' + frameOrigin + '"');
  expect(result).not.toContain('data-popunder');
  for (const path of ['/api/ad-banner', '/api/ad-social']) {
    const isolated = await app.request(frameOrigin + path, {}, env);
    expect(isolated.headers.get('x-frame-options')).toBeNull();
    expect(isolated.headers.get('content-security-policy')).toContain('allow-same-origin; frame-ancestors ' + production);
    const normal = await app.request(production + path, {}, env);
    expect(normal.headers.get('x-frame-options')).toBe('SAMEORIGIN');
    expect(normal.headers.get('content-security-policy')).not.toContain('allow-same-origin');
  }
});

it('renders opt-in analysis privately while keeping its share link public', async () => {
  const raw = 'My own private marker cannot appear on the card. I posted a long thread yesterday.';
  const response = await app.request(BASE + '/analyze', {
    method: 'POST', body: new URLSearchParams({ mode: 'text', view: 'personal', lang: 'en', tweets: raw }),
  });
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  const html = await response.text();
  expect(html).toContain('noindex, follow');
  expect(html).toContain('personal-reading');
  expect(html).toMatch(/data-copy-url="https:\/\/auracheck\.test\/result\/card\?t=\d+&amp;lang=en"/);
  expect(html).not.toContain(raw);
  expect(html).not.toContain('data-popunder');
});
