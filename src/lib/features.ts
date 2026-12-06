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

type CompiledPattern = { kind: 'text'; value: string } | { kind: 'regex'; value: RegExp };

function compile(p: Pattern): CompiledPattern {
  if (typeof p === 'string') return { kind: 'text', value: p.toLowerCase() };
  const flags = p.flags.includes('g') ? p.flags : `${p.flags}g`;
  return { kind: 'regex', value: new RegExp(p.source, flags) };
}

const COMPILED = Object.entries(KEYWORD_FEATURES).map(([key, def]) => ({
  key: key as KeywordFeatureKey,
  sensitivity: 'sensitivity' in def ? def.sensitivity : 1,
  patterns: [...def.patterns, ...localeSignalPatterns[key as KeywordFeatureKey]].map(compile),
}));

/** 겹치지 않게 등장 횟수를 센다. */
function countOccurrences(haystack: string, p: CompiledPattern): number {
  if (p.kind === 'regex') {
    p.value.lastIndex = 0;
    return haystack.match(p.value)?.length ?? 0;
  }
  if (!p.value) return 0;
  let count = 0;
  let from = 0;
  for (;;) {
    const idx = haystack.indexOf(p.value, from);
    if (idx === -1) return count;
    count++;
    from = idx + p.value.length;
  }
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
  return blocks.map((s) => s.trim()).filter(Boolean);
}

const RE_URL = /(?:https?:\/\/|www\.)[^\s<>()\[\]「」『』。、！？]+|(?<![@\p{L}\p{N}._+-])(?:[a-z0-9-]+\.)+(?:com|kr|io|me|net|co|ee|link|xyz|jp|dev|app|org|ai)\b(?:\/[^\s<>()\[\]「」『』。、！？]*)?/giu;
const RE_MAIL = /[a-z0-9._+%-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi;
const RE_EMOJI = /\p{Extended_Pictographic}/gu;
const RE_HASHTAG = /(?<![\p{L}\p{N}_])#[\p{L}\p{N}_]+/gu;
const MENTION = '@[A-Za-z0-9_]{1,15}(?![A-Za-z0-9_])';
const RE_MENTION = new RegExp('(?<![\\p{L}\\p{N}_.+-])' + MENTION, 'gu');
const RE_REPLY = new RegExp('^' + MENTION);
const RE_REPOST = new RegExp('^RT[ \\t]+' + MENTION, 'i');
const RE_THREAD_LABEL = /^(?:thread|スレッド|連続投稿|스레드|타래)\s*[:：]|🧵/i;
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
const RE_BIO_SEPARATOR = /[|｜/·•ㅣ,]|\s-\s/g;

const countMatches = (text: string, re: RegExp): number => {
  re.lastIndex = 0;
  return text.match(re)?.length ?? 0;
};

// ─────────────────────────────────────────────────────────────
// 메인: 특징 추출
// ─────────────────────────────────────────────────────────────

export function extractFeatures({ bio, tweets }: FeatureInput): FeatureVector {
  const bioText = bio.trim();
  const tweetList = splitTweets(tweets);
  const fullText = [bioText, ...tweetList].join('\n');
  const lower = fullText.toLowerCase();
  const withoutLinksOrEmail = (text: string) => text.replace(RE_MAIL, ' ').replace(RE_URL, ' ');
  const prose = withoutLinksOrEmail(fullText);
  const postProse = tweetList.map(withoutLinksOrEmail);
  const chars = fullText.length;

  // 글이 길수록 키워드가 많이 걸리는 건 당연하므로, 길이로 나눠 "밀도"로 본다.
  // 150자 기준 1, 600자면 2, 1350자면 3.
  const divisor = Math.max(1, Math.sqrt(chars / 150));

  const f = {} as FeatureVector;

  // 1) 키워드 특징 ─────────────────────────────────────────────
  for (const { key, sensitivity, patterns } of COMPILED) {
    let hits = 0;
    for (const p of patterns) hits += countOccurrences(lower, p);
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
  f.bioEmpty = bioText.length === 0 ? 1 : 0;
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
  maxSignal = Math.max(maxSignal, f.rt, f.reply, f.thread, f.hashtag, f.link);
  // 최대 신호 0.2 이하 → 1, 0.45 → 0.5, 0.7 이상 → 0
  f.lowSignal = clamp01(1 - (maxSignal - 0.2) * 2);

  return f;
}
