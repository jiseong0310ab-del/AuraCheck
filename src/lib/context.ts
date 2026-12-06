/**
 * Aura Engine 2.0 — 문맥 처리
 *
 * 키워드가 "나왔다"는 사실과 "본인이 그렇게 행동한다"는 사실은 다르다.
 *   - 부정:   "나는 관종이 싫다", "리트윗 구걸 안 함", "i would never beg for retweets", "拡散希望とか絶対言わない"
 *   - 인용:   ‘무조건 내 말이 맞다’는 사람, RT @someone: …  (남의 말)
 *   - 타인 지칭: "관심 구걸하는 계정들", "people who say …", "…する人"
 *   - 언급:   "우울하다는 말", "the word …", "…って言う"
 *   - 과장된 자조: "인생 망했다ㅋㅋ 점심 추천 좀", "my life is over lmao", "人生終わったｗ"
 * 각 키워드 매치마다 이 문맥을 보고 0~1 가중치를 곱한다.
 * 주어진 글에서 보이는 표현만 다룬다. 글쓴이의 실제 심리 상태를 추정하지 않는다.
 */

export interface TextUnit {
  /** 소문자 + NFKC 정규화된 본문 */
  text: string;
  kind: 'bio' | 'post';
  /** RT @x: 로 시작 (남의 글을 옮긴 것) */
  repost: boolean;
  /** 따옴표 안쪽 구간 [start, end) */
  quotes: [number, number][];
  /** 과장된 자조(파국 표현 + 웃음/일상 화제) */
  hyperbole: boolean;
  /** 정상인 선언 + 웃음 같은 반어 */
  irony: boolean;
}

// ─────────────────────────────────────────────────────────────
// 스크린샷/복사 찌꺼기 제거
// ─────────────────────────────────────────────────────────────

const TIMESTAMP_LINE = /^(?:오전|오후|午前|午後)?\s?\d{1,2}:\d{2}\s?(?:am|pm)?\s?[·•・]/i;
const METRIC_WORDS = /(?:답글|재게시|리포스트|마음에 들어요|조회수?|인용|북마크|회|개|replies|reposts?|quotes?|likes?|views?|bookmarks?|件の|リポスト|いいね|表示|返信|引用|ブックマーク|浏览|瀏覽|次查看|点赞|按讚|转发|轉發|轉貼|回覆|回复|收藏|件)/giu;

/** 시각·반응 수 같은 UI 줄을 버린다. 사용자가 붙여넣은 일반 문장은 건드리지 않는다. */
export function stripScreenChrome(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter(line => {
      const t = line.trim();
      if (!t) return true;
      if (TIMESTAMP_LINE.test(t)) return false;
      if (/\d/.test(t) && t.replace(METRIC_WORDS, '').replace(/[\d.,\s万千만천kmb·]/giu, '') === '') return false;
      return true;
    })
    .join('\n');
}

// ─────────────────────────────────────────────────────────────
// 단위(바이오/게시물) 구성
// ─────────────────────────────────────────────────────────────

