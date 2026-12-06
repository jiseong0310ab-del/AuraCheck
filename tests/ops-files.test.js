// Node-only filesystem assertions run in Vitest without importing Node types into the Worker TypeScript environment.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('검색·공유 설정', () => {
  const home = readFileSync('public/index.html', 'utf8');
  const origin = home.match(/<link rel="canonical" href="(https:\/\/[^"/]+)\/">/)?.[1];
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');

  it('sitemap 은 홈 5개 + 자료실 예시 500개만 담고, 개인 결과·근거 파라미터는 없다', () => {
    expect(origin).toBeTruthy();
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&'));
    expect(locs).toHaveLength(505);
    expect(new Set(locs).size).toBe(505);
    for (const loc of locs) {
      expect(loc.startsWith(origin)).toBe(true);
      expect(loc).not.toMatch(/[?&](e|m)=/);
      if (loc.includes('/result/card')) expect(loc).toMatch(/[?&]sample=1$/);
    }
    for (const lang of ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'x-default']) {
      expect(sitemap.split('hreflang="' + lang + '"').length - 1).toBe(505);
    }
  });

  it('robots.txt 가 같은 주소의 sitemap 을 가리키고 아무것도 막지 않는다', () => {
    const robots = readFileSync('public/robots.txt', 'utf8');
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
    expect(robots).not.toMatch(/^Disallow:\s*\/\S/m);
  });

  it('정적 응답 보안 헤더와 해시 붙은 그림의 장기 캐시', () => {
    const headers = readFileSync('public/_headers', 'utf8');
    expect(headers).toContain('X-Frame-Options: DENY');
    expect(headers).toContain('Permissions-Policy:');
    expect(headers).toMatch(/\/assets\/zine\/types\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/);
    expect(headers).toMatch(/\/assets\/zine\/thumbs\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/);
  });
});
