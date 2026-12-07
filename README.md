# AuraCheck

A mobile-first microsite for playful posting-style cards. Choose a screenshot of your own posts or paste your writing to get a card from 100 archetypes. The separate nickname draw is deterministic entertainment and does not look up X accounts.

## Run
- Node 22+; `npm ci`, then `npm run dev` (Cloudflare Pages on localhost).
- `npm run build` generates the five static homes, copies the pinned OCR assets, checks TypeScript, and runs Vitest.
- Mobile-friendly static homes: `/` (Korean), `/en/` (English), `/ja/` (Japanese), `/zh-CN/` (Simplified Chinese), and `/zh-TW/` (Traditional Chinese). The result language can be switched without starting over.
- The browser reads screenshots locally and chooses OCR language packs automatically. Clear screenshots can go straight to a result; uncertain reads and existing drafts require review. Result cards can also be saved as PNGs generated in the browser from public result copy.

## Deploy from the Cloudflare Workers setup screen
If the dashboard shows a **Deploy command** field, use these settings for the Worker named `auracheck`:

- Production branch: `main`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy --config wrangler.worker.toml`
- Root directory: repository root (leave it unchanged)

The separate Worker configuration serves the static home, OCR assets and language pages, and sends analysis and card requests to the same Hono application. Do not use bare `npx wrangler deploy` here, since `wrangler.toml` is the separate Pages configuration. If the Worker already has another name, use a matching name in the Worker configuration before deploying.

## Deploy to a new Cloudflare Pages project
- Connect GitHub, select the repository's intended production branch, set build command `npm run build`, output `public`; keep the root directory at the repository root and Framework preset None.
- Set `AURACHECK_SITE_URL` to the actual production HTTPS origin (no path) when deploying the canonical site to a different address. Generated home share cards default to the existing production Worker; result pages use their request origin.
- **Do not use auracheck.pages.dev**: that public address was observed serving a different project. Choose a new project name, or a domain you control. Nothing in this repository transfers an existing domain or creates a Cloudflare account.
- Before promotion, verify screenshot selection to result, opening the public result as a recipient, and saving and opening the PNG on a physical iPhone. Start in the X app’s browser and use Safari as a comparison. Use your own or fictional posts for testing.

## Visual identity
- The interface uses the CRT subject illustration in `public/assets/zine/internet-subject.svg`. The public link preview is generated from `scripts/aura-og.svg` into `public/og/bureau.png`; the saveable result PNG is drawn in the browser by `public/assets/aura-card.js`.

## Privacy and ads
- Images stay in the browser. Intentional form submissions send text to the analysis function; application code does not persist the original text. Do not provide private or other people's writing without permission.
- Public share links contain a type number, analysis/draw mode and optional language. No handle, original text or evidence tags are included. Immediate results may show generalized evidence; those URLs are marked no-store when evidence is present. Old result links redirect to unlabelled result cards.
- No ad request by default. If you have approval, configure `ADSENSE_CLIENT` and `ADSENSE_SLOT_RESULT_BOTTOM` (fallback: existing `ADSENSE_SLOT_RESULT_MIDDLE`) and update `public/ads.txt`. A configured unit is shown once below the result and sharing actions. This does not authorize or guarantee live ad placements.
- No external model, X API, database or new subscription is needed for this build.

Main moving parts: `scripts/generate-home.mjs` and `public/assets/aura.*` (mobile interface), `public/assets/ocr*.js` (screenshot text), `src/lib/analyzer.ts` (heuristics), `src/data/types.ts` (Korean original archetypes), `src/app.ts` (form, API, and share-card routes).

### Adsterra 광고

운영 Workers의 공개 광고 영역 ID는 `wrangler.worker.toml`의 `[vars]`에 있습니다.

- `ADSTERRA_BANNER_KEY`: 운영 결과의 공유·궁합 아래, 장단점 위에 300×250 Display Banner를 배치합니다. 기존 `ADSTERRA_BANNER_HTML`은 키가 없을 때 사용할 수 있습니다.
- `ADSTERRA_POPUNDER_URL`: 공개 분석 결과에서만 로드합니다. 같은 브라우저에서 스크립트 로드를 24시간에 한 번으로 제한합니다. 실제 광고 빈도도 Adsterra에서 1회/24시간으로 설정합니다.
- `ADSTERRA_SOCIAL_BAR_URL`: 한·영·일 홈과 운영 결과의 하단에 표시합니다. Adsterra에서 하단 위젯 형식을 지정합니다. 모바일에서 입력 필드에 포커스하면 숨깁니다.

운영 배너와 Social Bar는 HTTPS 8443 포트의 프레임에서 로드합니다. 프레임은 광고 스크립트에 필요한 쿠키 접근을 지원하고, 포트가 다른 사이트 본문과 입력 데이터에는 접근할 수 없습니다. 광고를 끄려면 해당 변수를 빈 문자열로 배포합니다. 배너의 기존 HTML 설정도 함께 비웁니다. 계정에서 `ads.txt` 항목을 발급했다면 `public/ads.txt`에 추가합니다.