const QUOTE_PAIRS: [string, string][] = [['‘', '’'], ['“', '”'], ['「', '」'], ['『', '』'], ['"', '"'], ["'", "'"]];
const LAUGH = /[ㅋㅎ]{2,}|\b(?:lol+|lmao+|lmfao|rofl|haha+)\b|[wｗ]{2,}|草|哈哈|笑死|笑不活|\(笑\)|（笑）/u;
const CATASTROPHE = /망했|망함|죽겠|죽을 것|끝났|멸망|인생 망|life is over|i['’]?m dying|literally dying|kill me|it['’]?s over|i['’]?m dead|終わった|死ぬ|死んだ|詰んだ|オワタ|完蛋了|我没救了|我沒救了/u;
const TRIVIAL = /점심|저녁|메뉴|커피|야식|lunch|dinner|coffee|snack|昼|夜ごはん|コーヒー|午饭|午飯|咖啡|晚餐/u;
const NORMAL_CLAIM = /(?:정상인|멀쩡한 사람|평범한 사람)|\b(?:so normal|very normal|completely normal|totally normal|normal online)\b|まとも(?:な人)?|普通の人|我可太正常了|我超正常的/u;

function quoteRanges(text: string): [number, number][] {
  const out: [number, number][] = [];
  for (const [open, close] of QUOTE_PAIRS) {
    let from = 0;
    for (;;) {
      const a = text.indexOf(open, from);
      if (a === -1) break;
      // 영어 축약형 don't 의 ' 를 따옴표로 보지 않는다
      if (open === "'" && /\p{L}/u.test(text[a - 1] ?? '') && /\p{L}/u.test(text[a + 1] ?? '')) { from = a + 1; continue; }
      const b = text.indexOf(close, a + 1);
      if (b === -1 || b - a > 80) break;
      out.push([a + 1, b]);
      from = b + 1;
    }
  }
  return out;
}

/**
 * 전각 영숫자·기호(！？ｗ１)만 반각으로 바꾼다.
 * NFKC 는 쓰지 않는다: 'ㅋ','ㅠ' 같은 한글 호환 자모를 조합용 자모로 바꿔 ㅋㅋ/ㅠㅠ 인식이 깨진다.
 */
export function normalizeWidth(text: string): string {
  return text.replace(/[\uFF01-\uFF5E]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0)).replace(/\u3000/g, ' ');
}

export function buildUnit(raw: string, kind: TextUnit['kind']): TextUnit {
  const text = normalizeWidth(raw).toLowerCase();
  const laugh = LAUGH.test(text);
  return {
    text,
    kind,
    repost: /^(?:rt[ \t]+|转发[ \t]*|轉發[ \t]*|轉貼[ \t]*|轉推[ \t]*)@[a-z0-9_]{1,15}/i.test(text.trim()),
    quotes: quoteRanges(text),
    hyperbole: CATASTROPHE.test(text) && (laugh || TRIVIAL.test(text)),
    irony: NORMAL_CLAIM.test(text) && laugh,
  };
}

// ─────────────────────────────────────────────────────────────
// 매치 문맥 가중치
// ─────────────────────────────────────────────────────────────

/** 단어 자체가 부정·거절을 뜻하는 특징. 부정어가 붙어도 뒤집지 않는다. */
const NEGATION_EXEMPT = new Set([
  'antiCompare', 'antiCommerce', 'antiTrend', 'antiComm', 'noReply', 'privacy', 'secretive',
  'meaningless', 'indifferent', 'stable', 'hedge', 'ignorance', 'excuse', 'downplay', 'mask',
  'covert', 'lost', 'procrastinate', 'failure', 'selfMock', 'reticent', 'drafts', 'backtrack', 'deflect',
  'unrecognized', 'targeted', 'stagnant', 'aware', 'debut', 'judge',
  // '안 짐', '負けたことない', "i don't lose" 처럼 부정형 자체가 싸움 태세를 뜻한다
  'combat',
]);

const CLAUSE_END = /[.!?。！？\n,，;:]/u;

function clauseAfter(text: string, end: number, max = 14): string {
  const rest = text.slice(end, end + max);
  const m = rest.search(CLAUSE_END);
  return m === -1 ? rest : rest.slice(0, m);
}
function clauseBefore(text: string, start: number, max = 24): string {
  const head = text.slice(Math.max(0, start - max), start);
  let cut = -1;
  for (let i = head.length - 1; i >= 0; i--) if (CLAUSE_END.test(head[i]!)) { cut = i; break; }
  return head.slice(cut + 1);
}

