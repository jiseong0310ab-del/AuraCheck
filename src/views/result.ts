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
  const featured = [3, 4, 7, 12, 21, 23].includes(type.id);
  const labels = {
    ko: { office: '인터넷 인간 감정소', verdict: '감정 결과', evidence: '참고 기록', warning: '비공인 인터넷 자아 풍자', share: '본인 등판하기' },
    en: { office: 'Department of Online Human Affairs', verdict: 'FIELD VERDICT', evidence: 'FIELD NOTES', warning: 'UNOFFICIAL INTERNET SATIRE', share: 'Expose myself' },
    ja: { office: 'インターネット人間鑑定所', verdict: '鑑定結果', evidence: '参考記録', warning: '非公認・ネット人格ネタ', share: '本人出頭' },
  }[locale];
  const notes = {
    ko: {3:'목격자는 많지만 정체를 아는 사람은 없음.',4:'본인 인생의 홍보팀장.',7:'오늘도 일기장이 공공재가 되었습니다.',12:'알림이 없으면 자아도 없음.',21:'원본 작성자를 찾는 중입니다.',23:'본진은 없지만 전쟁터는 많음.'},
    en: {3:'Mutuals exist. Witnesses do not.',4:'Head of PR for their own existence.',7:'Dear diary, now available to the public.',12:'No notifications. No identity.',21:'Original author not located.',23:'No home base. Infinite battlefields.'},
    ja: {3:'相互はいる。正体を知る者はいない。',4:'自分株式会社の広報部長。',7:'日記帳、本日も全世界公開。',12:'通知がないと自我もない。',21:'原作者を捜索中。',23:'本拠地なし。戦場は無限。'},
  }[locale] as Partial<Record<number, string>>;
  const note = notes[type.id];
  const body = html`
    <div class="case-rail"><span>${labels.office}</span><span>AC / ${number}</span></div><p class="eyebrow label-rail">${labels.warning}</p>
    <section class="result card" data-family="${family}" data-type="${type.id}" data-featured="${featured ? 'true' : 'false'}" aria-labelledby="type-name">
      <div class="result__copy"><div class="case-verdict">${labels.verdict}<span>NO.${number}</span></div><div class="result__tags"><p class="badge">${fromText ? t.text : t.nickname}</p><span class="result__no">TYPE ${number} / 100</span></div>
      <h1 id="type-name">${type.name}</h1>${note ? html`<p class="specimen-line">${note}</p>` : ''}<blockquote class="roast">${type.roast}</blockquote></div>
      <div class="result__media" aria-hidden="true">
        <img class="result__art" src="/assets/zine/types/${type.id}.svg?v=case1" width="${featured ? 600 : 360}" height="${featured ? 480 : 290}" alt="">
        
      <span class="specimen-seal" aria-hidden="true">FILED<br>AC-${number}</span></div>
      <div class="case-bottom"><span>${labels.warning}</span><span>✳ AuraCheck</span></div>
    </section>
    <section class="share card" aria-label="${t.share}" data-share-card data-card-name="${type.name}" data-card-roast="${type.roast}" data-card-type="${type.id}" data-card-family="${family}" data-card-mode="${p.mode}" data-card-error="${t.imageError}" data-card-ready="${t.imageReady}" data-card-share-error="${t.imageShareError}">
      <div><p class="eyebrow">${labels.share}</p><h2>${t.share}</h2><p class="hint">${t.shareNote}</p></div>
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
      <p class="eyebrow">${labels.evidence}</p><p class="hint">${fromText ? t.textNote : t.nickNote}</p>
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
