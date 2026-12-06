import { SITE } from '../config';
import type { AuraType } from '../data/types';
import type { Locale } from './locale';

/**
 * X 공유 문구. 광고 문구가 아니라 본인이 타임라인에 쓰는 말투로, 언어별 X 이용자 문체에 맞춘다.
 * 유형 이름만 넣는다. 원문·닉네임·감지 특징은 넣지 않는다.
 */
const SHARE_TEXT: Record<Locale, (name: string) => string> = {
  ko: (name) => `인터넷 인간 감정소에서 나보고 [${name}]래ㅋㅋ\n아니 내가 왜 이 유형임\n\n트친들 본인 유형 검사해보셈`,
  en: (name) => `the Department of Online Human Affairs filed me as "${name}" and i would like to appeal\n\nmutuals go open your own case`,
  ja: (name) => `インターネット人間鑑定所に「${name}」って鑑定されたんだけどｗ\nなんでこれなの\n\n相互さんも鑑定されてきて`,
};

export function buildShareText(type: AuraType, locale: Locale = 'ko'): string {
  return SHARE_TEXT[locale](type.name);
}

export function buildTweetIntentUrl(type: AuraType, resultUrl: string, locale: Locale = 'ko'): string {
  const url = new URL('https://twitter.com/intent/tweet');
  url.search = new URLSearchParams({ text: buildShareText(type, locale), url: resultUrl, hashtags: SITE.shareHashtag }).toString();
  return url.toString();
}
