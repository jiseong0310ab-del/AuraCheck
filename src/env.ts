/**
 * Cloudflare 환경 변수 / 바인딩 타입
 *
 * 설정 위치
 *  - 로컬: 프로젝트 루트의 .dev.vars 파일 (KEY=VALUE 형식, git 에 올리지 말 것)
 *  - 배포: Cloudflare 대시보드 → Pages 프로젝트 → Settings → Variables and Secrets
 *
 * 전부 선택값이다. 광고 설정이 비어 있으면 광고를 표시하지 않는다.
 *
 * Gemini Assist(GEMINI_*)는 기본 꺼짐이다. 키는 반드시 Worker Secret 으로 넣는다:
 *   npx wrangler secret put GEMINI_API_KEY --config wrangler.worker.toml
 * 나머지 설정과 켜는 조건은 src/lib/assist/config.ts, docs/upgrade/03-gemini-assist.md 참고.
 */
import type { AssistEnv } from './lib/assist/config';

export interface Env extends AssistEnv {
  /** 'log' 이면 분석 1건마다 개인정보 없는 집계용 한 줄을 Workers 로그에 남긴다 (src/lib/metrics.ts). 기본 꺼짐. */
  AURA_METRICS?: string;
  /** Complete Adsterra 300×250 banner HTML from the publisher dashboard. */
  ADSTERRA_BANNER_HTML?: string;
  ADSTERRA_BANNER_KEY?: string;
  ADSTERRA_POPUNDER_URL?: string;
  ADSTERRA_SOCIAL_BAR_URL?: string;
  /** Google AdSense 게시자 ID. 예: 'ca-pub-1234567890123456' */
  ADSENSE_CLIENT?: string;
  /** 결과 페이지 중간 광고 슬롯 ID. 예: '1234567890' */
  ADSENSE_SLOT_RESULT_MIDDLE?: string;
  /** 결과 페이지 하단 광고 슬롯 ID */
  ADSENSE_SLOT_RESULT_BOTTOM?: string;
}
