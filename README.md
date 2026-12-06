# AuraCheck

A mobile-first microsite for playful posting-style cards. Paste your own writing or read a Korean, English or Japanese screenshot on-device to get a card from 100 archetypes. The separate nickname draw is deterministic entertainment and does not look up X accounts.

## Run
- Node 22+; `npm ci`, then `npm run dev` (Cloudflare Pages on localhost).
- `npm run build` generates the three static homes, copies the pinned OCR assets, checks TypeScript, and runs Vitest.
- Mobile-friendly static homes: `/` (Korean), `/en/` (English), `/ja/` (Japanese). The result language can be switched without starting over.
- Choose Korean, English or Japanese in the screenshot language control. Only the selected language data (plus English for Korean or Japanese) is loaded. A result card can also be saved as a PNG made locally from public result copy.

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
- Verify home/offline-input guidance, screenshot read, POST, result, and anonymous share from the production URL before promotion.

## Visual identity
- The interface uses the CRT subject illustration in `public/assets/zine/internet-subject.svg`. The public link preview is generated from `scripts/aura-og.svg` into `public/og/bureau.png`; the saveable result PNG is drawn in the browser by `public/assets/aura-card.js`.

## Privacy and ads
- Images stay in the browser. Intentional form submissions send text to the analysis function; application code does not persist the original text. Do not provide private or other people's writing without permission.
- Public share links contain a type number, analysis/draw mode and optional language. No handle, original text or evidence tags are included. Immediate results may show generalized evidence; those URLs are marked no-store when evidence is present. Old result links redirect to unlabelled result cards.
- No ad request by default. If you have approval, configure `ADSENSE_CLIENT` and `ADSENSE_SLOT_RESULT_BOTTOM` (fallback: existing `ADSENSE_SLOT_RESULT_MIDDLE`) and update `public/ads.txt`. A configured unit is shown once below the result and sharing actions. This does not authorize or guarantee live ad placements.
- No external model, X API, database or new subscription is needed for this build.

Main moving parts: `scripts/generate-home.mjs` and `public/assets/aura.*` (mobile interface), `public/assets/ocr*.js` (screenshot text), `src/lib/analyzer.ts` (heuristics), `src/data/types.ts` (Korean original archetypes), `src/app.ts` (form, API, and share-card routes).

### Adsterra 배너

Adsterra Publisher에서 300×250 Display Banner를 승인받은 뒤, Cloudflare
Workers의 **Settings → Variables and Secrets**에서 `ADSTERRA_BANNER_HTML`에
발급된 HTML 전체를 Secret으로 등록하고 저장·배포합니다. 코드에 배너를 추가할 필요 없이
자료실 예시와 근거가 없는 공개 분석 카드 하단에 하나씩 나타납니다. 광고는
격리된 iframe에서 로드되며, 실제 소재와 클릭은 승인된 코드로 확인합니다.
계정에서 ads.txt 항목을 발급한 경우 `public/ads.txt`에 해당 줄을 추가합니다.
