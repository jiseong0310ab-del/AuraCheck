/**
 * 사이트 전역 설정
 *
 * 광고 ID 처럼 배포 환경마다 다른 값은 여기 말고 환경 변수(src/env.ts)로 넣는다.
 */
export const SITE = {
  name: 'AuraCheck',
  /** 홈/공유 문구에 쓰는 한 줄 소개 */
  tagline: '트위터 프로필, 매운맛으로 털어드림',
  /** 기본 OG 이미지 (public/og/default.png, 1200x630) */
  defaultOgImage: '/og/default.png',
  /** 트위터 공유 시 붙는 해시태그 (# 없이) */
  shareHashtag: 'AuraCheck',
} as const;

/**
 * 유형별 캐릭터 이미지
 *
 * - false: 유형 번호로 자동 생성한 SVG placeholder 를 페이지에 인라인으로 그린다 (지금 상태).
 * - true : public/images/types/{id}.png 를 쓴다. 이미지 100장을 넣은 뒤 true 로 바꾸면 끝.
 */
export const USE_TYPE_IMAGE_FILES = false;

/**
 * 유형별 OG 이미지
 *
 * - false: 모든 결과가 기본 OG 이미지(SITE.defaultOgImage)를 쓴다 (지금 상태).
 * - true : public/og/types/{id}.png 를 쓴다.
 *          `npm run og -- --types` 로 100장을 만든 뒤 true 로 바꾸면 된다.
 */
export const USE_TYPE_OG_IMAGES = false;
