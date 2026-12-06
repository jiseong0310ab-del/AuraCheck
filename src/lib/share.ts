import { SITE } from '../config';
import type { AuraType } from '../data/types';
import type { Locale } from './locale';

/**
 * X 공유 문구. 광고 문구가 아니라 본인이 타임라인에 쓰는 말투로, 언어별 X 이용자 문체에 맞춘다.
 * 유형 이름만 넣는다. 원문·닉네임·감지 특징은 넣지 않는다.
 */
const SHARE_TEXT: Record<Locale, (name: string) => string> = {
  'zh-CN': name => `测出来是「${name}」，翻了下主页，行吧确实\n互关来交一下作业？`,
  'zh-TW': name => `我測出「${name}」，互追的各位先別笑，換你交卷`,
  ko: (name) => `내 타임라인 감정 결과: ${name}래ㅋㅋ\n트친들은 뭐 나옴?`,
  en: (name) => `apparently my posting aura is "${name}" and the evidence is unfortunately on the timeline\nmutuals what did you get`,
  ja: (name) => `投稿オーラ「${name}」だった。心当たりありすぎて草\n相互さんは何タイプ？`,
};

export function buildShareText(type: AuraType, locale: Locale = 'ko'): string {
  return SHARE_TEXT[locale](type.name);
}

export function buildTweetIntentUrl(type: AuraType, resultUrl: string, locale: Locale = 'ko'): string {
  const url = new URL('https://twitter.com/intent/tweet');
  url.search = new URLSearchParams({ text: buildShareText(type, locale), url: resultUrl, hashtags: SITE.shareHashtag }).toString();
  return url.toString();
}
