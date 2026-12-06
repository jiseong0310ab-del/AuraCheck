export type Locale = 'ko' | 'en' | 'ja';
export const LOCALES = ['ko', 'en', 'ja'] as const;
export function asLocale(value: unknown): Locale { return value === 'en' || value === 'ja' ? value : 'ko'; }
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
    shareCue: '글에선 어떤 아우라가 나와?',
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
    shareCue: 'What’s your posting aura?',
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
    shareCue: 'あなたの投稿オーラは？',
  },
} satisfies Record<Locale, Record<string, string>>;
