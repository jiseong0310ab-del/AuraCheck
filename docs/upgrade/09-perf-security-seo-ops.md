# Phase 07·09 — 공유 문구, 성능·보안·SEO·운영

## 성능

### 이미지 (측정: 로컬 정적 서버 + Chrome, 390px, DPR 2)

| 흐름 | 이전 main | 이번 변경 |
|---|---|---|
| 홈 첫 로드 전송량 | 2.03MB (이미지 1.89MB) | **0.42MB** (이미지 0.28MB) |
| 자료실 100건 끝까지 열람 후 누적 | 20.4MB | **1.40MB** |

- 원인: 목록 썸네일(64×52, 홈 예시 카드)에 1080px 원본 WebP(중앙값 343KB)를 그대로 썼다.
- 조치: `scripts/generate-thumbs.mjs`가 WebP 65종의 240px·480px 썸네일(평균 13KB·45KB)을 만들고, 홈 생성기가 목록에는 썸네일을, 결과 화면·PNG 카드에는 원본을 쓴다. SVG는 원래 작아 그대로 둔다.
- 해시가 붙은 그림·썸네일 경로(`/assets/zine/types/*`, `/assets/zine/thumbs/*`)는 1년 `immutable` 캐시. CSS·JS는 기존 `no-cache` 유지(구 Safari 캐시 문제로 일부러 선택된 설정).
- LCP·CLS·INP 실측은 하지 못했다(운영 주소에 이 변경이 배포되지 않았고, 이 환경에서 결과 페이지 서버를 띄울 수 없음). 결과 이미지에 실제 `width`/`height`를 넣어 CLS 요인은 줄였다.

### 분석 CPU (Node 22 V8, 이 머신 기준, Workers 실측 아님)

| 입력 | v1 | v2 |
|---|---|---|
| 일반 입력(합성 test 평균) | 0.21ms | 0.38ms |
| 첫 요청(새 isolate) | 24.6ms | **1.7ms** (모듈 로드 시 정규식 예열) |
| 8,000자 3개 언어 혼합 최악 | 9.0ms | 11.9ms |
| 게시물 800개 | 3.9ms | 8.8ms |

- v2 초기 구현은 게시물마다 모든 패턴을 돌려 최악 39ms까지 나왔다. 패턴마다 전체 글을 한 번만 훑고, 그 패턴의 문자 체계(한글·가나/한자·라틴)가 없는 게시물은 건너뛰도록 바꿨다.
- Workers 무료 플랜 요청당 CPU 한도는 10ms다. 일반 입력은 여유가 크지만 최대 길이·혼합 언어 입력은 v1처럼 한도 근처다. 운영에서 1102 오류가 보이면 `MAX_TWEETS_LENGTH`를 줄이는 것이 가장 단순한 대응이다.
- 모듈 로드 시 예열(약 70ms)은 Worker 시작 단계 비용이다.

## 보안

| 항목 | 결과 |
|---|---|
| XSS | 결과 화면은 Hono `html` 이스케이프, 근거 키는 허용 목록 검증. 새 경로 없음 |
| 입력 길이 | 바이오 1,000자·게시물 8,000자 상한(기존). 새 정규식의 백트래킹 위험 패턴 점검, 적대적 입력 7종 시간 측정 |
| URL 파라미터 | 기존 검증 유지. sitemap에 근거(`e`)·모드(`m`) 파라미터 없음을 테스트 |
| 외부 요청 | Gemini는 고정 호스트, 모델 ID 형식 검증, 기본 OFF |
| 악성 이미지·OCR 자원 | 이미지는 서버로 오지 않음(브라우저 OCR, 최대 5장, 취소 가능) — 기존 구조 유지 |
| 비밀값 | 저장소 전체 키 패턴 검색: 예시값(`ca-pub-1234…`) 외 없음. `GEMINI_API_KEY`는 Worker Secret 안내 |
| 로그 | 서버 오류 로그는 오류 이름만. 운영 지표는 기본 꺼짐, 켜도 원문·식별값 없음(테스트) |
| 헤더 | 정적·동적 응답 모두 `X-Frame-Options: DENY`, `Permissions-Policy`(카메라·마이크·위치·결제·USB 차단) 추가 |
| CSP | **추가하지 않음.** 브라우저 OCR(WASM·Worker)을 이 환경에서 검증할 수 없어, 잘못된 정책이 스크린샷 기능을 깨뜨릴 위험이 더 크다고 판단. 운영에서 `Content-Security-Policy-Report-Only`로 먼저 관찰 권장 |
| API 남용 | 코드 수준 요청 제한 없음(기존). Cloudflare 대시보드의 Rate limiting 규칙(무료 1개)으로 `/api/analyze`·`/analyze` 제한 권장 — 계정 설정이라 변경하지 않음 |

