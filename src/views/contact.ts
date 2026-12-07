import { html } from 'hono/html';
import { AURA_TYPES, getTypeById } from '../data/types';
import { localizeType } from '../data/type-locales';
import { typeProfile } from '../data/type-profiles';
import { homePath, LOCALES, resultCopy, type Locale } from '../lib/locale';
import { cardPath } from '../lib/result-url';
import { cardScriptUrl, typeThumbUrls } from '../ui-assets';
import { layout } from './layout';

const copy = {
  'zh-CN': ['互关同场实验', '找个互关比比', '我的类型', '对方的类型', '也可以粘贴对方的结果链接', '看同场档案', '虚构的冲浪现场。', '选一个类型，或粘贴有效的 AuraCheck 结果链接。'],
  'zh-TW': ['互追帳號觀察實驗', '跟互追好友比一比', '我的類型', '朋友的類型', '也可以貼上朋友的結果連結', '打開合拍檔案', '時間軸上的虛構小劇場。', '選一個類型，或貼上有效的 AuraCheck 結果連結。'],
  ko: ['인터넷 인간 접촉 실험', '트친이랑 비교하기', '내 유형', '트친 유형', '또는 트친의 결과 링크 붙여넣기', '접촉 기록 보기', '가상의 타임라인 풍자입니다.', '유형을 선택하거나 올바른 AuraCheck 결과 링크를 붙여넣어 주세요.'],
  en: ['Mutuals Contact Experiment', 'Compare with a mutual', 'Your type', 'Their type', 'Or paste their result link', 'Open the case file', 'A fictional timeline scenario.', 'Choose a type or paste a valid AuraCheck result link.'],
  ja: ['インターネット人間接触実験', '相互さんと比べる', '自分のタイプ', '相互さんのタイプ', 'または相互さんの結果リンク', '接触記録を見る', '架空のタイムラインを描いたネタです。', 'タイプを選ぶか、AuraCheckの結果リンクを貼ってください。'],
} as const;

const axes = [
  ['brag', 'attention', 'commerce', 'thread', 'rt', 'info', 'success'],
  ['reply', 'comm', 'combat', 'empathy', 'reaction', 'lecture'],
  ['noReply', 'antiComm', 'watcher', 'secretive', 'privacy'],
  ['selfObj', 'negEmo', 'fragile', 'drafts', 'philo', 'lost'],
] as const;

const scenes: Record<string, Record<Locale, string>> = {
  '00': { 'zh-CN': '两位都在发快讯，一条动态刷成了滚动播报。', 'zh-TW': '兩個人都在搶快訊，整條時間軸變成跑馬燈。', ko: '두 사람 다 속보를 내서 타임라인이 전광판이 됐다.', en: 'Two breaking-news desks, one very busy timeline.', ja: '二人とも速報を出して、タイムラインが電光掲示板に。' },
  '01': { 'zh-CN': '一个开播，一个把整场弹幕包了。', 'zh-TW': '一個開台，另一個包辦整排聊天室。', ko: '한 명이 방송을 켜고 한 명이 실시간 댓글을 맡았다.', en: 'One goes live. The other runs the entire comments section.', ja: '片方が配信を始め、もう片方がコメント欄を回す。' },
  '02': { 'zh-CN': '直播间有观众，弹幕一条没有。', 'zh-TW': '有觀眾進台，聊天室還是安靜到聽得到風扇。', ko: '방송 중. 시청자는 있지만 채팅창은 조용하다.', en: 'Live now. Someone is watching. The chat stays quiet.', ja: '配信中。視聴者はいるのにチャット欄は静か。' },
  '03': { 'zh-CN': '发帖的人睡了，解读的人熬到天亮。', 'zh-TW': '一個發完去睡，另一個把那句話想到了天亮。', ko: '한 명은 올리고, 한 명은 그 의미를 새벽까지 곱씹는다.', en: 'One posts. The other thinks about it until sunrise.', ja: '片方が投稿し、もう片方は朝までその意味を考える。' },
  '11': { 'zh-CN': '评论叠评论，提示音像在催更。', 'zh-TW': '留言接留言，手機震到以為鬧鐘響了。', ko: '답글이 답글을 불러 알림이 멈추지 않는다.', en: 'Replies beget replies. The notifications never stop.', ja: '返信が返信を呼び、通知が止まらない。' },
  '12': { 'zh-CN': '回复发出去了。对方看没看，继续蹲。', 'zh-TW': '留言送出了。對方到底有沒有看到，持續列管。', ko: '답글은 도착했다. 상대방이 봤는지는 아직 미제 사건.', en: 'A reply was sent. Whether anyone saw it remains an open case.', ja: '返信は届いた。読まれたかどうかは未解決事件。' },
  '13': { 'zh-CN': '随手回一句，半夜开了个辩论楼。', 'zh-TW': '隨手回一句，半夜多開一門通識課。', ko: '가벼운 답글 하나가 새벽 토론회 안건이 됐다.', en: 'One offhand reply becomes a midnight seminar.', ja: '何気ない返信が深夜の討論会の議題に。' },
  '22': { 'zh-CN': '俩人都在看，俩人都以为只有自己在看。', 'zh-TW': '兩個都在潛水，也都不知道對方在水裡。', ko: '둘 다 보고 있다. 보고 있다는 사실만 아무도 모른다.', en: 'Both are watching. Neither knows the other is there.', ja: '二人とも見ている。相手も見ていることだけ知らない。' },
  '23': { 'zh-CN': '一个打字又删，另一个安静等更新。', 'zh-TW': '一個打完又刪，另一個默默刷新版面。', ko: '한 명은 초안을 쓰고 한 명은 조용히 기다린다.', en: 'One drafts. The other waits in silence.', ja: '片方は下書き、もう片方はひっそり待機。' },
  '33': { 'zh-CN': '凌晨三点还在会诊，结论明天再说。', 'zh-TW': '凌晨三點共同研究，結論先擱置，明天再開會。', ko: '새벽 3시 공동 연구소. 둘 다 결론은 내일로 미뤘다.', en: 'The 3 a.m. research lab adjourns without a conclusion.', ja: '午前3時の共同研究室。結論は二人とも明日に持ち越し。' },
};

