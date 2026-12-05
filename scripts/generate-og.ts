/**
 * OG 이미지(1200×630 PNG) 생성 스크립트 — 선택 사항
 *
 * 트위터 카드는 SVG 를 못 쓰고 PNG/JPG 만 된다. 그래서 브라우저(Playwright)로 HTML 을 찍어서 PNG 로 만든다.
 * Workers 안에서 이미지를 실시간 생성하면 무료 플랜 CPU/용량 한도에 걸리기 쉬워서, 미리 만들어 정적 파일로 둔다.
 *
 * 준비 (최초 1회):
 *   npm i -D playwright
 *   npx playwright install chromium
 *
 * 실행:
 *   npm run og              → public/og/default.png (기본 카드)
 *   npm run og -- --types   → + public/og/types/1.png ~ 100.png (유형별 카드)
 *                             만든 뒤 src/config.ts 의 USE_TYPE_OG_IMAGES = true 로 바꾸면 결과 공유 카드가 유형별로 나온다.
 */
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { AURA_TYPES, getTypeById, type AuraType } from '../src/data/types';
import { characterSvg } from '../src/views/character';

const OUT_DIR = 'public/og';
const WIDTH = 1200;
const HEIGHT = 630;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const BASE_CSS = `
  * { box-sizing: border-box; }
  body {
    margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden;
    display: flex; align-items: center; gap: 20px;
    background:
      radial-gradient(700px 520px at 88% 45%, rgba(255, 61, 46, 0.38), transparent 70%),
      radial-gradient(500px 300px at 0% 100%, rgba(255, 154, 31, 0.14), transparent 70%),
      #120c0d;
    color: #f7efe9;
    font-family: 'Pretendard', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', 'WenQuanYi Zen Hei', sans-serif;
    word-break: keep-all;
  }
  .left { flex: 1; padding-left: 80px; }
  .right { width: 430px; height: 430px; margin-right: 70px; flex: none; }
  .right svg { width: 100%; height: 100%; }
  .logo { font-weight: 900; font-size: 38px; letter-spacing: -0.02em; }
  .logo span { color: #ff3d2e; }
  .spicy { background: linear-gradient(135deg, #ff3d2e, #ff9a1f); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .muted { color: #b3a19e; }
`;

function defaultCard(): string {
  // 대표 캐릭터: 12번(관심병 초기 증상) — 바꾸고 싶으면 번호만 수정
  const mascot = getTypeById(12)!;
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>${BASE_CSS}
    h1 { font-size: 78px; line-height: 1.16; letter-spacing: -0.035em; font-weight: 900; margin: 26px 0 26px; }
    p { font-size: 30px; margin: 0; }
  </style></head><body>
    <div class="left">
      <div class="logo">Aura<span>Check</span> 🌶️</div>
      <h1>트위터 프로필,<br><span class="spicy">매운맛</span>으로<br>털어드림</h1>
      <p class="muted">100개 유형 · AI 없음 · 자비 없음</p>
    </div>
    <div class="right">${characterSvg(mascot)}</div>
  </body></html>`;
}

function typeCard(type: AuraType): string {
  const nameSize = type.name.length > 16 ? 58 : type.name.length > 10 ? 68 : 84;
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>${BASE_CSS}
    .no { margin: 34px 0 6px; color: #ff9a1f; font-weight: 900; font-size: 26px; letter-spacing: 0.16em; }
    h1 { font-size: ${nameSize}px; line-height: 1.15; letter-spacing: -0.035em; font-weight: 900; margin: 0 0 24px; }
    p { font-size: 28px; line-height: 1.5; margin: 0; padding-left: 20px; border-left: 5px solid #ff3d2e; }
  </style></head><body>
    <div class="left">
      <div class="logo">Aura<span>Check</span> 🌶️</div>
      <div class="no">TYPE ${String(type.id).padStart(2, '0')} <span class="muted">/ 100</span></div>
      <h1 class="spicy">${escapeHtml(type.name)}</h1>
      <p>${escapeHtml(type.roast)}</p>
    </div>
    <div class="right">${characterSvg(type)}</div>
  </body></html>`;
}

async function main() {
  const withTypes = process.argv.includes('--types');

  // playwright 는 선택 의존성이라 동적으로 불러온다.
  const require = createRequire(import.meta.url);
  let chromium: typeof import('playwright').chromium;
  try {
    ({ chromium } = require('playwright') as typeof import('playwright'));
  } catch {
    console.error('playwright 가 없습니다. 먼저 실행: npm i -D playwright && npx playwright install chromium');
    process.exit(1);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });

  const shoot = async (htmlDoc: string, path: string) => {
    await page.setContent(htmlDoc, { waitUntil: 'load' });
    await page.screenshot({ path, type: 'png' });
    console.log('✔', path);
  };

  await mkdir(OUT_DIR, { recursive: true });
  await shoot(defaultCard(), `${OUT_DIR}/default.png`);

  if (withTypes) {
    await mkdir(`${OUT_DIR}/types`, { recursive: true });
    for (const type of AURA_TYPES) {
      await shoot(typeCard(type), `${OUT_DIR}/types/${type.id}.png`);
    }
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