## SEO

- 운영 주소는 코드에 이미 있는 `https://auracheck.dark-smoke-6a9b.workers.dev`를 그대로 썼다(새 도메인 임의 설정 없음). `AURACHECK_SITE_URL`로 바꿀 수 있다.
- 색인 정책: **자료실 예시(`sample=1`) 300페이지만 색인**, 홈 3개 포함. 개인 결과(근거 칩), 공유 링크로 연 결과, 닉네임 뽑기는 기존처럼 `noindex`. 예시 페이지에는 hreflang 4종(ko/en/ja/x-default)을 넣었다.
- `public/sitemap.xml`(303 URL, hreflang 포함)과 `robots.txt`의 `Sitemap:` 줄을 홈 생성기가 만든다. 트위터 카드 봇이 막히지 않도록 `Disallow`는 쓰지 않는다.
- 남은 것: 결과 링크의 OG 이미지가 100종 모두 `bureau.png` 하나다(`USE_TYPE_OG_IMAGES=false`). `scripts/generate-og.ts`의 유형별 카드 템플릿은 예전 임시 캐릭터를 쓰므로 새 그림으로 다시 디자인해야 한다. 언어별로 이름이 달라 300장이 필요하고 PNG면 저장소가 수십 MB 늘어나므로 JPEG·언어 공통 레이아웃을 함께 결정해야 한다.

## 공유 (Phase 07 일부)

X 공유 문구를 광고식 `AuraCheck / 유형명 + 질문`에서 본인이 쓰는 말투로 바꿨다.

- ko: `인터넷 인간 감정소에서 나보고 [유형]래ㅋㅋ / 아니 내가 왜 이 유형임 / 트친들 본인 유형 검사해보셈`
- en: `the Department of Online Human Affairs filed me as "유형" and i would like to appeal / mutuals go open your own case`
- ja: `インターネット人間鑑定所に「유형」って鑑定されたんだけどｗ / なんでこれなの / 相互さんも鑑定されてきて`

유형 이름만 들어가고 원문·닉네임·감지 특징은 들어가지 않는다(기존 원칙 유지, 테스트).

## 운영 분석

`AURA_METRICS=log`일 때만 분석 1건당 JSON 한 줄을 Workers 로그에 남긴다: `ev, lang, mode, type, sufficiency, uncertain, assist, assistLatency(구간)`. 원문·닉네임·근거·점수·IP·UA는 없다. 언어별 분석 수, 유형 분포, 정보 부족 비율, 보조 분석 호출·실패 비율을 대시보드에서 집계할 수 있다.

테스트 시작률·결과 도달률·공유 클릭률·자료실 열람률 같은 브라우저 이벤트는 수집 경로(비콘 엔드포인트 또는 Cloudflare Web Analytics)가 필요하다. 새 수집은 개인정보 처리 방침과 연결되는 결정이라 설계만 남긴다:
- Cloudflare Web Analytics(쿠키 없음): 페이지 단위 방문·언어별 홈 방문
- 자체 비콘 `POST /api/e`: `{ev: 'share_click'|'archive_open'|'png_saved', lang}`만, 응답 204, 로그 한 줄. IP·UA 기록 안 함

## 수익화

광고 코드는 기본 비활성(환경 변수 없으면 요청 없음), 켜면 결과·공유 버튼 아래 1개만 노출되는 기존 설계를 유지했다. 광고 네트워크·결제 관련 설정은 바꾸지 않았다.
