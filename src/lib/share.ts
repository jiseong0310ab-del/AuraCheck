import { SITE } from '../config';
import type { AuraType } from '../data/types';
import { resultCopy, type Locale } from './locale';

export function buildShareText(type: AuraType, locale: Locale = 'ko'): string {
  return `AuraCheck / ${type.name}\n\n${resultCopy[locale].shareCue}`;
}

export function buildTweetIntentUrl(type: AuraType, resultUrl: string, locale: Locale = 'ko'): string {
  const url = new URL('https://twitter.com/intent/tweet');
  url.search = new URLSearchParams({ text: buildShareText(type, locale), url: resultUrl, hashtags: SITE.shareHashtag }).toString();
  return url.toString();
}
