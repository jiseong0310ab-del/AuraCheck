/**
 * 트위터(X) 공유 링크 생성
 *
 * 공유 문구에는 일부러 '@아이디'를 넣지 않는다.
 *  → 남의 아이디로 분석한 결과를 공유해도 그 사람에게 멘션 알림이 가지 않게 하기 위함.
 *    (아이디는 링크된 결과 페이지의 제목/카드에 이미 나온다)
 */
import { SITE } from '../config';
import type { AuraType } from '../data/types';

export function buildShareText(type: AuraType): string {
  return [
    `[${SITE.name}] 트위터 매운맛 분석 결과`,
    `「${type.name}」`,
    `"${type.roast}"`,
    '',
    '너도 맞아볼래? 👇',
  ].join('\n');
}

/** 트윗 작성 창이 문구/링크/해시태그가 채워진 채로 열린다. */
export function buildTweetIntentUrl(type: AuraType, resultUrl: string): string {
  const params = new URLSearchParams({
    text: buildShareText(type),
    url: resultUrl,
    hashtags: SITE.shareHashtag,
  });
  return `https://twitter.com/intent/tweet?${params.toString()}`;
}
