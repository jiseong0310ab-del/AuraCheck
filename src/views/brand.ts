import { html } from 'hono/html';
import { homePath, languageLabels, LOCALES, type Locale } from '../lib/locale';
export function brand(locale: Locale, urls?: Record<Locale, string>) {
  return html`<header class="site-header shell">
    <a class="logo" href="${homePath(locale)}" aria-label="AuraCheck"><img class="mark" src="/favicon.svg" width="32" height="32" alt="">Aura<span>Check</span></a>
    <nav class="languages" aria-label="Language">${LOCALES.map((l) =>
      html`<a href="${urls?.[l] ?? homePath(l)}" lang="${l}" aria-current="${l === locale ? 'page' : 'false'}">${languageLabels[l]}</a>`
    )}</nav>
  </header>`;
}
