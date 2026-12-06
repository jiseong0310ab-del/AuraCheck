# AuraCheck 2.0 업그레이드 진행 기록

다음 세션은 이 파일만 읽고 이어서 작업할 수 있어야 한다. 소규모 작업이 끝날 때마다 갱신한다.

## 현재 상태 요약

- 기준 main: `2e47337` (PR #25, 2026-12-06)
- 작업 브랜치(서로 쌓이는 순서): `upgrade/p00-diagnosis`
- 현재 작업: Phase 00 완료 → Phase 02 벤치마크 구축 시작

## 완료된 작업

| Phase | 내용 | 브랜치 | 검수 |
|---|---|---|---|
| 00 | 저장소·서비스 진단, P0~P3 분류 (`docs/upgrade/00-diagnosis.md`) | `upgrade/p00-diagnosis` | 기존 테스트 95건 통과(bun), app.test는 환경상 미실행 |

## 남은 작업

- Phase 02: 합성 벤치마크 + 평가 하네스, 기존 엔진 기준선
- Phase 01: Aura Engine 2.0
- Phase 03~04: Gemini Assist / Analysis Router (기본 OFF)
- Phase 05: 100종 아트 컨택트 시트 검수
- Phase 06~08: UI·공유·궁합
- Phase 09~10: 성능·보안·SEO, 통합 검수

## 설계 결정

- 작업 기준을 GitHub 기본 브랜치가 아닌 `main`으로 한다(최신 개발선).

## 발견된 문제

`docs/upgrade/00-diagnosis.md` 6절 참고.

## 환경 제약 (이 세션)

- GitHub 푸시 권한 없음 → 로컬 커밋 후 git bundle/패치로 전달.
- 패키지 설치 불가 → `npm run build` 미실행. bun 1.4.4로 Vitest 테스트 대체 실행, `hono`가 필요한 `tests/app.test.ts`는 미실행.

## 다음 작업의 정확한 시작 지점

`upgrade/p00-diagnosis` 위에서 `upgrade/p02-benchmark` 브랜치를 만들고 `bench/` 디렉터리부터 작성.
