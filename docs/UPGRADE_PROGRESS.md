# AuraCheck 2.0 업그레이드 진행 기록

다음 세션은 이 파일만 읽고 이어서 작업할 수 있어야 한다.

## 현재 상태 요약 (2026-12-06)

- 기준 main: `2e47337` (PR #25)
- 이 세션은 GitHub 푸시 권한이 없어 **로컬 커밋만 했다.** 결과는 git bundle(`auracheck-upgrade.bundle`)과 패치 묶음으로 전달했다. PR은 아직 없다.
- 브랜치는 서로 쌓여 있다(앞 브랜치가 뒤 브랜치의 기반). 병합 순서 = 아래 표 순서.

| 순서 | 브랜치 | 커밋 | 내용 | 문서 |
|---|---|---|---|---|
| 1 | `upgrade/p00-diagnosis` | 75186fb | 진단, P0~P3 | `docs/upgrade/00-diagnosis.md` |
| 2 | `upgrade/p02-benchmark` | eecc877 | 합성 벤치마크 5,400건, v1 기준선 | `docs/upgrade/02-benchmark.md` |
| 3 | `upgrade/p01-engine` | ac6b2c7 | Aura Engine 2.0 | `docs/upgrade/01-engine.md` |
| 4 | `upgrade/p03-gemini-assist` | c32eaab | Gemini Assist·Router(기본 OFF) | `docs/upgrade/03-gemini-assist.md` |
| 5 | `upgrade/p05-art-review` | 722b36b | 100종 그림 검수, 비율 처리, 썸네일 | `docs/upgrade/05-art-review.md` |
| 6 | `upgrade/p09-seo-security-ops` | db58370 | 엔진 속도, 색인 정책·sitemap, 헤더, 공유 문구, 운영 지표 | `docs/upgrade/09-perf-security-seo-ops.md` |
| 7 | `upgrade/p10-handoff` | 98d3c42 | 진행 기록, 궁합 설계 | `docs/upgrade/08-contact-experiment-design.md` |

벤치마크를 Phase 01보다 먼저 만든 이유: 엔진을 고치기 전에 기존 엔진 성능을 같은 사례로 재 두기 위해서.

## 핵심 수치 (합성 test 1,800건, `bench/results/`)

| | v1 | v2 |
|---|---|---|
| Top-1 / 관대 / Top-3 | 17.6 / 24.4 / 37.4% | 70.4 / 81.6 / 84.7% |
| Macro F1 | 0.208 | 0.704 |
| 정체불명 쏠림(최다 예측 비중) | 72.6% | 9.5% |
| 문맥 오판(33문장) | 9.1% | 0% |

dev/val 82.3/80.5% → test 70.4%: 시드·어휘 작성자가 같아서 생긴 과적합 신호. 실제 사용자 정확도가 아니다.

## 검수 결과

- bun 1.4.4로 실행한 테스트 182건 통과: `analyzer`, `engine-v2`(신규), `assist`(신규, 모의 응답), `ops`(신규), `locales`, `zine`, `ocr-text`.
- **미실행**: `tests/app.test.ts`(hono 미설치 환경). 이번에 `/analyze`·`/api/analyze`가 `resolveAnalysis`를 거치도록 바꿨고 색인·헤더 단언을 추가했으므로 **반드시 `npm ci && npm run build`로 확인 후 병합**할 것.
- TypeScript: 엔진·assist·metrics 파일은 tsc 6.0.3로 검사(Worker 타입 대신 DOM lib). 전체 `npm run typecheck`(TS 7 + workers-types)는 미실행.
- Worker 번들: `src/app.ts`를 esbuild로 번들(hono 외부 처리) 성공, 약 440KB.
- 결과 화면은 hono 대신 로컬 렌더 심으로 HTML을 만들어 Chrome(390px)에서 확인. 실제 Worker 실행 화면이 아니다.
- WebKit·실제 iPhone 검수 없음.

## 발견된 문제와 상태

| 우선 | 문제 | 상태 |
|---|---|---|
| P0 후보 | 운영 주소 `/result/card?t=…`가 외부 페치 도구에서 홈으로 돌아옴. 도구 문제일 수 있음 | **사용자 확인 필요**: 휴대폰에서 `https://auracheck.dark-smoke-6a9b.workers.dev/result/card?t=21` 열어 결과 카드가 나오는지 |
| P1 | 짧은 입력 정체불명 쏠림, 문맥 미처리, 은어 부재, 불확실성 미반환, 벤치마크 부재 | 해결 |
| P1 | 자료실 이미지 20MB | 해결(1.4MB) |
| P1 | 최대 길이 입력의 CPU 시간(v1 9ms, v2 12ms, 무료 플랜 한도 10ms) | 첫 요청은 25→2ms로 개선, 최악 입력은 남음. 1102 오류 시 입력 상한 축소 |
| P2 | 그림 안 점수 숫자(40, 55), SVG 인포그래픽 23장 | 재제작 필요(도구 없음) |
| P2 | 유형별 OG 이미지 없음 | 설계 필요(09 문서) |
| P2 | CSP 없음 | Report-Only로 관찰 후 도입 권장 |
| P2 | 16번 유형명 `말 바꾸고  Mor 타입` | 소유자 결정 대기(변경 안 함) |
| P3 | `src/views/character.ts` 미사용 | 그대로 둠 |

## 남은 작업 (다음 세션 시작 지점 순)

1. **병합 전 확인**: `npm ci && npm run build`, `npm run test:browser`(Chromium·WebKit), `tests/app.test.ts` 통과 여부. 실패하면 4·6번 브랜치의 `src/app.ts` 변경부터 본다.
2. **Phase 05 콘텐츠**: 100종 × 3개 언어 문구(감정소 소견·관찰 행동·출몰지·팔로워 반응·별칭) 직역투·반복 검수. 시작 파일 `src/data/specimens.ts`, `src/data/type-locales.ts`.
3. **Phase 05 그래픽**: `docs/upgrade/05-art-review.md` 재제작 우선순위대로. 교체 후 `npm i --no-save sharp && node scripts/generate-thumbs.mjs && npm run home`.
4. **Phase 06 UI**: 결과 화면에서 `detail.uncertain`일 때 "증거가 애매해서 비슷한 후보도 같이 보여줌" 식의 이웃 유형 링크 1~2개(점수는 숫자로 보여주지 말 것). 시작 파일 `src/views/result.ts`, 단 결과 URL에는 후보를 싣지 않는다(공유 링크 호환).
5. **Phase 07**: 유형별 OG 이미지 템플릿 재디자인(`scripts/generate-og.ts`의 `typeCard`가 예전 임시 캐릭터 사용).
6. **Phase 08**: `docs/upgrade/08-contact-experiment-design.md` 대로 구현.
7. **엔진**: 영어 성능(65.8%)과 test에서 재현율 0인 유형 42·70·79·86 보강. 반드시 dev/val로만 조정하고 test는 마지막에 한 번.
8. **Gemini**: 운영 활성화 비권장(약관·효과). 다시 검토한다면 `docs/upgrade/03-gemini-assist.md`의 "켜기 전 확인 목록"부터.

## 설계 결정 (요약)

- 엔진 API·공유 링크 형식 유지. 새 특징 키만 추가해 기존 링크의 근거 키는 계속 유효.
- 이웃 유형 목록은 엔진(`src/data/type-profiles.ts`)과 벤치마크 관대 정답 집합의 단일 출처.
- 내부 점수·불확실성은 화면에 숫자로 내지 않는다.
- Gemini에는 원문을 보내지 않는다 → 그래서 기대 효과도 작다는 평가까지 기록.
- 그림은 새로 만들지 않았고 노출 방식만 고쳤다.

## 이 세션에서 쓴 보조 도구 (저장소 밖)

- 컨택트 시트: sharp로 계열별 5열 시트 렌더(그림 + 번호·이름·형식 라벨).
- 결과 화면 미리보기: `hono/html`의 `html`/`raw`만 흉내 낸 로컬 심으로 `resultPage()`를 정적 HTML로 렌더 → Chrome 스크린샷.
- 성능: esbuild로 번들해 Node(V8)에서 측정, `--cpu-prof`로 병목 확인.

## 환경 제약 (이 세션)

- GitHub 푸시 권한 없음, 패키지 설치 불가, 외부 사이트 접속 불가(운영 주소는 웹 페치 도구로만 확인).
