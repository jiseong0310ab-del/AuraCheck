# AuraCheck 🌶️

트위터(X) 아이디, 프로필·트윗 **스크린샷**, 또는 바이오·트윗 텍스트를 넣으면, 100개의 **매운맛 유형** 중 하나로 직설적으로 털어주는 서비스.

- **유료 AI API 없음**: 키워드·문장 톤·길이·이모지·링크 등을 보는 규칙 기반 분석
- **DB 없음**: 결과는 URL(`/result/아이디?t=유형번호`)에 실린다. 입력 텍스트는 어디에도 저장하지 않는다.
- **스크린샷 OCR**: 사진은 서버로 안 보낸다. 브라우저 안에서 Tesseract.js(WebAssembly)가 글자를 읽어 입력칸을 채운다.
- **호스팅**: Cloudflare Pages(정적 파일) + Pages Functions(Workers 런타임, Hono)
- **수익**: 결과 페이지 중간·하단 광고 영역(지금은 placeholder, 환경 변수만 넣으면 AdSense로 바뀜)

---

## 폴더 구조

```
AuraCheck/
├─ public/                    ← 정적 파일 (Pages 가 그대로 서빙, 요청 비용 0)
│  ├─ index.html              홈: 아이디/바이오/트윗 입력 폼
│  ├─ 404.html
│  ├─ assets/style.css        전체 스타일 (빌드 도구 없음)
│  ├─ assets/app.js           입력 검증, 스크린샷 업로드 UI, 링크 복사, 기기 공유
│  ├─ assets/ocr.js           스크린샷 → 글자 (Tesseract.js 실행, 사진 고를 때만 불러옴)
│  ├─ assets/ocr-text.js      ★ OCR 결과 정리: 상태바·팔로워 수 등 화면 장식 제거, 바이오/트윗 분리
│  ├─ vendor/tesseract/       OCR 엔진·한국어 데이터 (git 에 없음. dev/build/deploy 때 자동 복사)
│  ├─ og/default.png          기본 OG 이미지 (1200×630)
│  ├─ _routes.json            ★ Functions 가 실행될 경로만 지정 (/analyze, /api/*, /result/*)
│  ├─ _headers                정적 파일 캐시/보안 헤더
│  ├─ ads.txt                 AdSense 승인 후 채울 파일
│  └─ robots.txt, favicon.svg
├─ functions/
│  └─ [[path]].ts             Pages Functions 진입점 → src/app.ts 의 Hono 앱 연결
├─ src/
│  ├─ app.ts                  라우트: POST /analyze, POST /api/analyze, GET /result/:username
│  ├─ config.ts               사이트 설정 (이미지 교체 스위치 등)
│  ├─ env.ts                  환경 변수 타입 (광고 ID)
│  ├─ data/
│  │  ├─ types.ts             ★ 유형 100개 (원문 그대로) + 한 줄 평가/강점/약점
│  │  └─ keywords.ts          ★ 분석용 키워드 사전 + "감지된 신호" 라벨
│  ├─ lib/
│  │  ├─ features.ts          텍스트 → 특징 점수(0~1) 추출
│  │  ├─ signatures.ts        ★ 유형별 특징 가중치 (튜닝은 여기서)
│  │  ├─ analyzer.ts          점수 계산 → 유형 1개 선택
│  │  ├─ username.ts          @아이디 / x.com URL 정규화
│  │  ├─ result-url.ts        결과 URL 생성·검증
│  │  ├─ share.ts             트위터 공유 문구/링크
│  │  └─ hash.ts              결정적 해시 (같은 입력 → 같은 결과)
│  └─ views/
│     ├─ layout.ts            공통 HTML + 동적 Open Graph / Twitter Card 태그
│     ├─ result.ts            결과 페이지
│     ├─ ads.ts               ★ 광고 슬롯 (placeholder ↔ AdSense 자동 전환)
│     └─ character.ts         유형별 캐릭터 placeholder (SVG 자동 생성)
├─ scripts/
│  ├─ copy-vendor.mjs         node_modules 의 Tesseract.js 파일 → public/vendor 복사
│  └─ generate-og.ts          OG 이미지 생성 (선택, Playwright)
├─ tests/                     분석기·라우트·OCR 정리기 테스트 (vitest, fixtures/ 는 실제 OCR 출력)
└─ wrangler.toml
```

