import { html } from 'hono/html';
import type { AuraType } from '../data/types';
import { homePath, resultCopy, type Locale } from '../lib/locale';
import { adSlot, adsHeadScript, type AdsConfig } from './ads';
import { layout } from './layout';
import { zineFamily } from './zine';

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
  const number = String(type.id).padStart(2, '0');
  const family = zineFamily(type.id);
  const featured = [3, 4, 7, 21, 23].includes(type.id);
  const body = html`
    <p class="eyebrow label-rail"><i class="signal-dot" aria-hidden="true"></i> ${t.eyebrow}</p>
    <section class="result card" data-family="${family}" data-type="${type.id}" data-featured="${featured ? 'true' : 'false'}" aria-labelledby="type-name">
      <div class="result__copy"><div class="result__tags"><p class="badge">${fromText ? t.text : t.nickname}</p><span class="result__no">TYPE ${number} / 100</span></div>
      <h1 id="type-name">${type.name}</h1><blockquote class="roast">${type.roast}</blockquote></div>
      <div class="result__media" aria-hidden="true">
        <img class="result__art" src="/assets/zine/types/${type.id}.svg?v=editorial1" width="${featured ? 600 : 360}" height="${featured ? 480 : 290}" alt="">
        
      </div>
    </section>
    <section class="share card" aria-label="${t.share}" data-share-card data-card-name="${type.name}" data-card-roast="${type.roast}" data-card-type="${type.id}" data-card-family="${family}" data-card-mode="${p.mode}" data-card-error="${t.imageError}" data-card-ready="${t.imageReady}" data-card-share-error="${t.imageShareError}">
      <div><h2>${t.share}</h2><p class="hint">${t.shareNote}</p></div>
      <div class="share__row">
        <button type="button" class="btn btn--primary" data-copy-url="${p.canonicalUrl}" hidden>${t.copy}</button>
        <button type="button" class="btn btn--ghost" data-make-card aria-expanded="false" aria-controls="image-card" hidden>${t.image}</button>
        <button type="button" class="btn btn--ghost" data-native-share data-share-title="${title}" data-share-url="${p.canonicalUrl}" hidden>${t.native}</button>
        <a class="btn btn--ghost" href="${p.tweetIntentUrl}" target="_blank" rel="noopener noreferrer">${t.x}</a>
      </div>
      <div class="share-card-preview" id="image-card" hidden>
        <img data-card-preview width="1080" height="1350" alt="${t.imageAlt}">
        <div class="share-image-actions">
          <a data-card-download class="btn btn--primary" download="auracheck-${type.id}.png">${t.download}</a>
          <button type="button" data-card-share class="btn btn--ghost" hidden>${t.shareImage}</button>
        </div>
      </div>
      <p class="hint" role="status" data-share-feedback hidden></p>
    </section>
    <div class="result-context">
      <p class="hint">${fromText ? t.textNote : t.nickNote}</p>
      ${fromText && p.evidenceLabels.length ? html`<div class="signals"><p>${t.signals}</p><ul>${p.evidenceLabels.map((x) => html`<li>${x}</li>`)}</ul></div>` : ''}
    </div>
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