const NEG_AFTER_KO = /^(?:\S{0,4}\s){0,2}\S{0,3}\s?(?:안\s?(?:함|해|하|할|돼|됨|올리|받|씀|써|봄|봐|누름|따라)|않|못\s?하|없[다어음이]|싫[다어음은]|그만|별로|아님|아니[다야]|사절|금지|거절|지\s?마|말자|말아)/u;
const NEG_BEFORE_KO = /(?:절대\s?안|안\s|전혀|노\s)$/u;
const NEG_AFTER_JA = /^.{0,6}?(?:ない|ません|しない|言わない|嫌い|苦手|やめ|もういい|禁止|お断り|不要|じゃない)/u;
const NEG_BEFORE_EN = /\b(?:not|never|no|don['’]?t|doesn['’]?t|didn['’]?t|won['’]?t|wouldn['’]?t|can['’]?t|cannot|stop(?:\s+\w+ing)?|quit|hate|against|without|avoid|tired of)\b(?:\s+\S+){0,3}\s*$/u;
const NEG_BEFORE_ZH = /(?:从没|從沒|并不|並不|绝不|絕不|不再|没有|沒有|别|別|拒绝|拒絕|不是|不想|不会|不會|不要)(?:真的|刻意|特地|主动|主動|再|去)?\s*$/u;
const OTHER_BEFORE_ZH = /(?:有人|他说|他說|她说|她說|他们说|他們說|对方说|對方說|别人说|別人說|朋友说|朋友說|网友说|網友說)(?:都|也|曾經|曾经|自己)?\s*$/u;
const NEG_AFTER_EMO = /^\S{0,2}\s?(?:지\s?않|진\s?않|않|아니|아님)|^.{0,4}?(?:じゃない|くない)/u;

const OTHER_AFTER = /^\S{0,2}\s?(?:들(?=$|\s|[^가-힣])|들[이을은도]|하는\s?(?:사람|애|계정|놈|분|인간)|하는 거(?![가-힣])|러들|勢|する人|してる人|な人|の人|って人)/u;
const OTHER_BEFORE_EN = /\b(?:people|those|anyone|accounts|folks|guys|someone)\s+(?:who|that)\s+(?:\S+\s+){0,3}$/u;
const META_AFTER = /^\S{0,2}\s?(?:(?:이)?라는|다는\s?(?:말|거|소리)|란 말|って言う|という言葉|とか言う)/u;
const META_BEFORE_EN = /\b(?:the word|saying|says|say)\s*['"‘“]?$/u;

export interface MatchContext { weight: number; negated: boolean; quoted: boolean }

/** 매치 1건의 가중치. 1 = 본인 서술, 0에 가까울수록 남의 말·부정·단순 언급 */
export function matchWeight(unit: TextUnit, start: number, end: number, key: string): MatchContext {
  const { text } = unit;
  let w = 1;
  let negated = false;
  const quoted = unit.quotes.some(([a, b]) => start >= a && end <= b);
  if (unit.repost) w *= 0.15;
  if (quoted) w *= 0.2;

  const after = clauseAfter(text, end);
  const before = clauseBefore(text, start);
  if (!NEGATION_EXEMPT.has(key)) {
    const neg = key === 'negEmo' || key === 'posEmo'
      ? NEG_AFTER_EMO.test(after)
      : NEG_AFTER_KO.test(after) || NEG_BEFORE_KO.test(before) || NEG_AFTER_JA.test(after) || NEG_BEFORE_EN.test(before);
    if (neg || NEG_BEFORE_ZH.test(before)) { w *= 0.1; negated = true; }
  }
  if (!negated && (OTHER_AFTER.test(after) || OTHER_BEFORE_EN.test(before) || OTHER_BEFORE_ZH.test(before))) w *= 0.35;
  if (META_AFTER.test(after) || META_BEFORE_EN.test(before)) w *= 0.3;
  if (unit.hyperbole && (key === 'negEmo' || key === 'failure' || key === 'fragile')) w *= 0.35;
  if (unit.irony && (key === 'assertive' || key === 'brag' || key === 'elite')) w *= 0.3;
  return { weight: w, negated, quoted };
}

// ─────────────────────────────────────────────────────────────
// 입력 정보량
// ─────────────────────────────────────────────────────────────

/** 링크·멘션·이모지·기호를 뺀 실제 글자 수 */
export function meaningfulLength(text: string): number {
  return text
    .replace(/(?:https?:\/\/|www\.)\S+/gi, '')
    .replace(/@[a-z0-9_]{1,15}/gi, '')
    .replace(/^rt\s/gim, '')
    .match(/[\p{L}\p{N}]/gu)?.length ?? 0;
}
