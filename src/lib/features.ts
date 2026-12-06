/**
 * 특징(feature) 추출기
 *
 * 입력(바이오 + 트윗 텍스트) → 0~1 사이 점수들의 묶음(FeatureVector).
 *
 *  1) 키워드 특징   : src/data/keywords.ts 의 사전으로 "몇 번 나왔나" 센다.
 *  2) 구조 특징     : 길이, 이모지, 링크, RT/답글 비율, 느낌표 같은 "글의 생김새".
 *  3) 파생 특징     : 위 값들을 조합 (예: 긍정+부정 둘 다 높으면 '감정 온도차').
 *
 * 모든 값은 0~1 로 정규화된다. 그래야 유형별 가중치(signatures.ts)를 공정하게 비교할 수 있다.
 */
import {
  KEYWORD_FEATURES,
  type FeatureKey,
  type KeywordFeatureKey,
  type Pattern,
} from '../data/keywords';

import { localeSignalPatterns } from '../data/global-signals';
import { chineseSignals } from '../data/chinese-signals';
import { extraPatterns } from '../data/lexicon-v2';
import { buildUnit, matchWeight, meaningfulLength, stripScreenChrome, type TextUnit } from './context';

export type FeatureVector = Record<FeatureKey, number>;

export interface FeatureInput {
  bio: string;
  tweets: string;
}

// ─────────────────────────────────────────────────────────────
// 수학 도우미
// ─────────────────────────────────────────────────────────────

/** 0 이상 값을 0~1 로 부드럽게 눌러준다. x=1 → 0.63, x=2 → 0.86, x=3 → 0.95 */
const saturate = (x: number): number => 1 - Math.exp(-Math.max(0, x));

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

// ─────────────────────────────────────────────────────────────
// 키워드 매칭 (모듈 로드 시 1회만 컴파일)
// ─────────────────────────────────────────────────────────────

type Script = 'han' | 'ko' | 'ja' | 'latin' | 'any';
type CompiledPattern = ({ kind: 'text'; value: string } | { kind: 'regex'; value: RegExp }) & { script: Script };

const HAS_KO = /[가-힣ㄱ-ㅎㅏ-ㅣ]/u;
const HAS_JA = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]/u;
const HAS_HAN = /\p{Script=Han}/u;
const HAS_KANA = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
const HAN_CLAUSE = /[^。！？!?,，;；\n]+/gu;
const HAS_LATIN = /[a-z]/i;

/** 패턴이 맞을 수 있는 문자 체계. 그 문자가 없는 게시물은 이 패턴으로 훑지 않는다(성능). */
function scriptOf(source: string, isRegex: boolean): Script {
  // 엔진에 따라 RegExp.source 가 비ASCII 문자를 \\uXXXX 로 돌려주므로 먼저 되돌린다
  const decoded = isRegex ? source.replace(/\\u\{?([0-9a-fA-F]{4,5})\}?/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16))) : source;
  const plain = isRegex ? decoded.replace(/\\[pP]\{[^}]*\}|\\[a-zA-Z]|\(\?<?[=!:]/g, '') : source;
  const ko = HAS_KO.test(plain), ja = HAS_JA.test(plain), latin = HAS_LATIN.test(plain);
  const n = Number(ko) + Number(ja) + Number(latin);
  if (n !== 1) return 'any';
  return ko ? 'ko' : ja ? 'ja' : 'latin';
}

function compile(p: Pattern): CompiledPattern {
  if (typeof p === 'string') return { kind: 'text', value: p.toLowerCase(), script: scriptOf(p, false) };
  let flags = p.flags.includes('g') ? p.flags : `${p.flags}g`;
  // 단위를 줄바꿈으로 이어 붙여 훑으므로 '^' 로 시작하는 패턴은 줄 머리에서 맞춘다
  if (p.source.startsWith('^') && !flags.includes('m')) flags += 'm';
  return { kind: 'regex', value: new RegExp(p.source, flags), script: scriptOf(p.source, true) };
}

/**
 * 같은 특징 안에서 다른 문자열 패턴을 포함하는 긴 문자열 패턴은 버린다.
 * ('것 같아' 가 있으면 '것 같아요' 는 중복 집계만 만든다)
 */
