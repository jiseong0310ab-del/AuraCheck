/**
 * 스크린샷 OCR 결과 정리기 (순수 함수, 브라우저/테스트 공용)
 *
 * OCR 은 화면에 보이는 걸 전부 글자로 읽는다. 상태바(9:41 5G 100%), 팔로워 수, 탭 메뉴,
 * 좋아요/RT 숫자 같은 화면 장식까지 들어오는데, 이걸 그대로 분석하면 엉뚱한 신호가 잡힌다.
 * (예: '100%' → 단정적 말투, '1.2만 팔로워' → 자기자랑)
 *
 * 그래서 여기서
 *   1) 화면 장식 줄을 버리고
 *   2) 프로필 화면이면 '@아이디' 줄 다음부터 '가입일/팔로워' 줄 전까지를 바이오로 떼어내고
 *   3) 작성자 머리줄과 게시물 본문을 묶고, 확인된 프로필의 원글만 분석에 남긴다.
 *   4) 명확하지 않은 작성자나 본문 경계는 자동 제출을 보류한다.
 */

/** 프로필 통계·가입일 줄. OCR 이 '가입일'을 깨뜨려도 '2019년 3월' 같은 날짜로 잡는다. */
const META_RE = /(?:^(?:가입일|Joined)\b|가입일|^\d{4}\s*年\s*\d{1,2}\s*月(?:加入|註冊|注册)$|^(?:加入于|加入於)\s*\d{4}|^\d{4}\s*年\s*\d{1,2}\s*月(?:からXを利用しています)?$|\d{4}\s?년\s?\d{1,2}\s?월$|^[\d.,]+[KMB만천万千]?\s*(?:팔로우\s?중|팔로잉|팔로워|Following|Followers|フォロー中|フォロワー|正在关注|关注中|正在關注|追蹤中|粉丝|粉絲|跟隨者|跟随者)(?=\s|$))/i;
/** 탭 메뉴 단어: 한 줄에 2개 이상이면 탭 줄 */
const TAB_WORDS = ['게시물', '답글', '하이라이트', '미디어', '마음에 들어요', '아티클', 'Posts', 'Replies', 'Highlights', 'Media', 'Likes', 'Articles', 'ポスト', '返信', 'ハイライト', 'メディア', 'いいね', '記事'];
const CJK_TABS = /^(?:帖子|貼文|推文|贴文|發佈)(?:回覆|回复)(?:精選|精选|亮点)?(?:媒体|媒體)(?:喜歡|喜欢|文章)*$/u;
/** 버튼/라벨만 있는 줄 */
const BUTTON_RE = /^(프로필 수정|Edit profile|팔로우|Follow|팔로우하기|구독|Subscribe|더 보기|Show more|번역하기|게시물 번역하기|Translate post|게시하기|메시지|Message|プロフィールを編集|フォロー|フォローする|さらに表示|もっと見る|ポストを翻訳|ポストする|メッセージ|编辑个人资料|編輯個人資料|关注|關注|追蹤|查看更多|顯示更多|翻译帖子|翻譯貼文|发送私信|傳送訊息)$/i;
const PINNED_RE = /^(?:고정됨|고정된 게시물|Pinned|固定済み|固定されたポスト|已置顶|已置頂|置顶帖子|置頂貼文)$/i;
const REPOST_RE = /(?:님이\s?재게시(?:했습니다|함)?|再投稿しました|さんがリポストしました|がリポスト|reposted|已转发|已轉發|已轉貼|转发了|轉發了|轉貼了)$/i;
const REPLY_RE = /^(?:@?([A-Za-z0-9_]{1,15})\s*님에게 보내는 답글|Replying to\s*@?([A-Za-z0-9_]{1,15})|返信先[：:]?\s*@?([A-Za-z0-9_]{1,15})(?:さん)?|(?:正在回复|回覆給|回复给|正在回覆)\s*@?([A-Za-z0-9_]{1,15}))/i;
/** 상태바: 줄이 시각(9:41)으로 시작 */
const STATUS_BAR_RE = /^\d{1,2}:\d{2}(\s|$)/;
/** 트윗 머리줄: '@아이디' 뒤에 구분점(·, -, •)과 시간이 붙는다 */
// OCR 이 '_'를 공백으로, 시간 앞에 '06*' 같은 찌꺼기를 넣는 경우가 있어 사이에 몇 글자 허용
// CJK OCR sometimes reads the separator as a full-width comma. Accept
// that only when the rest of the line looks like a timestamp.
const OCR_TIME = String.raw`(?:\d{1,3}\s*(?:[hdms]|小时|小時|时间|時間|시간|分|秒|天|日|周|週)|\d{4}[-/.]\d{1,2}[-/.]\d{1,2})`;
const OCR_SEPARATOR = String.raw`[^\p{L}\p{N}\s@]{1,4}`;
const OCR_SEPARATOR_HEADER_RE = new RegExp(String.raw`@([A-Za-z0-9_]{1,15})\s*` + OCR_SEPARATOR + String.raw`\s*` + OCR_TIME + String.raw`\s*$`, 'iu');
const TWEET_HEADER_RE = /@([A-Za-z0-9_]{1,15})[A-Za-z0-9_ *.'"\x60]{0,6}\s*[·ㆍ•\-–]\s*\S/;
// An OCR-damaged author and timestamp must break the previous post too.
const DAMAGED_HEADER_RE = new RegExp(
  String.raw`(?:[@(][A-Za-z0-9_]{2,15}(?: [A-Za-z0-9_]{1,8})?|^[\p{L}\p{M}][\p{L}\p{M}\p{N} _-]{1,58} [A-Za-z0-9_]{2,15})\s*` +
  OCR_SEPARATOR + String.raw`\s*` + OCR_TIME + String.raw`\s*$`, 'iu'
);
const HANDLE_LINE_RE = /^(?:[GQO0]\s*)?@([A-Za-z0-9_]{1,15})$/;

const countMatches = (s, re) => (s.match(re) || []).length;
const letterCount = (s) => countMatches(s, /\p{L}/gu);
const METRIC_LABEL_RE = /^(?:(?:조회수?|좋아요|마음에 들어요|재게시|리포스트|답글|북마크|views?|likes?|reposts?|retweets?|replies|bookmarks?|件の(?:表示|いいね|リポスト|返信)|浏览(?:量|次数)?|瀏覽(?:次數)?|查看(?:量|次數)?|次查看|次浏览|次瀏覽|次檢視|点赞|按讚|赞|讚|转发|轉發|轉貼|回复|回覆|收藏)\s*[:：]?\s*[\d.,]+[KMB만천万千]?|[\d.,]+[KMB만천万千]?\s*(?:조회수?|좋아요|재게시|리포스트|답글|북마크|views?|likes?|reposts?|retweets?|replies|bookmarks?|件の(?:表示|いいね|リポスト|返信)|浏览(?:量|次数)?|瀏覽(?:次數)?|查看(?:量|次數)?|次查看|次浏览|次瀏覽|次檢視|点赞|按讚|赞|讚|转发|轉發|轉貼|回复|回覆|收藏))(?:\s|$)/i;
const DATE_RE = /^(?:\d{4}[./-]\s*\d{1,2}[./-]\s*\d{1,2}\.?|\d{4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日|(?:오전|오후)\s*\d{1,2}:\d{2}(?:\s*[·•].*)?|\d{1,2}:\d{2}\s*(?:AM|PM)(?:\s*[·•].*)?)$/i;
const METRIC_RE = /^(?=[\s\S]*\d)(?:[\d.,%]+(?:[KMB만천万千])?|[A-Za-z]{1,2})(?:\s+(?:[\d.,%]+(?:[KMB만천万千])?|[A-Za-z]{1,2}))*$/i;
const JAPANESE_CHAR = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;

function cleanJapaneseSpacing(line) {
  // Tesseract often inserts spaces between Japanese glyphs, but English words and handles must stay intact.
  return line
    .replace(/([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]) +(?=[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー。、！？])/gu, '$1')
    .replace(/ +(?=[。、！？])/gu, '');
}

/** 줄 앞에 붙은 아이콘 찌꺼기(※, ®, 📌 등) 제거 */
function stripLeadingNoise(line) {
  return line.replace(/^[^\p{L}\p{N}@#"'“‘「『《〈(]+/u, '').trim();
}

/**
 * 줄 하나를 분류한다.
 * @returns {{kind: 'drop'|'meta'|'tabs'|'repost'|'reply'|'header'|'uncertainHeader'|'handle'|'text', value?: string}}
 */
export function classifyLine(rawLine) {
  const line = cleanJapaneseSpacing(stripLeadingNoise(rawLine.replace(/[ㆍ・∙⋅‧]/g, '·').replace(/＠/g, '@').replace(/\s+/g, ' ').trim()));
  if (!line) return { kind: 'drop' };
  if (STATUS_BAR_RE.test(line) || DATE_RE.test(line) || METRIC_LABEL_RE.test(line)) return { kind: 'drop' };

  const handleOnly = line.match(HANDLE_LINE_RE);
  if (handleOnly) return { kind: 'handle', value: handleOnly[1] };

  if (REPOST_RE.test(line)) return { kind: 'repost' };
  const reply = line.match(REPLY_RE);
  if (reply) return { kind: 'reply', value: reply[1] || reply[2] || reply[3] || reply[4] };
  const chromeLine = line.replace(/팔\s*로\s*잉/g, '팔로잉').replace(/팔\s*로\s*워/g, '팔로워');
  if (META_RE.test(chromeLine)) return { kind: 'meta' };
  const tokens = line.split(' ');
  if (tokens.length >= 2 && tokens.every((w) => TAB_WORDS.includes(w) || /^[|/·]+$/.test(w)) && TAB_WORDS.includes(tokens[0])) return { kind: 'tabs' };
  if (CJK_TABS.test(line)) return { kind: 'tabs' };
  if (/^ポスト返信(?:ハイライト)?メディア(?:記事|いいね)*$/.test(line)) return { kind: 'tabs' };
  if (BUTTON_RE.test(line) || PINNED_RE.test(line)) return { kind: 'drop' };

  const header = line.match(TWEET_HEADER_RE) ?? line.match(OCR_SEPARATOR_HEADER_RE);
  if (header) return { kind: 'header', value: header[1], line };
  if (DAMAGED_HEADER_RE.test(line)) return { kind: 'uncertainHeader' };

  // 좋아요/RT/조회수 줄: 숫자는 있는데 한글이 거의 없다 ('12 3 Q 45 ul 1.2천')
  if (METRIC_RE.test(line)) return { kind: 'drop' };
  // 아이콘 찌꺼기만 남은 줄 ('@', 'oO', '(=)')
  if (letterCount(line) < 2 && !JAPANESE_CHAR.test(line)) return { kind: 'drop' };

  return { kind: 'text', value: line };
}

/**
 * 화면 폭 때문에 줄바꿈된 문장을 다시 잇는다.
 * - 거의 꽉 찬 줄 다음 줄 = 자동 줄바꿈 → 이어 붙임 (한글끼리면 공백 없이: '참고\n로' → '참고로')
 * - 짧은 줄 다음 줄 = 사용자가 직접 넣은 줄바꿈 → 그대로 둠
 */
export function joinWrappedLines(lines, maxLen) {
  const out = [];
  for (const line of lines) {
    const prev = out[out.length - 1];
    if (prev !== undefined && prev.length >= maxLen * 0.8 && !/[.!?。！？…]$/.test(prev)) {
      const glue = (/^[가-힣]/.test(line) && /[가-힣]$/.test(prev)) ||
        (JAPANESE_CHAR.test(prev.slice(-1)) && JAPANESE_CHAR.test(line[0] || '')) ? '' : ' ';
      out[out.length - 1] = prev + glue + line;
    } else {
      out.push(line);
    }
  }
  return out.join('\n');
}

/**
 * 스크린샷 한 장의 OCR 텍스트 → { handle, bio, tweets[] }
 */
export function parseOcrPage(text) {
  const classified = text.split(/\r?\n/).map(classifyLine);
  const contentLens = classified.filter((c) => c.kind === 'text').map((c) => c.value.length);
  const maxLen = contentLens.length ? Math.max(...contentLens) : 0;

  let profileHandle = null;
  const bioLines = [];
  const records = [];
  let current = null;
  let pendingReply = '';
  let pendingRepost = false;
  let section = 'start';

  const flush = () => {
    if (current?.lines.length) records.push({
      author: current.author,
      repost: current.repost,
      text: current.reply + joinWrappedLines(current.lines, maxLen),
    });
    current = null;
  };
  const begin = author => {
    current = { author, repost: pendingRepost, reply: pendingReply, lines: [] };
    pendingReply = '';
    pendingRepost = false;
  };

  for (let i = 0; i < classified.length; i++) {
    const item = classified[i];
    switch (item.kind) {
      case 'handle':
        if (section === 'start' && !profileHandle && !current?.author) {
          profileHandle = item.value.toLowerCase();
          section = 'bio';
          current = null;
        } else {
          flush();
          begin(item.value.toLowerCase());
          section = 'tweets';
        }
        break;
      case 'meta':
      case 'tabs':
        if (section === 'bio') section = 'tweets';
        break;
      case 'repost':
        flush();
        pendingRepost = true;
        section = 'tweets';
        break;
      case 'reply':
        if (current) current.reply = `@${item.value} `;
        else pendingReply = `@${item.value} `;
        break;
      case 'uncertainHeader':
        flush();
        begin(null);
        section = 'tweets';
        break;
      case 'header': {
        flush();
        const ocrProfile = profileHandle?.replaceAll('_', ' ');
        const isProfile = ocrProfile && item.line.toLowerCase().includes('@' + ocrProfile + ' ');
        begin(isProfile ? profileHandle : item.value.toLowerCase());
        section = 'tweets';
        break;
      }
      case 'text':
        if (section === 'bio') bioLines.push(item.value);
        else {
          const next = classified.slice(i + 1).find(entry => entry.kind !== 'drop');
          if (section === 'start' && next?.kind === 'handle') break;
          if (!current) begin(null);
          current.lines.push(item.value);
        }
        break;
    }
  }
  flush();
  return { profileHandle, bio: bioLines.join('\n'), records };
}

/**
 * 같은 트윗인지 비교할 때 쓰는 키: 글자·숫자만 남긴다.
 * 스크롤 캡처가 겹치면 같은 트윗이 두 번 읽히는데, OCR 이 '!' 를 '!!' 로 읽는 식으로
 * 문장부호·공백이 조금씩 달라서 그대로 비교하면 못 거른다.
 */
export function tweetKey(tweet) {
  return tweet.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
}

/**
 * 여러 장에서 같은 프로필의 글만 합치고, 작성자 판단이 필요한 경우 검토를 요청한다.
 * @param {string[]} pages 장별 OCR 텍스트
 * @returns {{handle: string|null, bio: string, tweets: string, review: boolean}}
 */
export function parseOcrPages(pages) {
  const parsed = pages.map(parseOcrPage);
  const profiles = [...new Set(parsed.map(page => page.profileHandle).filter(Boolean))];
  const records = parsed.flatMap(page => page.records).filter(record => !record.repost);
  const counts = new Map();
  for (const {author} of records) if (author) counts.set(author, (counts.get(author) ?? 0) + 1);
  const authors = [...counts].sort((a,b) => b[1] - a[1]);
  const explicit = profiles.length === 1 ? profiles[0] : null;
  const handle = explicit || authors[0]?.[0] || null;
  const bio = explicit ? parsed.find(page => page.profileHandle === explicit && page.bio)?.bio ?? '' : '';
  // An explicit profile can disambiguate someone else's replies. Unknown or competing authors need review.
  const normalized = record => tweetKey(record.text.normalize('NFKC'));
  const confirmed = new Set(records.filter(record => handle && record.author === handle).map(normalized));
  const isRepeatedFragment = record => {
    if (record.author) return false;
    const key = normalized(record);
    return confirmed.has(key) || (key.length >= 16 &&
      [...confirmed].some(body => body.startsWith(key) || body.endsWith(key)));
  };
  const review = profiles.length > 1 || (!explicit && authors.length > 1) ||
    Boolean(explicit && authors.length && !confirmed.size) ||
    records.some(record => !record.author && !isRepeatedFragment(record)) || !handle;
  const seen = new Set();
  const tweets = [];
  for (const record of records) {
    if ((record.author && handle && record.author !== handle) || isRepeatedFragment(record)) continue;
    const key = normalized(record);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    tweets.push(record.text);
  }
  return { handle, bio, tweets: tweets.join('\n\n'), review };
}