## 동작 흐름

```
[스크린샷] ──(브라우저 안 OCR, 서버 전송 없음)──▶ 아이디/바이오/트윗 칸 자동 채움 (사용자가 확인·수정)
                                                         │
[홈 index.html] ──POST /analyze──▶ [Functions: 분석] ──303──▶ /result/아이디?t=4&e=brag.success
                                                              │
                                [Functions: 결과 페이지 렌더링 + 동적 OG 태그] ◀┘
```

- `t` = 유형 번호(1~100), `e` = 감지된 신호(최대 3개). URL만으로 결과가 재현되므로 DB가 필요 없다.
- `/result/아이디` 처럼 `t` 가 없으면 아이디 해시로 유형을 정한다 (같은 아이디는 항상 같은 결과).
- 홈·CSS·JS·이미지는 정적 파일이라 Functions 를 타지 않는다 → 무료 플랜 요청 한도(일 10만 건) 절약.

## 로컬 실행

```bash
npm install
npm run dev        # http://localhost:8788  (wrangler pages dev: 실제 Pages 런타임과 동일, OCR 파일 자동 복사)
npm test           # 분석기/라우트 테스트
npm run typecheck
```

## 배포 (Cloudflare Pages)

**방법 A — GitHub 연동 (추천)**

1. Cloudflare 대시보드 → Workers & Pages → Create → Pages → Connect to Git → 이 저장소 선택
2. 빌드 설정
   - Framework preset: `None`
   - Build command: `npm run build` (OCR 파일 복사 + 타입체크 + 테스트. 실패하면 배포 안 됨)
   - Node 버전은 `.node-version`(22)을 자동으로 따른다
   - Build output directory: `public`
3. 저장하면 push 할 때마다 자동 배포. `functions/` 폴더는 Pages 가 알아서 Functions 로 올린다.

**방법 B — CLI**

```bash
npx wrangler login
npm run deploy     # 처음엔 프로젝트 이름을 물어본다 (auracheck)
```

배포 후 `public/index.html` 의 `og:url` / `og:image` / `twitter:image` 를 실제 도메인으로 바꿔준다
(결과 페이지는 요청 도메인을 자동으로 쓰므로 수정 불필요).

## 광고 붙이기

결과 페이지에는 `result-middle`(강점/약점 위), `result-bottom`(공유 버튼 아래) 두 자리가 있다.

1. AdSense 승인 후 Cloudflare Pages → Settings → Variables and Secrets 에 추가하고 재배포:
   ```
   ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
   ADSENSE_SLOT_RESULT_MIDDLE=XXXXXXXXXX
   ADSENSE_SLOT_RESULT_BOTTOM=XXXXXXXXXX
   ```
   값이 비어 있으면 자동으로 placeholder 박스가 나온다. 로컬 테스트는 `.dev.vars` (예시: `.dev.vars.example`).
2. `public/ads.txt` 에 AdSense 가 주는 한 줄 추가.
3. 홈 하단 광고는 정적 HTML이라 `public/index.html` 의 주석대로 직접 교체.
4. 다른 광고 네트워크를 쓰려면 `src/views/ads.ts` 의 `renderLiveAd()` 만 바꾸면 된다.

## 이미지 교체

- **캐릭터**: 지금은 유형 번호로 색·눈·입이 달라지는 SVG를 자동으로 그린다.
  `public/images/types/1.png` ~ `100.png` 를 넣고 `src/config.ts` 의 `USE_TYPE_IMAGE_FILES = true`.
- **OG 이미지(공유 카드)**: 기본은 `public/og/default.png` 하나.
  `npm i -D playwright && npx playwright install chromium` 후 `npm run og -- --types` 로 유형별 카드 100장을 만들고
  `USE_TYPE_OG_IMAGES = true` 로 바꾸면 공유 카드에 유형 이름이 크게 박힌다.

## 스크린샷 읽기 (OCR)

아이디만으로는 실제 프로필을 볼 수 없어서(X API 유료), 사용자가 자기 프로필/트윗 화면을 캡처해서 올린다.