function dedupe(patterns: Pattern[]): Pattern[] {
  const strings = [...new Set(patterns.filter((p): p is string => typeof p === 'string').map(p => p.toLowerCase()))];
  const kept = strings.filter(p => !strings.some(q => q !== p && q.length > 0 && p.includes(q)));
  return [...kept, ...patterns.filter((p): p is RegExp => typeof p !== 'string')];
}

const COMPILED = Object.entries(KEYWORD_FEATURES).map(([key, def]) => ({
  key: key as KeywordFeatureKey,
  sensitivity: 'sensitivity' in def ? def.sensitivity : 1,
  patterns: dedupe([...def.patterns, ...localeSignalPatterns[key as KeywordFeatureKey], ...(extraPatterns[key as KeywordFeatureKey] ?? [])]).map(compile).concat((chineseSignals[key as KeywordFeatureKey] ?? []).map(pattern => ({ ...compile(pattern), script: 'han' }))),
}));

/** 겹치지 않는 매치 위치들 */
function matchSpans(haystack: string, p: CompiledPattern): [number, number][] {
  const spans: [number, number][] = [];
  if (p.kind === 'regex') {
    p.value.lastIndex = 0;
    for (const m of haystack.matchAll(p.value)) {
      if (m[0].length === 0) continue;
      spans.push([m.index ?? 0, (m.index ?? 0) + m[0].length]);
    }
    return spans;
  }
  if (!p.value) return spans;
  let from = 0;
  for (;;) {
    const idx = haystack.indexOf(p.value, from);
    if (idx === -1) return spans;
    spans.push([idx, idx + p.value.length]);
    from = idx + p.value.length;
  }
}

export interface ContextStats { negated: number; quoted: number; reposted: number; hyperbole: number; irony: number }

/**
 * 바이오·게시물을 한 문자열로 이어 붙여 패턴마다 한 번만 훑고(긴 입력에서도 v1 과 같은 비용),
 * 매치 위치로 단위를 찾아 그 단위 안에서 문맥 가중치를 곱한다. 단위 경계를 넘는 매치는 버린다.
 */
interface Joined { text: string; starts: number[]; units: TextUnit[] }

function joinUnits(units: TextUnit[]): Joined {
  const starts: number[] = [];
  let text = '';
  for (const u of units) { starts.push(text.length); text += u.text + '\n'; }
  return { text, starts, units };
}

type ByScript = Record<Script, Joined>;
function joinByScript(units: TextUnit[]): ByScript {
  const all = joinUnits(units);
  const byScript = (pattern: RegExp) => {
    const matching = units.filter(unit => pattern.test(unit.text));
    return matching.length === units.length ? all : joinUnits(matching);
  };
  return { any: all, ko: byScript(HAS_KO), ja: byScript(HAS_JA), han: byScript(HAS_HAN), latin: byScript(HAS_LATIN) };
}

function unitAt(j: Joined, pos: number): number {
  let lo = 0, hi = j.starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (j.starts[mid]! <= pos) lo = mid; else hi = mid - 1; }
  return lo;
}

function weightedHits(by: ByScript, key: string, patterns: CompiledPattern[], stats: ContextStats): number {
  // The same span can be found by more than one dictionary. Dedupe the span
  // without removing matches for longer, separately curated expressions.
  const matches = new Map<TextUnit, [number, number][]>();
  for (const p of patterns) {
    const joined = by[p.script];
    if (!joined.text) continue;
    for (const [start, end] of matchSpans(joined.text, p)) {
      const index = unitAt(joined, start);
      const unit = joined.units[index]!;
      const unitStart = joined.starts[index]!;
      if (end - unitStart > unit.text.length) continue;
      const span: [number, number] = [start - unitStart, end - unitStart];
      if (p.script === 'han') {
        const clause = Array.from(unit.text.matchAll(HAN_CLAUSE)).find(m => span[0] >= m.index && span[0] < m.index + m[0].length);
        if (clause && HAS_KANA.test(clause[0])) continue;
      }
      const existing = matches.get(unit);
      if (existing) existing.push(span);
      else matches.set(unit, [span]);
    }
  }
  let hits = 0;
  for (const [unit, spans] of matches) {
    spans.sort(([a,b], [c,d]) => a-c || d-b);
    let previousStart = -1, previousEnd = -1;
    const repeatedHan = new Map<string, number>();
    for (const [start,end] of spans) {
      if (start === previousStart && end === previousEnd) continue;
      previousStart = start;
      previousEnd = end;
      const ctx = matchWeight(unit, start, end, key);
      if (ctx.negated) stats.negated++;
      if (ctx.quoted) stats.quoted++;
      if (unit.repost) stats.reposted++;
      const written = unit.text.slice(start, end);
      if (!HAS_KANA.test(written) && HAS_HAN.test(written)) {
        // A repeated catchphrase in the same post is one cue. Keep its
        // strongest context if the same words also appeared in a quote.
        repeatedHan.set(written, Math.max(ctx.weight, repeatedHan.get(written) ?? 0));
      } else hits += ctx.weight;
    }
    for (const weight of repeatedHan.values()) hits += weight;
  }
  return hits;
}

