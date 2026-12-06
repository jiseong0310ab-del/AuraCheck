export const LOCALES = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW'] as const;
export type Locale = typeof LOCALES[number];
export const languageLabels: Record<Locale, string> = { ko: '한국어', en: 'EN', ja: '日本語', 'zh-CN': '简中', 'zh-TW': '繁中' };
export const adLabels: Record<Locale, string> = { ko: '광고', en: 'Advertisement', ja: '広告', 'zh-CN': '广告', 'zh-TW': '廣告' };
export const ogLocales: Record<Locale, string> = { ko: 'ko_KR', en: 'en_US', ja: 'ja_JP', 'zh-CN': 'zh_CN', 'zh-TW': 'zh_TW' };
export function asLocale(value: unknown): Locale {
  if (typeof value !== 'string') return 'ko';
  const lower = value.toLowerCase();
  return LOCALES.find(locale => locale.toLowerCase() === lower) ?? 'ko';
}
export function homePath(locale: Locale) { return locale === 'ko' ? '/' : '/' + locale + '/'; }
export const resultCopy = {
  ko: {
    image: '결과 이미지 저장 · 공유', download: 'PNG 저장', shareImage: '이미지 공유', imageShareError: '이미지 공유를 열지 못했어. PNG를 저장해서 보낼 수 있어.', imageAlt: '공유용 아우라 결과 카드', imageError: '카드를 만들지 못했어. 링크를 복사해 공유할 수 있어.', imageReady: '공유 카드가 준비됐어.',
    text: '글에서 읽은 아우라', nickname: '닉네임으로 뽑은 아우라', eyebrow: 'AURACHECK / TIMELINE FILE',
    textNote: '입력한 글의 표현과 형식을 본 결과야. 사람의 성격이나 의도를 판정하는 도구는 아니야.',
    nickNote: '계정이나 게시물을 읽지 않았어. 같은 닉네임에 같은 카드가 나오는 재미용 뽑기야.',
    signals: '이 결과에 영향을 준 특징', strength: '쉴드 칠 만한 부분', weakness: '팔로워가 뮤트할 이유',
    share: '이 판정서를 타임라인에 뿌리기', shareNote: '공유에는 유형만 들어가. 닉네임·원문·감지 특징은 보내지 않아.',
    copy: '링크 복사', native: '기기로 공유', x: 'X에 공유', again: '나도 감정받기', retry: '글로 재심 청구',
    safety: '재미로 보는 말투 카드예요. 실제 성격이나 심리 상태를 진단하지 않아요.',
  },
  en: {
    image: 'Save or share result image', download: 'Save PNG', shareImage: 'Share image', imageShareError: 'Could not open image sharing. Save the PNG to share it instead.', imageAlt: 'Aura result card for sharing', imageError: 'Could not create the image. You can still copy the link.', imageReady: 'Your image card is ready.',
    text: 'Your posting aura', nickname: 'Your nickname draw', eyebrow: 'AURACHECK / TIMELINE FILE',
    textNote: 'Based on patterns in the writing you entered. It is not a judgment of anyone’s personality or intentions.',
    nickNote: 'No profile or posts were read. The same nickname always draws the same card, just for fun.',
    signals: 'Patterns that tipped the result', strength: 'In your defence', weakness: 'Why someone might mute you',
    share: 'Release the paperwork', shareNote: 'The shared card contains the type only, not the nickname, original writing or detected patterns.',
    copy: 'Copy link', native: 'Share', x: 'Post on X', again: 'Open my own case', retry: 'Appeal with actual posts',
    safety: 'A playful reading of writing style, not a personality or mental-health assessment.',
  },
  ja: {
    image: '結果画像を保存・シェア', download: 'PNGを保存', shareImage: '画像をシェア', imageShareError: '画像の共有を開けませんでした。PNGを保存して共有できます。', imageAlt: 'シェア用のオーラ結果カード', imageError: '画像を作れませんでした。リンクはコピーできます。', imageReady: '画像カードができました。',
    text: '投稿から見えたオーラ', nickname: 'ニックネームで引いたオーラ', eyebrow: 'AURACHECK / TIMELINE FILE',
    textNote: '入力した文章の表現や書き方をもとにした結果です。本人の性格や意図を判定するものではありません。',
    nickNote: 'プロフィールや投稿は見ていません。同じ名前なら同じカードが出る、お遊びのくじです。',
    signals: '結果に影響した書き方', strength: '擁護できる点', weakness: 'ミュートされる理由かも',
    share: '鑑定書をタイムラインに放流', shareNote: '共有するのはタイプだけ。名前、入力した文章、検出した特徴は含まれません。',
    copy: 'リンクをコピー', native: '共有する', x: 'Xでシェア', again: '自分も鑑定を受ける', retry: '投稿で再判定する',
    safety: '書き方を楽しむカードです。性格や心理状態を診断するものではありません。',
  },
  'zh-CN': {
    image: '保存或分享图片', download: '下载 PNG', shareImage: '分享图片', imageShareError: '没能打开分享面板，可以先保存 PNG。', imageAlt: '发帖风格结果卡', imageError: '没生成图片，还能复制链接。', imageReady: '分享卡做好了。',
    text: '从发帖里读到的气质', nickname: '昵称抽签结果', eyebrow: '线上观察档案',
    textNote: '档案依据你提交的写法，只看帖子的表达和形式。', nickNote: '这是昵称抽签。同一个昵称会抽到同一张卡。',
    signals: '这次抓到了什么', strength: '关注你划算在哪', weakness: '别人可能为什么屏蔽你',
    share: '把鉴定书发到动态里', shareNote: '分享链接只带类型，不带昵称、原帖或识别线索。',
    copy: '复制链接', native: '分享到其他应用', x: '发到 X', again: '我也测一下', retry: '用帖子重新鉴定',
    safety: '只图一乐的发帖风格档案，不做性格或心理评估。',
  },
  'zh-TW': {
    image: '儲存或分享圖片', download: '下載 PNG', shareImage: '分享圖片', imageShareError: '分享選單沒打開，可以先存 PNG 再傳。', imageAlt: '發文風格分享卡', imageError: '圖片產生失敗，還是可以複製連結。', imageReady: '分享卡做好了。',
    text: '從發文看到的氣場', nickname: '暱稱抽籤結果', eyebrow: '版面觀察筆記',
    textNote: '這份檔案只看你貼來的文字和發文習慣。', nickNote: '這是暱稱抽籤。同一個暱稱會抽到同一張卡。',
    signals: '哪些發文習慣被抓到了', strength: '互追的好處', weakness: '別人可能想靜音的時候',
    share: '把鑑定書丟上時間軸', shareNote: '分享出去的只有類型，暱稱、原文、分析線索都留在這裡。',
    copy: '複製連結', native: '分享到其他 App', x: '發到 X', again: '換我測', retry: '改用貼文重測',
    safety: '純娛樂的發文觀察，與性格或心理健康評估無關。',
  },
} satisfies Record<Locale, Record<string, string>>;
