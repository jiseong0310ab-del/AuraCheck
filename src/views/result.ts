import { html } from 'hono/html';
import { chineseObservation } from '../data/chinese-cases';
import { getTypeById, type AuraType } from '../data/types';
import { localizeType } from '../data/type-locales';
import { typeProfile } from '../data/type-profiles';
import { cardPath } from '../lib/result-url';
import { adLabels, homePath, resultCopy, type Locale } from '../lib/locale';
import { adsterraBanner, adSlot, adsHeadScript, type AdsConfig } from './ads';
import { contactLabel, contactPath } from './contact';
import { layout } from './layout';
import { zineFamily } from './zine';
import { cardScriptUrl, typeArtSizes, typeArtUrls } from '../ui-assets';
import { fieldLabels, specimens } from '../data/specimens';
import { archiveNotes } from '../data/archive';

export interface ResultPageProps {
  type: AuraType; locale: Locale; mode: 'text' | 'username'; preview?: boolean; evidenceLabels: string[];
  canonicalUrl: string; alternates: Record<Locale, string>; ogImage: string; tweetIntentUrl: string; ads: AdsConfig;
  adsterra: boolean;
  adFrameOrigin: string;
  socialBar: boolean;
  popunder: string;
  metrics: boolean;
  personal?: { lowInformation: boolean; signals: string[]; secondary?: { type: AuraType; reason: string } };
}
export function resultPage(p: ResultPageProps) {
  const { type, locale } = p, t = resultCopy[locale], fromText = p.mode === 'text';
  const title = `${type.name} · AuraCheck`;
  const description = `[${type.name}] ${type.roast}`;
  const home = homePath(locale);
  const slot = p.ads.slots['result-bottom'] ? 'result-bottom' : 'result-middle';
  const adsOn = Boolean(!p.adsterra && p.ads.client && p.ads.slots[slot]);
  const formats = { ko: ['카드 형식', '기본 카드', '감정서'], en: ['Card format', 'Original card', 'Case report'], ja: ['カード形式', '通常カード', '鑑定書'], 'zh-CN': ['卡片样式', '原版卡片', '鉴定书'], 'zh-TW': ['卡片樣式', '原版卡片', '鑑定書'] }[locale];
  const adLabel = adLabels[locale];
  const number = String(type.id).padStart(2, '0');
  const family = zineFamily(type.id);
  const specimen = specimens[type.id];
  const chinese = locale === 'zh-CN' || locale === 'zh-TW';
  const field = chinese ? undefined : specimen?.notes[locale];
  const fields = fieldLabels[locale];
  const observation = chinese ? chineseObservation(type.id, locale) : field?.observation;
  const artUrl = typeArtUrls[type.id];
  const featured = Boolean(specimen);
  // 5:4 가 아닌 그림(세로형·파노라마)은 잘라내지 않고 통째로 보여준다
  const [artW, artH] = typeArtSizes[type.id] ?? [600, 480];
  const whole = featured && Math.abs(artW / artH - 1.25) > 0.1;
  const labels = {
    'zh-CN': { office: '互联网人类观察室', verdict: '鉴定结果', evidence: '本次线索', warning: '非官方发帖观察', share: '分享' },
    'zh-TW': { office: '網路人類觀察室', verdict: '鑑定結果', evidence: '這次的線索', warning: '非官方發文觀察', share: '分享' },
    ko: { office: '인터넷 인간 감정소', verdict: '감정 결과', evidence: '참고 기록', warning: '비공인 인터넷 자아 풍자', share: '공유' },
    en: { office: 'Department of Online Human Affairs', verdict: 'FIELD VERDICT', evidence: 'FIELD NOTES', warning: 'UNOFFICIAL INTERNET SATIRE', share: 'Share' },
    ja: { office: 'インターネット人間鑑定所', verdict: '鑑定結果', evidence: '参考記録', warning: '非公認・ネット人格ネタ', share: '共有' },
  }[locale];
  const note = field ? undefined : archiveNotes[locale][type.id];
  const archive = {
    'zh-CN': { preview:'公开档案', note:'这是一份供传阅的类型样本。', back:'回到样本库' },
    'zh-TW': { preview:'公開樣本', note:'這是公開的類型範例，還沒看過你的貼文。', back:'回樣本室' },
    ko:{preview:'자료실 예시 열람', note:'공개된 유형 예시입니다. 당신의 글을 분석하거나 닉네임을 뽑은 결과가 아닙니다.', back:'표본 자료실로 돌아가기'},
    en:{preview:'Archive specimen preview', note:'This is a public example, not an analysis of your writing or a nickname draw.', back:'Return to specimen archive'},
    ja:{preview:'資料室のサンプル閲覧', note:'公開されているタイプの例です。あなたの投稿の分析や名前くじの結果ではありません。', back:'標本資料室に戻る'},
  }[locale];
  const detail = {
    'zh-CN': { secondary: '副气质', low: '线索还不够，再加两三条有自己口气的帖子吧。', signals: '还出现了这些写法', similar: '相近类型', mix: '放在一起有看头', try: '用我的截图试试', impression: '动态里的你' },
    'zh-TW': { secondary: '副氣場', low: '目前線索有點少，再貼兩三則平常真的會發的文吧。', signals: '其他發文線索', similar: '氣場相近', mix: '湊在一起有戲', try: '拿我的截圖試試', impression: '你在版面上的樣子' },
    ko: { secondary: '보조 아우라', low: '아직 단서가 적어요. 내 말투가 드러나는 게시물을 두세 개 더 넣어 보세요.', signals: '함께 드러난 말투', similar: '비슷한 아우라', mix: '같이 보면 재밌는 유형', try: '내 캡처로 테스트', impression: '타임라인에서 이렇게 보여요' },
    en: { secondary: 'Secondary aura', low: 'We don’t have much to go on yet. Add a couple of posts that sound unmistakably like you.', signals: 'Other patterns we picked up', similar: 'A neighboring aura', mix: 'An interesting crossover', try: 'Try with my screenshot', impression: 'How this reads on the timeline' },
    ja: { secondary: 'サブオーラ', low: 'まだ手がかりが少なめ。自分らしいポストをあと2、3件足してみてください。', signals: 'ほかに見えた投稿のクセ', similar: '近いオーラ', mix: '並べると面白いタイプ', try: '自分のスクショで試す', impression: 'タイムラインではこう見える' },
  }[locale];
  const rivals = typeProfile(type.id).rivals;
  const close = getTypeById(rivals[0] ?? 0);
  const mix = getTypeById(rivals.find(id => zineFamily(id) !== family) ?? rivals[1] ?? 0);
  const related = (item: AuraType, label: string, href: string) => html`<div><span>${label}</span>
    <a href="${href}">${localizeType(item, locale).name}</a></div>`;
  const body = html`
    <div class="case-rail"><span>${labels.office}</span><span>AC / ${number}</span></div><p class="eyebrow label-rail">${labels.warning}</p>
    <section class="result card${specimen?.composed ? ' result--composed' : ''}" data-family="${family}" data-edition="${specimen?.edition ?? ''}" data-type="${type.id}" data-featured="${featured ? 'true' : 'false'}" aria-labelledby="type-name">
      <div class="result__copy"><div class="case-verdict">${chinese ? labels.verdict : specimen?.masthead ?? labels.verdict}<span>NO.${number}</span></div><div class="result__tags"><p class="badge">${p.preview ? archive.preview : fromText ? t.text : t.nickname}</p><span class="result__no">TYPE ${number} / 100</span></div>
      <h1 id="type-name">${type.name}</h1>${note ? html`<p class="specimen-line">${note}</p>` : ''}<blockquote class="roast">${type.roast}</blockquote></div>
      <div class="result__media" aria-hidden="true">
        <img class="result__art${whole ? ' result__art--whole' : ''}" src="${artUrl}" width="${featured ? artW : 360}" height="${featured ? artH : 290}" alt="">
        
      ${specimen?.edition !== 'dispatch' ? html`<span class="specimen-seal" aria-hidden="true">${specimen ? '' : html`FILED<br>`}AC-${number}</span>` : ''}</div>
      <div class="case-bottom"><span>${labels.warning}</span><span>✳ AuraCheck</span></div>
    </section>
    <section class="share card" aria-label="${t.share}" data-share-card ${p.metrics ? html`data-result-metrics="${p.adsterra ? 'adsterra' : adsOn ? 'adsense' : 'none'}"` : ''} data-card-script="${cardScriptUrl}" data-card-art="${artUrl}" data-card-edition="${specimen?.edition ?? ''}" data-card-masthead="${chinese ? labels.verdict : specimen?.masthead ?? ''}" data-card-name="${type.name}" data-card-roast="${type.roast}" data-card-type="${type.id}" data-card-family="${family}" data-card-mode="${p.preview ? 'preview' : p.mode}" data-card-error="${t.imageError}" data-card-ready="${t.imageReady}" data-card-share-error="${t.imageShareError}">
      <div><h2>${t.share}</h2><p class="hint">${t.shareNote}</p></div>
      <label class="card-format" hidden>${formats[0]} <select data-card-format><option value="default">${formats[1]}</option><option value="report">${formats[2]}</option></select></label>
      <div class="share__row">
        <button type="button" class="btn btn--primary" data-copy-url="${p.canonicalUrl}" hidden>${t.copy}</button>
        <button type="button" class="btn btn--ghost" data-make-card aria-expanded="false" aria-controls="image-card" hidden>${t.image}</button>
        <button type="button" class="btn btn--ghost" data-native-share data-share-title="${title}" data-share-url="${p.canonicalUrl}" hidden>${t.native}</button>
        <a class="btn btn--ghost" data-x-share href="${p.tweetIntentUrl}" target="_blank" rel="noopener noreferrer">${t.x}</a>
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
    ${!p.personal ? html`<a class="btn btn--primary result-try" href="${home}#shot">${detail.try}</a>` : ''}
    <a class="btn btn--ghost contact-entry" href="${contactPath(type.id, locale)}">${contactLabel(locale)}</a>
    <div class="result-context">
      <p class="eyebrow">${labels.evidence}</p><p class="hint">${p.preview ? archive.note : fromText ? t.textNote : t.nickNote}</p>
      ${!p.preview && fromText && p.evidenceLabels.length ? html`<div class="signals"><p>${t.signals}</p><ul>${p.evidenceLabels.map((x) => html`<li>${x}</li>`)}</ul></div>` : ''}
    </div>
    ${p.personal ? html`<section class="personal-reading" aria-label="${labels.evidence}">
      ${p.personal.lowInformation ? html`<p class="hint">${detail.low}</p>` : ''}
      ${p.personal.secondary ? html`<div class="secondary-aura"><p class="eyebrow">${detail.secondary}</p>
        <h2>${p.personal.secondary.type.name}</h2><p>${p.personal.secondary.reason}</p></div>` : ''}
      ${p.personal.signals.length ? html`<div class="signals"><p>${detail.signals}</p>
        <ul>${p.personal.signals.map(signal => html`<li>${signal}</li>`)}</ul></div>` : ''}
    </section>` : ''}
    ${observation && !p.personal?.lowInformation ? html`<p class="timeline-impression"><strong>${detail.impression}</strong> ${observation}</p>` : ''}
    ${fromText && close ? html`<aside class="related-auras">${related(close, detail.similar, cardPath(close.id, 'text', locale))}
      ${mix && mix.id !== close.id ? related(mix, detail.mix, contactPath(type.id, locale, mix.id)) : ''}</aside>` : ''}
    ${field ? html`<details class="field-notes"><summary>${fields.title}</summary><dl>
      <div><dt>${fields.alias}</dt><dd>${field.alias}</dd></div>
      <div><dt>${fields.habitat}</dt><dd>${field.habitat}</dd></div>
      <div><dt>${fields.reaction}</dt><dd>${field.reaction}</dd></div>
    </dl></details>` : ''}
    ${p.adsterra ? adsterraBanner(adLabel, p.adFrameOrigin) : ''}
    <section class="sw" aria-label="${t.text}">
      <article class="card sw__card"><span aria-hidden="true">✦</span><h2>${t.strength}</h2><p>${type.strength}</p></article>
      <article class="card sw__card"><span aria-hidden="true">◇</span><h2>${t.weakness}</h2><p>${type.weakness}</p></article>
    </section>
    <a class="btn btn--ghost again" href="${home}#shot">${fromText ? t.again : t.retry} <svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M4 12L12 4M5 4h7v7"/></svg></a>
    <a class="archive-back" href="${home}#archive">↳ ${archive.back}</a>
    ${adsOn ? adSlot(slot, p.ads) : ''}
    ${p.socialBar ? html`<div data-social-ad data-ad-title="${adLabel}" data-ad-origin="${p.adFrameOrigin}"></div>` : ''}
    ${p.popunder ? html`<div data-popunder="${p.popunder}" hidden></div>` : ''}
  `;
  return layout({ title, ogTitle: title, description, canonicalUrl: p.canonicalUrl, ogImage: p.ogImage,
    locale, alternates: p.alternates, headExtra: adsOn ? adsHeadScript(p.ads) : undefined,
    // 자료실 예시만 검색에 노출한다. 개인 결과(근거 칩 포함)·닉네임 뽑기 결과는 색인하지 않는다.
    indexable: Boolean(p.preview) && p.evidenceLabels.length === 0 }, body);
}