// ─────────────────────────────────────────────────────────────
// 텍스트 파싱
// ─────────────────────────────────────────────────────────────

/**
 * 붙여넣은 트윗 덩어리를 트윗 단위로 쪼갠다.
 * - 빈 줄이 있으면 빈 줄 기준 (여러 줄짜리 트윗 보존)
 * - 빈 줄이 없으면 줄 단위
 */
export function splitTweets(raw: string): string[] {
  const text = raw.replace(/\r\n?/g, '\n').trim();
  if (!text) return [];
  const blocks = /\n\s*\n/.test(text) ? text.split(/\n\s*\n+/) : text.split('\n');
  const seen = new Set<string>();
  return blocks.map(block => block.trim()).filter(block => {
    const key = block.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const RE_URL = /(?:https?:\/\/|www\.)[^\s<>()\[\]「」『』。、！？]+|(?<![@\p{L}\p{N}._+-])(?:[a-z0-9-]+\.)+(?:com|kr|io|me|net|co|ee|link|xyz|jp|dev|app|org|ai)\b(?:\/[^\s<>()\[\]「」『』。、！？]*)?/giu;
const RE_MAIL = /[a-z0-9._+%-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi;
const RE_EMOJI = /\p{Extended_Pictographic}/gu;
const RE_HASHTAG = /(?<![\p{L}\p{N}_])#[\p{L}\p{N}_]+/gu;
const MENTION = '@[A-Za-z0-9_]{1,15}(?![A-Za-z0-9_])';
const RE_MENTION = new RegExp('(?<![\\p{L}\\p{N}_.+-])' + MENTION, 'gu');
const RE_REPLY = new RegExp('^' + MENTION);
const RE_REPOST = new RegExp('^(?:RT[ \\t]+|(?:转发|轉發|轉貼|轉推)[ \\t]*)' + MENTION, 'i');
const RE_THREAD_LABEL = /^(?:thread|スレッド|連続投稿|스레드|타래|串文|连帖|連帖|长串|長串)\s*[:：]|🧵/i;
const RE_NUMBER_PREFIX = /^\(?(\d{1,2})\/([0-9]{0,2})\)?(?=\s|$)/;
const RE_NUMBER_SUFFIX = /(?:^|\s)\(?(\d{1,2})\/([0-9]{0,2})\)?$/;

/** A fraction with a denominator needs a matching adjacent post; on its own it might be a date. */
function threadMarkers(posts: string[]): number {
  const seq = posts.map(post => {
    const text = post.trim().normalize('NFKC');
    const m = text.match(RE_NUMBER_PREFIX) ?? text.match(RE_NUMBER_SUFFIX);
    if (!m) return null;
    const index = Number(m[1]);
    const total = m[2] ? Number(m[2]) : null;
    return index >= 1 && (total === null || total >= index) ? {index,total} : null;
  });
  return posts.filter((post, i) => {
    const cur = seq[i];
    if (RE_THREAD_LABEL.test(post.trim())) return true;
    if (!cur) return false;
    if (cur.index === 1 && cur.total === null) return true;
    const prev = seq[i - 1], next = seq[i + 1];
    return (prev?.total === cur.total && prev.index + 1 === cur.index)
      || (next?.total === cur.total && cur.index + 1 === next.index);
  }).length;
}
const RE_ELLIPSIS = /\.{2,}|…/g;
const RE_HANGUL = /[가-힣]/g;
const RE_JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu;
const RE_LATIN = /[A-Za-z]/g;
/** 바이오의 직함 구분자: | / · • ㅣ , 그리고 ' - ' */
const RE_BIO_SEPARATOR = /[|｜/／·•・ㅣ,]|\s-\s/g;

const countMatches = (text: string, re: RegExp): number => {
  re.lastIndex = 0;
  return text.match(re)?.length ?? 0;
};

// ─────────────────────────────────────────────────────────────
// 메인: 특징 추출
// ─────────────────────────────────────────────────────────────

export interface FeatureMeta {
  /** 링크·멘션·기호를 뺀 글자 수 */
  chars: number;
  posts: number;
  bioChars: number;
  /** 한국어·일본어·라틴 문자 비중 */
  script: { ko: number; ja: number; zh: number; latin: number };
  mixedLanguage: boolean;
  context: ContextStats;
}

export function extractFeatures(input: FeatureInput): FeatureVector {
  return extractFeatureReport(input).features;
}

export function extractFeatureReport({ bio: rawBio, tweets: rawTweets }: FeatureInput): { features: FeatureVector; meta: FeatureMeta } {
  const bioText = stripScreenChrome(rawBio).trim();
  const tweetList = splitTweets(stripScreenChrome(rawTweets));
  const fullText = [bioText, ...tweetList].join('\n');
  const units = [...(bioText ? [buildUnit(bioText, 'bio')] : []), ...tweetList.map(t => buildUnit(t, 'post'))];
  const stats: ContextStats = { negated: 0, quoted: 0, reposted: 0, hyperbole: 0, irony: 0 };
  const withoutLinksOrEmail = (text: string) => text.replace(RE_MAIL, ' ').replace(RE_URL, ' ');
  const prose = withoutLinksOrEmail(fullText);
  const postProse = tweetList.map(withoutLinksOrEmail);
  const chars = fullText.length;

  // 글이 길수록 키워드가 많이 걸리는 건 당연하므로, 길이로 나눠 "밀도"로 본다.
  // 150자 기준 1, 600자면 2, 1350자면 3.
  const divisor = Math.max(1, Math.sqrt(chars / 150));

  const f = {} as FeatureVector;

  // 1) 키워드 특징 ─────────────────────────────────────────────
  for (const unit of units) {
    if (unit.hyperbole) stats.hyperbole++;
    if (unit.irony) stats.irony++;
  }
  const joined = joinByScript(units);
  for (const { key, sensitivity, patterns } of COMPILED) {
    let hits = weightedHits(joined, key, patterns, stats);
    // 과장된 자조·반어 문장은 그 자체로 자조 신호
    if (key === 'selfMock') hits += stats.hyperbole + stats.irony;
    // 1회 ≈ 0.55, 2회 ≈ 0.8, 3회 ≈ 0.9 (150자 기준)
    f[key] = saturate((hits * 0.8 * sensitivity) / divisor);
  }

  // 2) 구조 특징 ───────────────────────────────────────────────
  const tweetCount = tweetList.length;
  const ratio = (pred: (t: string) => boolean) =>
    tweetCount === 0 ? 0 : tweetList.filter(pred).length / tweetCount;

  // 리트윗/답글은 '비율'이 핵심. 절반 이상이면 거의 1.
  f.rt = tweetCount >= 2 ? clamp01(ratio((t) => RE_REPOST.test(t)) * 1.6) : 0;
  f.reply = tweetCount >= 2 ? clamp01(ratio((t) => RE_REPLY.test(t)) * 1.6) : 0;
  f.thread = saturate(threadMarkers(postProse) * 0.5);

  f.mention = saturate((countMatches(prose, RE_MENTION) * 0.35) / divisor);
  f.link = saturate(countMatches(fullText.replace(RE_MAIL, ' '), RE_URL) * 0.9);
  f.hashtag = saturate(countMatches(prose, RE_HASHTAG) * 0.5);

  const emojiCount = countMatches(fullText, RE_EMOJI);
  const emojiPer100 = chars === 0 ? 0 : (emojiCount / chars) * 100;
  f.emoji = saturate(emojiPer100 * 0.6);

  f.exclaim = saturate(((prose.match(/[!！]/g)?.length ?? 0) * 0.35) / divisor);
  f.question = saturate(((prose.match(/[?？]/g)?.length ?? 0) * 0.4) / divisor);
  f.ellipsis = saturate((countMatches(prose, RE_ELLIPSIS) * 0.5) / divisor);

  // 길이 관련
  f.long = clamp01((chars - 300) / 900); // 300자부터 올라가서 1200자면 1
  f.short = clamp01((200 - chars) / 140); // 60자 이하면 1, 200자 이상이면 0
  f.bioLong = clamp01((bioText.length - 60) / 100); // 트위터 바이오 최대 160자
  // 바이오 칸을 비워 둔 것은 '바이오가 없다'는 뜻이 아니다(붙여넣지 않았을 뿐).
  // 바이오를 넣었는데 글자가 거의 없을 때만 '비어 있는 바이오'로 본다.
  const bioChars = meaningfulLength(bioText);
  const bioLetters = bioText.match(/\p{L}/gu)?.length ?? 0;
  f.bioEmpty = bioText.length > 0 && bioLetters < 3 ? 1 : 0;
  f.singlePost = tweetCount === 1 ? 1 : tweetCount === 0 && bioText ? 0.5 : 0;

  // 바이오에 구분자가 많다 = 직함이 여러 개 (개발자 | 작가 | 투자자 ...)
  const separators = countMatches(bioText, RE_BIO_SEPARATOR);
  f.identity = clamp01((separators - 1) / 3);

  // 영어 비율 (한글 대비)
  const hangul = countMatches(prose, RE_HANGUL);
  const latin = countMatches(prose, RE_LATIN);
  const nonLatin = hangul + countMatches(prose, RE_JAPANESE);
  const englishRatio = nonLatin === 0 ? 0 : latin / (nonLatin + latin);
  f.english = clamp01((englishRatio - 0.25) / 0.5);

  // 진지한 장문: 문장이 길고, ㅋㅋ/이모지가 없을수록
  const sentences = prose.split(/[.!?。！？\n]+/).map((s) => s.trim()).filter(Boolean);
  const avgSentence = sentences.length === 0 ? 0 : sentences.reduce((total, s) => total + s.length, 0) / sentences.length;
  f.serious = clamp01((avgSentence - 25) / 40) * (1 - f.laugh) * (1 - f.emoji);

  // 3) 파생 특징 ───────────────────────────────────────────────
  f.emoSwing = clamp01(Math.min(f.posEmo, f.negEmo) * 2);
  f.contradiction = clamp01(Math.min(f.assertive, f.hedge) * 2);

  // 아무 특징도 안 잡히면 lowSignal ↑ ('그냥 사는 사람', '정체불명' 후보)
  let maxSignal = 0;
  for (const { key } of COMPILED) maxSignal = Math.max(maxSignal, f[key]);
  // 감정 상품화: 감정 표현과 판매 안내가 한 묶음에 같이 있을 때
  f.emoSell = clamp01(Math.min(f.commerce, Math.max(f.empathy, f.posEmo)) * 2);
  f.moodSell = clamp01(Math.min(f.commerce, f.aesthetic) * 2);
  maxSignal = Math.max(maxSignal, f.rt, f.reply, f.thread, f.hashtag, f.link, f.identity, f.emoSwing);
  // 최대 신호 0.2 이하 → 1, 0.45 → 0.5, 0.7 이상 → 0
  f.lowSignal = clamp01(1 - (maxSignal - 0.2) * 2);

  const scriptText = prose.replace(RE_MENTION, ' ').replace(/^rt\s/gim, ' ');
  const sk = countMatches(scriptText, RE_HANGUL), sl = countMatches(scriptText, RE_LATIN);
  let sj = 0, sz = 0;
  for (const [clause] of scriptText.matchAll(HAN_CLAUSE)) {
    const count = countMatches(clause, RE_JAPANESE);
    if (HAS_KANA.test(clause)) sj += count;
    else sz += count;
  }
  const total = sk + sj + sz + sl;
  const share = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100) / 100);
  const script = { ko: share(sk), ja: share(sj), zh: share(sz), latin: share(sl) };
  const meta: FeatureMeta = {
    chars: meaningfulLength(fullText),
    posts: tweetCount,
    bioChars,
    script,
    mixedLanguage: [script.ko, script.ja, script.zh, script.latin].filter(x => x >= 0.15).length >= 2,
    context: stats,
  };
  return { features: f, meta };
}