function axis(id: number) {
  const core: readonly string[] = typeProfile(id).core;
  const scores = axes.map(keys => keys.filter(key => core.includes(key)).length);
  const peak = Math.max(...scores);
  return peak ? scores.indexOf(peak) : 2;
}

export function contactPath(a: number, locale: Locale, b?: number) {
  const query = new URLSearchParams({ a: String(b === undefined ? a : Math.min(a, b)) });
  if (b !== undefined) query.set('b', String(Math.max(a, b)));
  if (locale !== 'ko') query.set('lang', locale);
  return '/contact?' + query.toString();
}

export function contactLabel(locale: Locale) {
  return copy[locale][1];
}

export function contactPage(origin: string, locale: Locale, a?: number, b?: number) {
  const [title, compare, firstLabel, secondLabel, paste, submit, notice, invalid] = copy[locale];
  const t = resultCopy[locale];
  const options = AURA_TYPES.map(type => localizeType(type, locale));
  const select = (name: string, selected?: number) => html`<select name="${name}" required>
    <option value="">—</option>${options.map(type => html`<option value="${type.id}" ${type.id === selected ? 'selected' : ''}>${type.name}</option>`)}
  </select>`;
  const canonical = new URL(a ? contactPath(a, locale, b) : '/contact' + (locale === 'ko' ? '' : '?lang=' + locale), origin).href;
  const pair = a && b ? [localizeType(getTypeById(a)!, locale), localizeType(getTypeById(b)!, locale)] as const : undefined;
  const scenario = a && b ? scenes[[axis(a), axis(b)].sort().join('')]![locale] : notice;
  const xUrl = 'https://twitter.com/intent/tweet?' + new URLSearchParams({ text: title + ' · ' + scenario, url: canonical });
  const body = html`<h1>${title}</h1>
    ${pair ? html`<section class="card contact-panel"><div class="contact-pair">${pair.map(type => html`
      <a href="${cardPath(type.id, 'text', locale)}"><img src="${typeThumbUrls[type.id]!.medium}" width="240" height="192" alt=""><strong>${type.name}</strong></a>`)}</div>
      <p>${scenario}</p><p class="hint">${notice}</p>
    </section>
    <section class="share card" data-share-card data-card-script="${cardScriptUrl}" data-card-art="${typeThumbUrls[pair[0].id]!.medium}" data-card-art-two="${typeThumbUrls[pair[1].id]!.medium}" data-card-name="${pair[0].name}" data-card-name-two="${pair[1].name}" data-card-masthead="${title}" data-card-roast="${scenario}" data-card-error="${t.imageError}" data-card-ready="${t.imageReady}" data-card-share-error="${t.imageShareError}">
      <h2>${t.share}</h2><div class="share__row">
        <button type="button" class="btn btn--primary" data-copy-url="${canonical}" hidden>${t.copy}</button>
        <button type="button" class="btn btn--ghost" data-make-card aria-expanded="false" aria-controls="image-card" hidden>${t.image}</button>
        <a class="btn btn--ghost" href="${xUrl}" target="_blank" rel="noopener noreferrer">${t.x}</a>
      </div><div class="share-card-preview" id="image-card" hidden>
        <img data-card-preview width="1080" height="1350" alt="${t.imageAlt}">
        <div class="share-image-actions"><a data-card-download class="btn btn--primary" download="auracheck-contact-${a}-${b}.png">${t.download}</a>
        <button type="button" data-card-share class="btn btn--ghost" hidden>${t.shareImage}</button></div>
      </div><p class="hint" role="status" data-share-feedback hidden></p>
    </section>` : ''}
    <form class="card contact-panel" action="/contact" method="get" data-contact-form data-contact-invalid="${invalid}">
      <h2>${compare}</h2><label>${firstLabel}${select('a', a)}</label>
      <label>${secondLabel}${select('b', b)}</label>
      <label data-contact-paste hidden>${paste}<input type="url" maxlength="2048" data-contact-link></label>
      ${locale === 'ko' ? '' : html`<input type="hidden" name="lang" value="${locale}">`}
      <button class="btn btn--primary" type="submit">${submit}</button>
    </form><a class="btn btn--ghost" href="${homePath(locale)}">${t.again}</a>`;
  const alternate = (lang: Locale) => new URL(a ? contactPath(a, lang, b) : '/contact?lang=' + lang, origin).href;
  return layout({ title, ogTitle: title, description: scenario, canonicalUrl: canonical, ogImage: origin + '/og/bureau.png',
    locale, alternates: Object.fromEntries(LOCALES.map(lang => [lang, alternate(lang)])) as Record<Locale, string> }, body);
}
