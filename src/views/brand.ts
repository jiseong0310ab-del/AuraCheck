import { html } from 'hono/html';
import { homePath, LOCALES, type Locale } from '../lib/locale';
const labels = { ko: '한국어', en: 'EN', ja: '日本語' };
export function brand(locale: Locale, urls?: Record<Locale, string>) {
  return html`<header class="site-header shell">
    <a class="logo" href="${homePath(locale)}" aria-label="AuraCheck"><img class="mark" src="/favicon.svg" width="32" height="32" alt="">Aura<span>Check</span></a>
    <nav class="languages" aria-label="Language">${LOCALES.map((l) =>
      html`<a href="${urls?.[l] ?? homePath(l)}" lang="${l}" aria-current="${l === locale ? 'page' : 'false'}">${labels[l]}</a>`
    )}</nav>
  </header>`;
}
