import { html } from 'hono/html';
import type { AuraType } from '../data/types';
import { homePath, resultCopy, type Locale } from '../lib/locale';
import { adSlot, adsHeadScript, type AdsConfig } from './ads';
import { characterArt } from './character';
import { layout } from './layout';

export interface ResultPageProps {
  type: AuraType; locale: Locale; mode: 'text' | 'username'; evidenceLabels: string[];
  canonicalUrl: string; alternates: Record<Locale, string>; ogImage: string; tweetIntentUrl: string; ads: AdsConfig;
}
export function resultPage(p: ResultPageProps) {
  const { type, locale } = p, t = resultCopy[locale], fromText = p.mode === 'text';
  const title = `${type.name} · AuraCheck`;
  const description = `[${type.name}] ${type.roast}`;
  const home = homePath(locale);
  const slot = p.ads.slots['result-bottom'] ? 'result-bottom' : 'result-middle';
  const adsOn = Boolean(p.ads.client && p.ads.slots[slot]);
  const body = html`
    <p class="eyebrow label-rail">${t.eyebrow}</p>
    <section class="result card" aria-labelledby="type-name">
      <div class="result__media"><div class="character">${characterArt(type)}</div><span class="result__no">TYPE ${String(type.id).padStart(2, '0')} / 100</span></div>
      <div class="result__copy"><p class="badge">${fromText ? t.text : t.nickname}</p>
      <h1 id="type-name">${type.name}</h1><blockquote class="roast">${type.roast}</blockquote>
      <p class="hint">${fromText ? t.textNote : t.nickNote}</p>
      ${fromText && p.evidenceLabels.length ? html`<div class="signals"><p>${t.signals}</p><ul>${p.evidenceLabels.map((x) => html`<li>${x}</li>`)}</ul></div>` : ''}
      </div>
    </section>
    <section class="share card" aria-label="${t.share}">
      <div><h2>${t.share}</h2><p class="hint">${t.shareNote}</p></div>
      <div class="share__row">
        <button type="button" class="btn btn--primary" data-copy-url="${p.canonicalUrl}">${t.copy}</button>
        <button type="button" class="btn btn--ghost" data-native-share data-share-title="${title}" data-share-url="${p.canonicalUrl}" hidden>${t.native}</button>
        <a class="btn btn--ghost" href="${p.tweetIntentUrl}" target="_blank" rel="noopener noreferrer">${t.x}</a>
      </div>
    </section>
    <section class="sw" aria-label="${t.text}">
      <article class="card sw__card"><span aria-hidden="true">✦</span><h2>${t.strength}</h2><p>${type.strength}</p></article>
      <article class="card sw__card"><span aria-hidden="true">◇</span><h2>${t.weakness}</h2><p>${type.weakness}</p></article>
    </section>
    <a class="btn btn--ghost again" href="${fromText ? home : home + '#shot'}">${fromText ? t.again : t.retry} <svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M4 12L12 4M5 4h7v7"/></svg></a>
    ${adsOn ? adSlot(slot, p.ads) : ''}
  `;
  return layout({ title, ogTitle: title, description, canonicalUrl: p.canonicalUrl, ogImage: p.ogImage,
    locale, alternates: p.alternates, headExtra: adsOn ? adsHeadScript(p.ads) : undefined }, body);
}
