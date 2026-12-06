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
 *   npm run og              → public/og/bureau.png (기본 카드)
 *   npm run og -- --types   → + public/og/types/1.jpg ~ 100.jpg (유형별 카드)
 *                             생성 결과를 커밋한다. 유형명은 페이지의 언어별 메타데이터에서 제공한다.
 */
import { mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { AURA_TYPES, type AuraType } from '../src/data/types';

const OUT_DIR = 'public/og';
const WIDTH = 1200;
const HEIGHT = 630;


function defaultCard(): string {
  return '<!doctype html><html><body style="margin:0">'+readFileSync('scripts/aura-og.svg','utf8').replace('{{SUBJECT}}', 'data:image/svg+xml;base64,' + readFileSync('public/assets/zine/internet-subject.svg').toString('base64'))+'</body></html>';
}

function typeCard(type: AuraType): string {
  const webp = 'public/assets/zine/types/' + type.id + '.webp';
  const svg = 'public/assets/zine/types/' + type.id + '.svg';
  const art = existsSync(webp)
    ? 'data:image/webp;base64,' + readFileSync(webp).toString('base64')
    : 'data:image/svg+xml;base64,' + readFileSync(svg).toString('base64');
  const number = String(type.id).padStart(3, '0');
  return `<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;padding:36px;background:#e9e4d2;color:#231f19;font-family:system-ui}
  main{height:100%;display:grid;grid-template-columns:395px 1fr;border:3px solid}
  section{display:flex;flex-direction:column;justify-content:space-between;padding:38px;border-right:3px solid}
  header,footer{font-weight:800;letter-spacing:.12em}strong{display:block;font:900 88px/1 monospace;letter-spacing:-.08em;color:#922b25}
  img{width:100%;height:100%;max-height:552px;object-fit:contain;background:#d8cfb5;padding:14px}
  </style><main><section><header>AURACHECK</header><strong>AC-${number}</strong><footer>INTERNET PERSONA ARCHIVE</footer></section><img src="${art}" alt=""></main>`;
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

  const browser = await chromium.launch({ executablePath: process.env.AURA_BROWSER_EXECUTABLE });
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });

  const shoot = async (htmlDoc: string, path: string) => {
    await page.setContent(htmlDoc, { waitUntil: 'load' });
    await page.screenshot(path.endsWith('.jpg') ? { path, type: 'jpeg', quality: 78 } : { path, type: 'png' });
    console.log('✔', path);
  };

  await mkdir(OUT_DIR, { recursive: true });
  if (!withTypes) await shoot(defaultCard(), `${OUT_DIR}/bureau.png`);

  if (withTypes) {
    await mkdir(`${OUT_DIR}/types`, { recursive: true });
    for (const type of AURA_TYPES) {
      await shoot(typeCard(type), `${OUT_DIR}/types/${type.id}.jpg`);
    }
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