- **0원, 서버 부담 0**: 글자 인식은 사용자 기기에서 한다. Functions 요청 수도 늘지 않는다.
- **개인정보**: 사진은 어디에도 올라가지 않는다. 읽은 글자도 폼 칸에 채워질 뿐, 분석 버튼을 눌러야 서버로 간다.
- **용량**: 처음 한 번 약 8MB(엔진 약 4MB + 한국어·영어 데이터 약 4.4MB), 이후 브라우저 캐시(`_headers` 에서 7일).
  사진을 고를 때만 불러오므로 홈 화면 로딩 속도에는 영향 없음.
- **속도**: 폰 캡처 1장당 1~2초 (PC 기준).
- **정확도**: 본문 트윗은 거의 정확, 작은 회색 글씨(바이오 일부)는 오타가 난다. 그래서 읽은 결과를 칸에 채워 보여주고
  사용자가 고친 다음 분석하게 했다.
- 최대 5장. 겹치게 찍은 스크롤 캡처의 같은 트윗은 한 번만 넣는다. PC 에선 끌어다 놓기, 붙여넣기(Ctrl+V)도 된다.
- `public/assets/ocr-text.js` 가 OCR 결과에서 상태바·팔로워 수·탭 메뉴·좋아요 숫자 같은 화면 장식을 걷어내고,
  '님이 재게시함' → `RT`, '님에게 보내는 답글' → `@상대` 로 바꿔 분석기가 RT/답글 비율까지 보게 한다.
  X 화면 문구가 바뀌면 이 파일의 정규식만 고치면 된다 (`tests/ocr-text.test.ts` 로 확인).
- 아이디만 넣은 결과 페이지에는 "📸 스샷으로 재심 청구" 링크(`/?u=아이디#shot`)가 뜬다.

## 분석 로직 (규칙 기반)

1. **특징 추출** (`src/lib/features.ts`) — 전부 0~1 점수
   - 키워드 사전 72종: 자기자랑, 단정적 말투, "~것 같아요" 화법, 부정 감정, ㅋㅋ, 철학 단어, 실패담, 인맥 노출, 광고 문의…
   - 구조: 바이오 길이/유무, 직함 구분자(`|`, `/`) 개수, 이모지·해시태그·링크·멘션 밀도, 느낌표·물음표·말줄임표,
     RT 비율, 답글 비율, 스레드(`1/`, 🧵), 영어 비율, 문장 길이
   - 파생: 긍정+부정 동시(감정 기복), 단정+망설임 동시(말 바꾸기), 특징 없음(정체불명/그냥 사는 사람)
   - 글이 길수록 키워드가 많이 걸리는 걸 보정하려고 "길이 대비 밀도"로 계산
2. **유형 점수** (`src/lib/signatures.ts`) — 유형마다 `Σ 특징 × 가중치`. 음수 가중치는 "이게 있으면 오히려 아님".
3. **선택** — 최고점 유형. 동점은 입력 해시로 만든 아주 작은 값으로 깬다 (랜덤 아님, 항상 같은 결과).

**튜닝**: 키워드는 `src/data/keywords.ts`, 가중치는 `src/lib/signatures.ts`. 수정 후 `npm test`.
`POST /api/analyze` 응답의 `ranking` 에 상위 5개 후보 점수가 나오니 튜닝할 때 참고.

## 알아둘 한계

- **아이디만 넣으면 실제 프로필은 안 본다.** X API 는 유료(2026년 기준 프로필 1건 $0.01)라 0원 조건에서 가져올 수 없고,
  스크래핑은 X 약관 위반이다. 아이디만 있으면 해시로 유형을 고정 배정하고, 결과 페이지에서 스크린샷 재심으로 유도한다.
  나중에 예산이 생기면 X API 를 붙여 아이디만으로 실제 분석하도록 고도화할 수 있다.
- 결과 URL의 `t` 값을 손으로 바꾸면 다른 유형이 보인다 (DB 없는 구조의 특성).
- 공유 문구에는 `@아이디`를 넣지 않는다. 남의 아이디로 분석해서 공유해도 그 사람에게 멘션 알림이 가지 않게.
- 결과 페이지는 `noindex` — 남의 아이디가 붙은 결과가 검색 결과에 뜨지 않게. (트위터 카드 봇은 정상적으로 읽는다)

## 메모

- 16번 유형 `말 바꾸고  Mor 타입` 은 기획서 원문을 글자 그대로(공백 2칸 포함) 넣었다.
  '모르쇠' 오타로 보이지만 임의로 고치지 않았다. 확정되면 `src/data/types.ts` 한 곳만 바꾸면 된다.
