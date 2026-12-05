/**
 * Cloudflare 환경 변수 / 바인딩 타입
 *
 * 설정 위치
 *  - 로컬: 프로젝트 루트의 .dev.vars 파일 (KEY=VALUE 형식, git 에 올리지 말 것)
 *  - 배포: Cloudflare 대시보드 → Pages 프로젝트 → Settings → Variables and Secrets
 *
 * 전부 선택값이다. 비워두면 광고 자리에 placeholder 박스가 나온다.
 */
export interface Env {
  /** Google AdSense 게시자 ID. 예: 'ca-pub-1234567890123456' */
  ADSENSE_CLIENT?: string;
  /** 결과 페이지 중간 광고 슬롯 ID. 예: '1234567890' */
  ADSENSE_SLOT_RESULT_MIDDLE?: string;
  /** 결과 페이지 하단 광고 슬롯 ID */
  ADSENSE_SLOT_RESULT_BOTTOM?: string;
}
