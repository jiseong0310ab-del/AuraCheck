import { mkdirSync, writeFileSync } from 'node:fs';

const content = {
  ko: {
    title: '내 글, 무슨 맛이 나?', accent: '무슨 맛이 나?', intro: '스샷이나 글 몇 줄이면 돼. 네 말투를 읽고 100가지 카드 중 한 장을 뽑아줄게.',
    description: '프로필 소개나 게시물 스크린샷에서 내 말투의 아우라를 발견해 보세요. 가입 없는 재미용 테스트.',
    start: '글로 아우라 확인', sample: '예시 글로 해보기', clearSample: '예시 글 지우기', discard: '아직 분석하지 않은 글이 있어. 이 화면을 나갈까?', samplePosts: 'RT @example_a: 주말에 동네 책방에서 만나요.\n\nRT @example_b: 오늘 작업은 여기까지!\n\nRT @example_c: 지금 듣는 노래를 모아봤어요.', primaryHint: '공개해도 괜찮은 내 글을 넣어줘.', screenshot: '스크린샷 고르기', shotLanguage: '사진 속 글 언어', uploadPartial: '일부 사진은 읽지 못했어. 읽은 글만 아래에 채웠어.', uploadRefused: '사진은 최대 5장까지 고를 수 있어.', uploadCancel: '읽기 취소', uploadCanceled: '읽기를 취소했어. 기존 글은 그대로야.', screenshotHelp: '캡처 1–5장. 사진은 전송하지 않고 이 기기에서 글자만 읽어.',
    paste: '직접 입력하거나 읽은 글 확인', bio: '프로필 소개', posts: '게시물', bioPlaceholder: '예: 좋아하는 걸 기록합니다. 가끔 긴 글을 써요.', postPlaceholder: '게시물 사이에 빈 줄을 넣어줘.',
    submit: '내 아우라 확인하기', example: '예시 결과 보기', draw: '글 없이 닉네임으로만 뽑기', drawHelp: '계정 조회나 실제 글 분석은 아니야. 같은 닉네임이면 같은 카드가 나와.', nick: '닉네임', drawButton: '재미로 한 장 뽑기',
    private: '사진은 기기 안에서 읽고, 제출한 글만 서버로 보내 분석해. 공유 카드에 닉네임·원문은 들어가지 않아.', footer: '말투를 소재로 한 오락용 테스트입니다. 성격을 진단하지 않습니다.',
    gallery: '이런 카드가 나올 수 있어', cards: ['자기어필 장인', '리트윗 전문', '댓글 전사'], uploadError: '사진을 읽지 못했어. 텍스트를 직접 붙여넣어도 돼.', uploadBusy: '사진에서 글 읽는 중', uploadDone: '읽은 글을 아래에 채웠어. 틀린 글자를 고친 뒤 분석해줘.', emptyText: '소개나 게시물을 하나 이상 넣어줘.', emptyNickname: '닉네임을 적어줘.', submitting: '카드 만드는 중…',
  },
  en: {
    title: 'What’s your posting aura?', accent: 'posting aura?', intro: 'A screenshot or a few lines is enough. Get one of 100 cards based on the way you write.',
    description: 'Find the aura of your online writing from a bio, pasted posts or screenshots. A free, playful quiz with no account.',
    start: 'Check the way you post', sample: 'Try sample posts', clearSample: 'Clear sample posts', discard: 'You have unsubmitted writing. Leave this page anyway?', samplePosts: 'RT @example_a: See you at the bookshop this weekend.\n\nRT @example_b: Calling it a day on this project.\n\nRT @example_c: Here’s what I’ve been listening to.', primaryHint: 'Use your own writing that you are comfortable sharing.', screenshot: 'Choose screenshots', shotLanguage: 'Screenshot language', uploadPartial: 'Some images couldn’t be read. Check the text from the images that worked.', uploadRefused: 'Choose up to five images at a time.', uploadCancel: 'Cancel scan', uploadCanceled: 'Scan canceled. Your previous text is unchanged.', screenshotHelp: '1–5 screenshots. Your device reads the images locally.',
    paste: 'Paste text or review extracted writing', bio: 'Profile bio', posts: 'Posts', bioPlaceholder: 'Example: Sharing what I learn. Longer posts on weekends.', postPlaceholder: 'Leave a blank line between posts.',
    submit: 'Reveal my aura', example: 'See an example', draw: 'Draw a card from a nickname', drawHelp: 'No account or posts are checked. The same nickname draws the same card.', nick: 'Nickname', drawButton: 'Draw a card for fun',
    private: 'Images stay on this device. Submitted text is sent for analysis. Shared cards never include your nickname or original writing.', footer: 'A playful reading of writing style, not a personality assessment.',
    gallery: 'A few of the 100 cards', cards: ['Walking Press Release', 'Repost Department', 'Reply-Section Warrior'], uploadError: 'Couldn’t read the images. You can paste text instead.', uploadBusy: 'Reading your screenshots', uploadDone: 'Text added below. Check for mistakes before submitting.', emptyText: 'Add a bio or at least one post.', emptyNickname: 'Enter a nickname.', submitting: 'Making your card…',
  },
  ja: {
    title: 'その投稿、何タイプ？', accent: '何タイプ？', intro: 'スクショか数行の投稿で、書き方から100種類のカードのうち1枚が出ます。',
    description: 'プロフィールや投稿から、自分の投稿オーラをチェック。登録不要のお遊び診断。',
    start: '投稿オーラをチェック', sample: '例文を使ってみる', clearSample: '例文を消す', discard: 'まだ送信していない文章があります。このページを離れますか？', samplePosts: 'RT @example_a: 週末は近所の本屋で会いましょう。\n\nRT @example_b: 今日の作業はここまで！\n\nRT @example_c: 最近よく聴く曲をまとめました。', primaryHint: '見られても困らない、ご自身の文章を使ってください。', screenshot: 'スクリーンショットを選ぶ', shotLanguage: '画像内の言語', uploadPartial: '一部の画像を読み取れませんでした。読み取れた文章を下で確認してください。', uploadRefused: '画像は一度に5枚まで選べます。', uploadCancel: '読み取りを中止', uploadCanceled: '読み取りを中止しました。元の文章はそのままです。', screenshotHelp: '画像は1〜5枚。アップロードせず、端末内で文字を読み取ります。',
    paste: '文章を入力・読み取った内容を確認', bio: 'プロフィール', posts: '投稿', bioPlaceholder: '例：好きなものを記録しています。たまに長文も。', postPlaceholder: '投稿の間には空行を入れてください。',
    submit: '自分のオーラを見る', example: '結果の例を見る', draw: 'ニックネームだけでカードを引く', drawHelp: 'アカウントや投稿は読み取りません。同じ名前なら同じカードが出ます。', nick: 'ニックネーム', drawButton: 'お遊びで引いてみる',
    private: '画像は端末内で処理し、送信した文章だけを分析します。共有カードには名前や元の文章は含まれません。', footer: '投稿の書き方を楽しむコンテンツです。性格を診断するものではありません。',
    gallery: 'カードの一例', cards: ['歩くプレスリリース', 'リポスト部門', 'リプ欄の前線兵'], uploadError: '画像を読み取れませんでした。文章を貼り付けることもできます。', uploadBusy: '画像から文字を読み取り中', uploadDone: '下に文章を入力しました。誤字を直してから診断できます。', emptyText: '自己紹介か投稿を入力してください。', emptyNickname: 'ニックネームを入力してください。', submitting: 'カードを作成中…',
  },
};
const path = (l) => l === 'ko' ? '/' : `/${l}/`;
const arrows = {
  launch: '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M4 12L12 4M5 4h7v7"/></svg>',
  upload: '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M8 11V3M4.5 6.5 8 3l3.5 3.5M3 12v1h10v-1"/></svg>',
};
const langLabel = {ko:'한국어',en:'EN',ja:'日本語'};
const ocrLanguages = {ko:'한국어 + English',en:'English',ja:'日本語 + English'};
const e = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
function publicOrigin(input) {
  if (!input) return '';
  const url = new URL(input);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash)
    throw new Error('AURACHECK_SITE_URL must be a bare HTTPS origin');
  if (url.hostname === 'auracheck.pages.dev') throw new Error('This hostname serves another project. Set the actual AuraCheck deployment.');
  return url.origin;
}
const origin = publicOrigin(process.env.AURACHECK_SITE_URL);
for (const [l, t] of Object.entries(content)) {
  const heading = e(t.title).replace(e(t.accent), `<em>${e(t.accent)}</em>`);
  const lh = l === 'ko' ? '' : `&amp;lang=${l}`;
  const nav = Object.keys(content).map(k=>`<a href="${path(k)}" lang="${k}" aria-current="${k===l?'page':'false'}">${langLabel[k]}</a>`).join('');
  const absolute = origin ? `<link rel="canonical" href="${e(origin + path(l))}">
${Object.keys(content).map(k=>`<link rel="alternate" hreflang="${k}" href="${e(origin + path(k))}">`).join('')}
<link rel="alternate" hreflang="x-default" href="${e(origin+'/')}">
<meta property="og:url" content="${e(origin+path(l))}">
<meta property="og:image" content="${e(origin+'/og/default.png')}"><meta name="twitter:card" content="summary_large_image">` : '';
  const dir = l === 'ko' ? 'public' : `public/${l}`;
  mkdirSync(dir,{recursive:true});
  writeFileSync(`${dir}/index.html`, `<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>AuraCheck · ${e(t.title)}</title><meta name="description" content="${e(t.description)}">
<meta name="theme-color" content="#f6f4ed"><meta property="og:title" content="AuraCheck · ${e(t.title)}">
<meta property="og:description" content="${e(t.description)}"><meta property="og:site_name" content="AuraCheck"><meta property="og:type" content="website">
${absolute}
<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="stylesheet" href="/assets/aura.css"></head><body>
<header class="site-header shell"><a class="logo" href="${path(l)}" aria-label="AuraCheck"><img class="mark" src="/favicon.svg" width="32" height="32" alt="">Aura<span>Check</span></a><nav class="languages" aria-label="Language">${nav}</nav></header>
<main class="container home-shell" id="main">
<section class="hero" aria-labelledby="hero-title"><div class="hero-copy">
<p class="eyebrow"><i class="signal-dot" aria-hidden="true"></i> THE POSTING STYLE LAB</p>
<h1 id="hero-title">${heading}</h1><p class="lede">${e(t.intro)}</p>
</div><div class="hero-art" aria-hidden="true">
<img src="/assets/aura-orbit.svg" width="420" height="380" alt=""><span class="art-label">100 AURAS</span>
</div></section>
<div class="home-grid">
<section class="card input-card" aria-labelledby="entry-title">
<div class="entry-label"><p class="eyebrow step"><span class="serial">01</span> / ${l==='ko'?'글로 확인':l==='en'?'BY POST':'投稿でチェック'}</p><svg class="entry-motif" width="25" height="25" viewBox="0 0 26 26" fill="none" aria-hidden="true"><path d="M13 1l2.8 8.2L24 6l-5.7 7L24 20l-8.2-3.2L13 25l-2.8-8.2L2 20l5.7-7L2 6l8.2 3.2L13 1Z" fill="#e9ff65" stroke="currentColor" stroke-width="1.4"/></svg></div>
<h2 id="entry-title">${e(t.start)}</h2><p class="hint">${e(t.primaryHint)}</p>
<form action="/analyze" method="post" data-form="text">
<input type="hidden" name="mode" value="text"><input type="hidden" name="lang" value="${l}">
<div id="shot" class="shot" data-shot hidden><input type="file" accept="image/*" multiple data-file hidden>
<button type="button" class="btn btn--ghost" data-pick>${arrows.upload} ${e(t.screenshot)}</button>
<label class="shot-language">${e(t.shotLanguage)}<select data-ocr-language>${Object.entries(ocrLanguages).map(([code,label])=>`<option value="${code}"${code === l ? ' selected' : ''}>${e(label)}</option>`).join('')}</select></label>
<p class="hint">${e(t.screenshotHelp)}</p><p class="hint" data-status role="status" aria-atomic="true" hidden></p>
<button type="button" class="sample-fill" data-cancel-scan hidden>${e(t.uploadCancel)}</button></div>
<details class="manual" data-manual open><summary>${e(t.paste)}</summary>
<div class="field-stack"><label for="bio">${e(t.bio)}</label><textarea id="bio" name="bio" maxlength="1000" rows="2" placeholder="${e(t.bioPlaceholder)}"></textarea>
<label for="tweets">${e(t.posts)}</label><textarea id="tweets" name="tweets" maxlength="8000" rows="4" placeholder="${e(t.postPlaceholder)}"></textarea></div>
</details>
<button type="button" class="sample-fill" data-fill-sample hidden>${e(t.sample)}</button>
<p class="form-error" role="alert" hidden data-error></p>
<button class="btn btn--primary block" type="submit">${e(t.submit)} ${arrows.launch}</button>
<p class="hint privacy">${e(t.private)}</p>
</form></section>
<aside class="side-stack"><section class="card sampler"><p class="eyebrow step">CARD INDEX / 100</p><h2>${e(t.gallery)}</h2>
<ul>${t.cards.map((v,i)=>`<li data-swatch="${i}"><a href="/result/card?t=${[4,21,23][i]}${lh}"><span>${String([4,21,23][i]).padStart(2,'0')}</span>${e(v)}${arrows.launch}</a></li>`).join('')}</ul>
</section><details class="card draw-card"><summary><span class="eyebrow step">02 / DRAW</span><strong>${e(t.draw)}</strong></summary>
<p class="hint">${e(t.drawHelp)}</p>
<form action="/analyze" method="post" data-form="draw"><input type="hidden" name="mode" value="draw"><input type="hidden" name="lang" value="${l}">
<label for="nickname">${e(t.nick)}</label><input type="text" id="nickname" name="nickname" maxlength="64" autocomplete="off" required>
<p class="form-error" role="alert" hidden data-error></p><button class="btn btn--ghost block" type="submit">${e(t.drawButton)}</button></form>
</details></aside></div>
</main>
<footer class="site-footer shell"><span>© AuraCheck</span><span>${e(t.footer)}</span></footer>
<script type="application/json" id="aura-ui">${JSON.stringify(Object.fromEntries(['sample','clearSample','samplePosts','discard','uploadError','uploadBusy','uploadDone','uploadPartial','uploadRefused','uploadCanceled','emptyText','emptyNickname','submitting'].map(k=>[k,t[k]]))).replace(/</g,'\\u003c')}</script>
<script src="/assets/aura.js" defer></script></body></html>
`);
}
