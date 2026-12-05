import { describe, expect, it } from 'vitest';
import app from '../src/app';
import { getTypeById } from '../src/data/types';
import { typeIdFromUsername } from '../src/lib/analyzer';

const BASE = 'https://auracheck.test';

describe('POST /analyze', () => {
  it('텍스트를 넣으면 결과 페이지로 303', async () => {
    const res = await app.request(`${BASE}/analyze`, {
      method: 'POST',
      body: new URLSearchParams({ username: '@tester', bio: '', tweets: 'RT @a: x\nRT @b: y\nRT @c: z' }),
    });
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toMatch(/^\/result\/tester\?t=21/);
  });

  it('아이디만 넣으면 쿼리 없는 결과 URL', async () => {
    const res = await app.request(`${BASE}/analyze`, {
      method: 'POST',
      body: new URLSearchParams({ username: 'https://x.com/someone' }),
    });
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/result/someone');
  });

  it('아무것도 없으면 홈으로 에러와 함께', async () => {
    const res = await app.request(`${BASE}/analyze`, { method: 'POST', body: new URLSearchParams({}) });
    expect(res.headers.get('location')).toBe('/?error=empty');
  });

  it('잘못된 아이디', async () => {
    const res = await app.request(`${BASE}/analyze`, {
      method: 'POST',
      body: new URLSearchParams({ username: '한글아이디' }),
    });
    expect(res.headers.get('location')).toBe('/?error=invalid_username');
  });

  it('아이디 없이 텍스트만 → anonymous', async () => {
    const res = await app.request(`${BASE}/analyze`, {
      method: 'POST',
      body: new URLSearchParams({ tweets: '오늘도 기록. day 12 회고' }),
    });
    expect(res.headers.get('location')).toMatch(/^\/result\/anonymous\?t=\d+/);
  });
});

describe('GET /result/:username', () => {
  it('동적 OG 메타태그와 유형 이름이 들어간다', async () => {
    const res = await app.request(`${BASE}/result/tester?t=12&e=attention.exclaim`);
    expect(res.status).toBe(200);
    const body = await res.text();
    const type = getTypeById(12)!;

    expect(body).toContain('<meta property="og:title" content="@tester 님의 프로필 분석 결과">');
    expect(body).toContain(`<meta name="twitter:card" content="summary_large_image">`);
    expect(body).toContain(`[${type.name}]`); // og:description = 유형 이름 + 한 줄 평가
    expect(body).toContain('관심병 초기 증상');
    expect(body).toContain('https://auracheck.test/og/default.png');
    expect(body).toContain('https://twitter.com/intent/tweet?');
    expect(body).toContain('반응 갈구'); // 감지된 신호 라벨
    // 광고 영역 2곳
    expect(body).toContain('data-ad-key="result-middle"');
    expect(body).toContain('data-ad-key="result-bottom"');
    // 결과 페이지는 검색 색인 제외
    expect(body).toContain('noindex');
  });

  it('t 가 없으면 아이디 해시로 유형 결정', async () => {
    const res = await app.request(`${BASE}/result/SomeOne`);
    const body = await res.text();
    const type = getTypeById(typeIdFromUsername('someone'))!;
    expect(body).toContain(type.name);
    expect(body).toContain('아이디만 보고 낸 결과다');
    expect(body).toContain('href="/?u=SomeOne#shot"'); // 스샷 재심 링크
  });

  it('공유 문구에 @멘션을 넣지 않는다 (남에게 알림 방지)', async () => {
    const res = await app.request(`${BASE}/result/victim?t=1`);
    const body = await res.text();
    const intent = body.match(/href="(https:\/\/twitter\.com\/intent\/tweet\?[^"]+)"/)?.[1];
    expect(intent).toBeTruthy();
    const text = new URL(intent!.replaceAll('&amp;', '&')).searchParams.get('text');
    expect(text).not.toContain('@victim');
  });

  it('잘못된 아이디는 홈으로', async () => {
    const res = await app.request(`${BASE}/result/${encodeURIComponent('<script>')}`);
    expect(res.status).toBe(302);
  });

  it('AdSense 환경 변수가 있으면 실제 광고 태그', async () => {
    const res = await app.request(`${BASE}/result/tester?t=3`, {}, {
      ADSENSE_CLIENT: 'ca-pub-1234567890123456',
      ADSENSE_SLOT_RESULT_MIDDLE: '1111111111',
      ADSENSE_SLOT_RESULT_BOTTOM: '2222222222',
    });
    const body = await res.text();
    expect(body).toContain('adsbygoogle.js?client=ca-pub-1234567890123456');
    expect(body).toContain('data-ad-slot="1111111111"');
    expect(body).toContain('data-ad-slot="2222222222"');
  });
});

describe('POST /api/analyze', () => {
  it('JSON 으로 결과를 준다', async () => {
    const res = await app.request(`${BASE}/api/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: 'tester', bio: '혼밥 혼술 혼영 전문. 혼자가 편함' }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok: boolean; type: { id: number; name: string }; url: string };
    expect(json.ok).toBe(true);
    expect(json.type.id).toBe(63);
    expect(json.url).toMatch(/^https:\/\/auracheck\.test\/result\/tester\?t=63/);
  });

  it('깨진 JSON → 400', async () => {
    const res = await app.request(`${BASE}/api/analyze`, { method: 'POST', body: '{nope' });
    expect(res.status).toBe(400);
  });
});
