# Phase 00 — 저장소·서비스 진단 (기준: main `2e47337`, 2026-12-06)

## 1. 저장소 상태

- 기본 브랜치(GitHub HEAD)는 `claude/auracheck-web-service-epp865`(9커밋, PR #7 시점)이고, 실제 최신 개발선은 `main`(44커밋, PR #25 병합)이다. 작업 기준은 `main`.
- `main..origin/*`로 남는 17개 브랜치(`dot/*`, `design/*`, `fix/*`, `feature/specimen-archive`)는 PR #1~#17이 **squash 병합**된 원본 브랜치다. 내용이 main에 이미 들어가 있어 미병합 작업으로 보지 않는다. 정리(삭제)는 소유자 판단.
- artwork/batch-01~07은 merge commit으로 병합 완료.

## 2. 구조 요약

| 영역 | 파일 | 비고 |
|---|---|---|
| 서버 | `src/app.ts` (Hono) | `/analyze`(폼 POST→303), `/api/analyze`(JSON), `/result/card`, 구 `/result/:username` 리다이렉트 |
| 배포 | `wrangler.worker.toml`(Workers+assets, 운영), `wrangler.toml`+`functions/[[path]].ts`(Pages) | Worker 우선 경로: `/analyze`, `/api/*`, `/result/*` |
| 분석 | `src/lib/features.ts` → `src/lib/signatures.ts` → `src/lib/analyzer.ts` | 키워드 사전 62종 + 구조 특징 21종, 유형별 선형 가중합 + 해시 지터 0.08 |
| 다국어 신호 | `src/data/global-signals.ts` | EN/JA 정규식(단어 경계·활용형), 라벨 3개 언어 |
| 유형 데이터 | `src/data/types.ts`(KO 원문), `type-locales.ts`(EN/JA), `specimens.ts`(100종 감정소 소견) | 7계열(`src/views/zine.ts`) |
| 홈/자료실 | `scripts/generate-home.mjs` → `public/{,en/,ja/}index.html` | 정적 생성, 자료실 100건, 검색·필터·랜덤 |
| OCR | `public/assets/ocr.js`, `ocr-text.js` | tesseract.js 브라우저 내 처리(이미지 미전송), 언어 데이터 지연 로드, 취소 지원 |
| 공유 PNG | `public/assets/aura-card.js` | 1080×1350 캔버스, 유형·판정만 포함 |
| 테스트 | `tests/*.test.ts`, `tests/zine.test.js`, `scripts/browser-smoke.mjs` | Vitest + Playwright 스모크 |

## 3. 아트워크 연결 검증

- `public/assets/zine/types/`: SVG 100개(모든 ID), WebP 65개.
- `src/ui-assets.ts` 매핑: **WebP 65종 + SVG 35종 = 100종**, 모든 `?v=` 해시가 실제 파일 바이트와 일치(`tests/zine.test.js` 통과).
- WebP 65장은 1080×1080, 중앙값 343KB, 최대 504KB. WebP가 있는 65종의 SVG(합계 수백 KB)는 사용되지 않는 예비 파일.

## 4. 빌드 기준선 (이 작업 환경)

- 이 세션은 패키지 설치가 차단되어 `npm ci`/`npm run build`(vitest·hono·@cloudflare/workers-types 필요)를 그대로 실행할 수 없음. **로컬 빌드 실패가 아니라 환경 제약**이다.
- 대체 실행(bun 1.4.4의 vitest 호환 러너):
  - `tests/analyzer.test.ts`, `tests/zine.test.js`: 54 통과
  - `tests/ocr-text.test.ts`: 35 통과
  - `tests/locales.test.ts`: 6 통과
  - `tests/app.test.ts`: `hono` 미설치로 실행 불가 (코드 문제 아님)
- Cloudflare 원격 빌드·배포 토큰은 확인 권한 없음.

## 5. 운영 상태

- 운영 주소(코드에 명시): `https://auracheck.dark-smoke-6a9b.workers.dev` — 홈(한국어)·자료실 100종 응답 확인.
- 외부 페치 도구로 `/result/card?t=21` 등을 열었을 때 결과 카드 대신 **홈 페이지가 반환**됨. 도구의 리다이렉트 처리 때문일 수 있어 판단 보류. 휴대폰 브라우저에서 결과 카드가 열리는지 확인 필요(아래 P0 후보).

## 6. 문제 목록

### P0 (서비스 중단급)
- **P0-후보 1**: 운영 Worker에서 `/result/card` 라우트가 결과 대신 홈으로 가는지 확인 필요. 실제로 그렇다면 `wrangler.worker.toml`이 아닌 설정(`wrangler.toml`/정적 전용)으로 배포된 것. 코드로는 재현되지 않음.

### P1
1. **짧은 입력의 정체불명 쏠림**: 바이오 없이 게시물만 넣는 일반적 사용에서 `bioEmpty=1`, `short`, `lowSignal`이 항상 켜져 3번(정체불명)이 거의 모든 짧은 입력의 1위가 됨. 예: "나는 관종이 싫다", "리트윗 좀 해주세요 제발", "ratio + touch grass + chronically online lmao" 모두 3번.
2. **문맥 미처리**: 부정("~안 함", "싫다"), 인용(RT/따옴표), 반어("정상인임ㅋㅋ"), 과장된 자조("인생 망했다ㅋㅋ")를 구분하지 않음.
3. **인터넷 은어 사전 부재**: 관종·실트·맞팔·뮤트·블언블·계폭, ratio·oomf·mutuals·touch grass, 草·界隈·相互·鍵垢·FF外 등 서비스 정체성 핵심 어휘가 거의 없음.
4. **판정 불확실성 미반환**: 후보 점수차·입력 충분성·모순 특징을 반환하지 않아 보조 분석·안내 문구를 붙일 수 없음.
5. **정확도 측정 수단 부재**: 회귀 테스트(키워드→유형 고정 사례)만 있고 벤치마크가 없음.
6. **자료실 이미지 용량**: 썸네일(600×480 표시)에 1080px WebP 원본 사용. 자료실을 끝까지 보면 WebP만 약 22MB.

### P2
1. 결과 공유 링크의 OG 이미지가 100종 모두 `bureau.png` 하나(`USE_TYPE_OG_IMAGES=false`). 유형별 미리보기가 없어 X 타임라인 노출 매력이 약함.
2. `sitemap.xml` 없음, `robots.txt`에 Sitemap 항목 없음.
3. 정적 응답에 CSP 없음(`public/_headers`).
4. 지터(0.08)가 근소한 차이의 판정을 뒤집을 수 있음 → 벤치마크로 측정.
5. 16번 유형명 `말 바꾸고  Mor 타입`(공백 2칸·영문 혼입)은 기획서 원문 보존 규칙으로 유지 중. 소유자 결정 필요(변경하지 않음).
6. 죽은 코드: `src/views/character.ts`(미사용 placeholder), `src/config.ts`의 `USE_TYPE_IMAGE_FILES`.

### P3
- 오래된 주석(“placeholder”, “Pages 환경 변수”) 일부가 현행 Workers 구조와 다름.
- 기본 브랜치 설정이 `main`이 아님(GitHub 설정, 코드 밖).

## 7. 처리 순서

P0 후보는 코드로 재현되지 않으므로 사용자 확인 항목으로 남기고, P1-1~5(엔진·벤치마크)부터 진행한다. P1-6은 Phase 09에서 썸네일 생성으로 처리.
