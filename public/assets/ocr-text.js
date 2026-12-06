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
 *   3) 트윗 머리줄(이름 @아이디 · 3시간)을 기준으로 트윗을 나누고
 *   4) '님이 재게시함' → 다음 트윗 앞에 'RT', '님에게 보내는 답글' → '@상대' 를 붙여
 *      분석기가 RT/답글 비율을 계산할 수 있게 만든다.
 *
 * 한국어·영어·일본어 X 앱·웹 화면 기준. OCR 오타는 어쩔 수 없으니 사용자가 확인·수정할 수 있게 화면에 보여준다.
 */

/** 프로필 통계·가입일 줄. OCR 이 '가입일'을 깨뜨려도 '2019년 3월' 같은 날짜로 잡는다. */
const META_RE = /(?:^(?:가입일|Joined)\b|가입일|^\d{4}\s*年\s*\d{1,2}\s*月(?:からXを利用しています)?$|\d{4}\s?년\s?\d{1,2}\s?월$|^[\d.,]+[KMB만천万千]?\s*(?:팔로우\s?중|팔로잉|팔로워|Following|Followers|フォロー中|フォロワー)(?=\s|$))/i;
/** 탭 메뉴 단어: 한 줄에 2개 이상이면 탭 줄 */
const TAB_WORDS = ['게시물', '답글', '하이라이트', '미디어', '마음에 들어요', '아티클', 'Posts', 'Replies', 'Highlights', 'Media', 'Likes', 'Articles', 'ポスト', '返信', 'ハイライト', 'メディア', 'いいね', '記事'];
/** 버튼/라벨만 있는 줄 */
const BUTTON_RE = /^(프로필 수정|Edit profile|팔로우|Follow|팔로우하기|구독|Subscribe|더 보기|Show more|번역하기|게시물 번역하기|Translate post|게시하기|메시지|Message|プロフィールを編集|フォロー|フォローする|さらに表示|もっと見る|ポストを翻訳|ポストする|メッセージ)$/i;
const PINNED_RE = /^(?:고정됨|고정된 게시물|Pinned|固定済み|固定されたポスト)$/i;
const REPOST_RE = /(?:님이\s?재게시(?:했습니다|함)?|再投稿しました|さんがリポストしました|がリポスト|reposted)$/i;
const REPLY_RE = /^(?:@?([A-Za-z0-9_]{1,15})\s*님에게 보내는 답글|Replying to\s*@?([A-Za-z0-9_]{1,15})|返信先[：:]?\s*@?([A-Za-z0-9_]{1,15})(?:さん)?)/i;
/** 상태바: 줄이 시각(9:41)으로 시작 */
const STATUS_BAR_RE = /^\d{1,2}:\d{2}(\s|$)/;
/** 트윗 머리줄: '@아이디' 뒤에 구분점(·, -, •)과 시간이 붙는다 */
// OCR 이 '_'를 공백으로, 시간 앞에 '06*' 같은 찌꺼기를 넣는 경우가 있어 사이에 몇 글자 허용
const TWEET_HEADER_RE = /@([A-Za-z0-9_]{1,15})[A-Za-z0-9_ *.'"`]{0,6}\s*[·ㆍ•\-–]\s*\S/;
/** 프로필 머리의 '@아이디' 단독 줄 */
const HANDLE_LINE_RE = /^@([A-Za-z0-9_]{1,15})$/;

const countMatches = (s, re) => (s.match(re) || []).length;
const letterCount = (s) => countMatches(s, /\p{L}/gu);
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
  return line.replace(/^[^\p{L}\p{N}@#"'“‘(]+/u, '').trim();
}

/**
 * 줄 하나를 분류한다.
 * @returns {{kind: 'drop'|'meta'|'tabs'|'repost'|'reply'|'header'|'handle'|'text', value?: string}}
 */
export function classifyLine(rawLine) {
  const line = cleanJapaneseSpacing(stripLeadingNoise(rawLine.replace(/ㆍ/g, '·').replace(/\s+/g, ' ').trim()));
  if (!line) return { kind: 'drop' };
  if (STATUS_BAR_RE.test(line)) return { kind: 'drop' };

  const handleOnly = line.match(HANDLE_LINE_RE);
  if (handleOnly) return { kind: 'handle', value: handleOnly[1] };

  if (REPOST_RE.test(line)) return { kind: 'repost' };
  const reply = line.match(REPLY_RE);
  if (reply) return { kind: 'reply', value: reply[1] || reply[2] || reply[3] };
  if (META_RE.test(line)) return { kind: 'meta' };
  const tokens = line.split(' ');
  if (tokens.length >= 2 && tokens.every((w) => TAB_WORDS.includes(w) || /^[|/·]+$/.test(w)) && TAB_WORDS.includes(tokens[0])) return { kind: 'tabs' };
  if (/^ポスト返信(?:ハイライト)?メディア(?:記事|いいね)*$/.test(line)) return { kind: 'tabs' };
  if (BUTTON_RE.test(line) || PINNED_RE.test(line)) return { kind: 'drop' };

  const header = line.match(TWEET_HEADER_RE);
  if (header) return { kind: 'header', value: header[1] };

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
  const headerHandles = [];
  const bioLines = [];
  const tweets = [];
  let current = null; // 지금 쌓는 트윗 { prefix, lines }
  let pendingPrefix = '';
  let section = 'start'; // start → bio → tweets

  const flush = () => {
    if (current && current.lines.length) {
      tweets.push(current.prefix + joinWrappedLines(current.lines, maxLen));
    }
    current = null;
  };

  for (let i = 0; i < classified.length; i++) {
    const c = classified[i];
    switch (c.kind) {
      case 'handle':
        if (!profileHandle) {
          profileHandle = c.value;
          section = 'bio';
          current = null; // 프로필 머리 위쪽(커버 사진 등)에서 읽힌 찌꺼기는 버린다
        }
        break;
      case 'meta':
      case 'tabs':
        if (section === 'bio') section = 'tweets';
        break;
      case 'repost':
        flush();
        pendingPrefix = 'RT ';
        section = 'tweets';
        break;
      case 'reply':
        if (current) current.prefix = `@${c.value} ${current.prefix}`;
        else pendingPrefix = `@${c.value} ${pendingPrefix}`;
        break;
      case 'header':
        flush();
        headerHandles.push(c.value);
        current = { prefix: pendingPrefix, lines: [] };
        pendingPrefix = '';
        section = 'tweets';
        break;
      case 'text':
        if (section === 'bio') {
          bioLines.push(c.value);
        } else {
          // 프로필 머리('@아이디' 줄) 바로 위 줄은 표시 이름 → 건너뛴다
          const next = classified.slice(i + 1).find((x) => x.kind !== 'drop');
          if (section === 'start' && next && next.kind === 'handle') break;
          if (!current) current = { prefix: pendingPrefix, lines: [] };
          pendingPrefix = '';
          current.lines.push(c.value);
        }
        break;
      default:
        break;
    }
  }
  flush();

  return {
    handle: profileHandle || mostFrequent(headerHandles),
    bio: bioLines.join('\n'),
    tweets,
  };
}

function mostFrequent(items) {
  const counts = new Map();
  let best = null;
  for (const item of items) {
    const n = (counts.get(item) || 0) + 1;
    counts.set(item, n);
    if (!best || n > counts.get(best)) best = item;
  }
  return best;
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
 * 여러 장을 합친다. 아이디/바이오는 처음 발견된 것, 트윗은 전부 이어 붙인다 (겹친 트윗은 한 번만).
 * @param {string[]} pages 장별 OCR 텍스트
 * @returns {{handle: string|null, bio: string, tweets: string}}
 */
export function parseOcrPages(pages) {
  let handle = null;
  let bio = '';
  const tweets = [];
  const seen = new Set();
  for (const page of pages) {
    const parsed = parseOcrPage(page);
    handle = handle || parsed.handle;
    bio = bio || parsed.bio;
    for (const tweet of parsed.tweets) {
      const key = tweetKey(tweet);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      tweets.push(tweet);
    }
  }
  return { handle, bio, tweets: tweets.join('\n\n') };
}
