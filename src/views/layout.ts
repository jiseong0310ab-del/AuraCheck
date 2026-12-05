/**
 * 공통 HTML 레이아웃 (서버 렌더링 페이지용)
 *
 * Open Graph / Twitter Card 메타태그를 여기서 한 번에 넣는다.
 * hono/html 의 html`` 템플릿은 ${} 안의 문자열을 자동으로 이스케이프한다 (XSS 방지).
 */
import { html } from 'hono/html';
import type { HtmlEscapedString } from 'hono/utils/html';
import { SITE } from '../config';

type Html = HtmlEscapedString | Promise<HtmlEscapedString>;

export interface PageMeta {
  /** <title> */
  title: string;
  /** og:title / twitter:title */
  ogTitle: string;
  /** description / og:description / twitter:description */
  description: string;
  /** 절대 URL */
  canonicalUrl: string;
  /** 절대 URL. 트위터 카드는 PNG/JPG 여야 한다 (SVG 불가). */
  ogImage: string;
  /** 검색엔진 색인 제외 (결과 페이지: 남의 아이디가 검색에 걸리지 않게) */
  noindex?: boolean;
  /** <head> 추가 태그 (광고 스크립트 등) */
  headExtra?: Html | string;
}

export function layout(meta: PageMeta, body: Html) {
  return html`<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${meta.title}</title>
  <meta name="description" content="${meta.description}">
  <link rel="canonical" href="${meta.canonicalUrl}">
  ${meta.noindex ? html`<meta name="robots" content="noindex, follow">` : ''}
  <meta name="theme-color" content="#120c0d">

  <!-- Open Graph (카카오톡/페이스북/디스코드 등 미리보기) -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:title" content="${meta.ogTitle}">
  <meta property="og:description" content="${meta.description}">
  <meta property="og:url" content="${meta.canonicalUrl}">
  <meta property="og:image" content="${meta.ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">

  <!-- Twitter(X) 카드 -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${meta.ogTitle}">
  <meta name="twitter:description" content="${meta.description}">
  <meta name="twitter:image" content="${meta.ogImage}">

  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/style.css">
  ${meta.headExtra ?? ''}
</head>
<body>
  <header class="site-header">
    <a class="logo" href="/" aria-label="${SITE.name} 홈">Aura<span>Check</span><i aria-hidden="true">🌶️</i></a>
  </header>
  <main class="container">
${body}
  </main>
  <footer class="site-footer">
    <p>재미로 보는 결과다. 진지하게 받아들이면 그게 더 매운 거다.</p>
    <p>AI 없이 규칙 기반으로 분석하며, 입력한 텍스트는 저장하지 않습니다.</p>
    <p>© ${SITE.name}</p>
  </footer>
  <script src="/assets/app.js" defer></script>
</body>
</html>`;
}
