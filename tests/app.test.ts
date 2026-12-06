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
    expect(html).toContain('https://auracheck.test/og/bureau.png');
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
