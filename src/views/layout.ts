import { html } from 'hono/html';
import type { HtmlEscapedString } from 'hono/utils/html';
import { resultCopy, type Locale } from '../lib/locale';
import { brand } from './brand';
import { appStyleUrl, appScriptUrl } from '../ui-assets';
type Html = HtmlEscapedString | Promise<HtmlEscapedString>;
interface PageMeta {
  title: string; ogTitle: string; description: string; canonicalUrl: string; ogImage: string;
  locale: Locale; alternates: Record<Locale, string>; headExtra?: Html | string;
  /** 공개 자료실 예시(sample=1)만 색인. 개인 결과·뽑기 결과는 noindex. */
  indexable?: boolean;
}
export function layout(meta: PageMeta, body: Html) {
  return html`<!DOCTYPE html>
<html lang="${meta.locale}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${meta.title}</title><meta name="description" content="${meta.description}">
<link rel="canonical" href="${meta.canonicalUrl}"><meta name="robots" content="${meta.indexable ? 'index, follow' : 'noindex, follow'}">
${meta.indexable ? html`<link rel="alternate" hreflang="ko" href="${meta.alternates.ko}"><link rel="alternate" hreflang="en" href="${meta.alternates.en}"><link rel="alternate" hreflang="ja" href="${meta.alternates.ja}"><link rel="alternate" hreflang="x-default" href="${meta.alternates.ko}">` : ''}
<meta name="theme-color" content="#e9e4d2">
<meta property="og:type" content="website"><meta property="og:site_name" content="AuraCheck">
<meta property="og:locale" content="${{ko:'ko_KR',en:'en_US',ja:'ja_JP'}[meta.locale]}">
<meta property="og:title" content="${meta.ogTitle}"><meta property="og:description" content="${meta.description}">
<meta property="og:url" content="${meta.canonicalUrl}"><meta property="og:image" content="${meta.ogImage}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${meta.ogTitle}">
<meta name="twitter:description" content="${meta.description}"><meta name="twitter:image" content="${meta.ogImage}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${appStyleUrl}">
${meta.headExtra ?? ''}
</head><body>
${brand(meta.locale, meta.alternates)}
<main class="container result-shell" id="main">${body}</main>
<footer class="site-footer shell"><span>© AuraCheck</span><span>${resultCopy[meta.locale].safety}</span></footer>
<script src="${appScriptUrl}" defer></script>
</body></html>`;
}
