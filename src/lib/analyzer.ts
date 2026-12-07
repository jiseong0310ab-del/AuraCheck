/**
 * AuraCheck 분석기 — Aura Engine 2.0 (규칙 기반, 외부 AI API 없이 단독 동작)
 *
 * 동작 방식
 *  [텍스트 모드]  바이오/게시물이 있으면
 *     1. extractFeatureReport() 가 문맥(부정·인용·타인 지칭·과장된 자조)을 반영한 특징 점수(0~1)를 뽑고
 *     2. 100개 유형마다 Σ(특징 × 가중치) 를 계산해
 *     3. 아주 작은 결정적 동점 깨기(게시물 순서와 무관)를 더한 뒤
 *     4. 1위 유형과 함께 후보·점수차·입력 충분성·불확실성을 돌려준다.
 *  [아이디 모드]  아이디(닉네임)만 있으면 해시로 유형을 고정 배정한다(계정 조회 없음).
 *
 * 같은 입력 → 항상 같은 결과. 저장도 안 하고, 랜덤도 아니다.
 * 내부 점수는 유형끼리 비교하는 값일 뿐 확률이나 심리학적 정확도가 아니다. 사용자에게 수치로 보여주지 않는다.
 */
import { FEATURE_LABELS, KEYWORD_FEATURES, type FeatureKey } from '../data/keywords';
import { LOW_SIGNAL_TYPES, TYPE_RIVALS, typeProfile } from '../data/type-profiles';
import { TYPE_COUNT } from '../data/types';
import { extractFeatureReport, splitTweets, type FeatureMeta, type FeatureVector } from './features';
import { hash32, hashUnit } from './hash';
import { TYPE_SIGNATURES } from './signatures';

/** 입력 길이 상한 (악의적인 초대형 입력 방어) */
export const MAX_BIO_LENGTH = 1000;
export const MAX_TWEETS_LENGTH = 8000;

/** 동점 깨기용 지터. 실제 신호 차이를 뒤집지 않을 만큼만 작게. */
const JITTER = 0.01;

/** 결과 페이지에 보여줄 "감지된 신호" 최대 개수 */
const MAX_EVIDENCE = 3;

/** 1·2위 점수차가 이보다 작으면 '애매함'. 벤치마크(dev+val)에서 이 구간의 1위 일치율이 40% 안팎이었다. */
export const CLOSE_MARGIN = 0.1;

export interface AnalyzeInput {
  username: string;
  bio?: string;
  tweets?: string;
}

export type Sufficiency = 'low' | 'medium' | 'high';
export type UncertaintyReason = 'LOW_INFORMATION' | 'CLOSE_MARGIN' | 'RIVAL_COMPETITION' | 'CONFLICTING_SIGNALS' | 'MIXED_LANGUAGE';

export interface AnalysisDetail {
  engine: 'aura-2';
  /** 상위 10개 후보와 내부 점수 */
  candidates: { typeId: number; score: number }[];
  /** 1위와 2위의 내부 점수 차이 */
  margin: number;
  /** 확인된 행동 특징 (0.3 이상, 큰 순) */
  signals: FeatureKey[];
  /** 함께 나타난 상반된 특징 쌍 */
  conflicts: [FeatureKey, FeatureKey][];
  sufficiency: Sufficiency;
  uncertain: boolean;
  /** 보조 분석(Gemini Assist 등)을 붙인다면 도움이 될 만한 사례인가. 정보 부족은 보조 분석 대상이 아니다. */
  needsAssist: boolean;
  reasons: UncertaintyReason[];
  language: { primary: 'ko' | 'en' | 'ja' | 'zh' | 'unknown'; mixed: boolean };
  context: FeatureMeta['context'];
}

export interface AnalyzeResult {
  typeId: number;
  mode: 'text' | 'username';
  /** 이 유형으로 판정된 근거 특징 (점수 기여도 순) */
  evidence: FeatureKey[];
  /** 상위 5개 후보 (기존 API 호환) */
  ranking: { typeId: number; score: number }[];
  /** 텍스트 모드에서만 채워지는 내부 판정 정보 */
  detail?: AnalysisDetail;
}

/** 아이디만으로 유형 결정 (대소문자 무시) */
export function typeIdFromUsername(username: string): number {
  return (hash32(`auracheck|${username.toLowerCase()}`) % TYPE_COUNT) + 1;
}

function supportingEvidence(typeId: number, f: FeatureVector): number {
  switch (typeId) {
    case 42: return f.antiTrend * (0.28 - 0.20 * f.trend - 0.14 * f.provoke);
    case 70: return f.indifferent * (0.31 - 0.24 * f.meaningless - 0.16 * f.watcher);
    case 79: return 1.1 * Math.min(f.honesty, Math.max(f.intentional, f.commerce));
    case 86: return 1.0 * Math.min(f.learn, f.lowkey);
    default: return 0;
  }
}

const signatureEntries = Array.from({ length: TYPE_COUNT }, (_, index) =>
  Object.entries(TYPE_SIGNATURES[index + 1] ?? {}) as [FeatureKey, number][],
);

/** 특징 벡터로 100개 유형 점수 계산 */
export function scoreTypes(features: FeatureVector, seed: string): { typeId: number; score: number }[] {
  const scores: { typeId: number; score: number }[] = [];
  for (let typeId = 1; typeId <= TYPE_COUNT; typeId++) {
    let score = 0;
    for (const [key, weight] of signatureEntries[typeId - 1]!) {
      score += (features[key] ?? 0) * weight;
    }
    score += supportingEvidence(typeId, features);
    score += hashUnit(`${seed}#${typeId}`) * JITTER;
    scores.push({ typeId, score });
  }
  return scores.sort((a, b) => b.score - a.score);
}

/** 뽑힌 유형에 가장 크게 기여한 특징들 */
function pickEvidence(typeId: number, features: FeatureVector): FeatureKey[] {
  const signature = TYPE_SIGNATURES[typeId] ?? {};
  return Object.entries(signature)
    .map(([key, weight]) => ({
      key: key as FeatureKey,
      value: features[key as FeatureKey] ?? 0,
      contribution: (features[key as FeatureKey] ?? 0) * (weight ?? 0),
    }))
    .filter((x) => x.contribution > 0 && x.value >= 0.2)
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, MAX_EVIDENCE)
    .map((x) => x.key);
}

/** 서로 반대 방향의 특징. 둘 다 강하면 글 안에서 신호가 충돌한다. */
const OPPOSING: [FeatureKey, FeatureKey][] = [
  ['brag', 'humble'], ['assertive', 'hedge'], ['posEmo', 'negEmo'], ['comm', 'antiComm'],
  ['commerce', 'antiCommerce'], ['compare', 'antiCompare'], ['trend', 'antiTrend'], ['change', 'stable'],
  ['success', 'failure'], ['attention', 'covert'], ['meaning', 'meaningless'], ['logic', 'negEmo'],
];

/** 길이·형식처럼 행동이 아닌 특징은 '확인된 행동'에서 뺀다 */
const NON_BEHAVIOR = new Set<FeatureKey>(['short', 'long', 'singlePost', 'bioEmpty', 'bioLong', 'lowSignal', 'english', 'serious', 'emoji', 'exclaim', 'question', 'ellipsis', 'link', 'mention']);
const BEHAVIOR_KEYS = new Set<string>([...Object.keys(KEYWORD_FEATURES), 'rt', 'reply', 'thread', 'identity', 'hashtag', 'emoSwing', 'contradiction']);

function describe(features: FeatureVector, meta: FeatureMeta, ranking: { typeId: number; score: number }[]): AnalysisDetail {
  const signals = (Object.entries(features) as [FeatureKey, number][])
    .filter(([k, v]) => v >= 0.3 && !NON_BEHAVIOR.has(k) && BEHAVIOR_KEYS.has(k))
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);
  const conflicts = OPPOSING.filter(([a, b]) => (features[a] ?? 0) >= 0.4 && (features[b] ?? 0) >= 0.4);

  const sufficiency: Sufficiency =
    meta.chars < 12 || signals.length === 0 ? 'low'
      : meta.chars >= 60 && signals.length >= 2 ? 'high'
        : 'medium';

  const [first, second] = ranking;
  const margin = Math.round(((first?.score ?? 0) - (second?.score ?? 0)) * 1000) / 1000;
  const rivals = first && second ? (TYPE_RIVALS[first.typeId] ?? []).includes(second.typeId) || (TYPE_RIVALS[second.typeId] ?? []).includes(first.typeId) : false;

  const reasons: UncertaintyReason[] = [];
  if (sufficiency === 'low') reasons.push('LOW_INFORMATION');
  if (margin < CLOSE_MARGIN) reasons.push('CLOSE_MARGIN');
  if (rivals && margin < CLOSE_MARGIN * 1.5) reasons.push('RIVAL_COMPETITION');
  if (conflicts.length) reasons.push('CONFLICTING_SIGNALS');
  if (meta.mixedLanguage) reasons.push('MIXED_LANGUAGE');

  const { ko, ja, zh, latin } = meta.script;
  const languages = [['ko', ko], ['ja', ja], ['zh', zh], ['en', latin]] as const;
  const [dominant, fraction] = [...languages].sort((a, b) => b[1] - a[1])[0]!;
  const primary = fraction ? dominant : 'unknown';
  const uncertain = sufficiency === 'low' || margin < CLOSE_MARGIN || conflicts.length > 0;
  // 정보 자체가 없거나 저신호 유형끼리의 경쟁이면 외부 보조 분석으로도 나아지지 않는다.
  const lowSignalRace = first && second && LOW_SIGNAL_TYPES.includes(first.typeId) && LOW_SIGNAL_TYPES.includes(second.typeId);
  const needsAssist = sufficiency !== 'low' && !lowSignalRace && (margin < CLOSE_MARGIN || conflicts.length > 0 || (meta.mixedLanguage && margin < CLOSE_MARGIN * 1.5));

  return {
    engine: 'aura-2',
    candidates: ranking.slice(0, 10).map(r => ({ typeId: r.typeId, score: Math.round(r.score * 1000) / 1000 })),
    margin,
    signals,
    conflicts,
    sufficiency,
    uncertain,
    needsAssist,
    reasons,
    language: { primary, mixed: meta.mixedLanguage },
    context: meta.context,
  };
}

export function analyze(input: AnalyzeInput): AnalyzeResult {
  return analyzeDetailed(input).result;
}

/** 다른 유형으로 바뀌었을 때(보조 분석) 같은 특징으로 근거를 다시 고르는 데 쓴다 */
export function evidenceFor(typeId: number, features: FeatureVector): FeatureKey[] {
  return pickEvidence(typeId, features);
}

/** 결과 + 특징 벡터. 특징 벡터는 서버 안에서만 쓰고 응답·로그에 싣지 않는다. */
export function analyzeDetailed(input: AnalyzeInput): { result: AnalyzeResult; features?: FeatureVector } {
  const bio = (input.bio ?? '').slice(0, MAX_BIO_LENGTH);
  const tweets = (input.tweets ?? '').slice(0, MAX_TWEETS_LENGTH);

  // 텍스트가 하나도 없으면 아이디 모드
  if (!bio.trim() && !tweets.trim()) {
    return {
      result: {
        typeId: typeIdFromUsername(input.username),
        mode: 'username',
        evidence: [],
        ranking: [],
      },
    };
  }

  const { features, meta } = extractFeatureReport({ bio, tweets });
  // 게시물 순서와 무관한 시드: 같은 글 묶음이면 붙여넣은 순서가 달라도 같은 결과
  const seed = `${hash32(bio)}|${hash32(splitTweets(tweets).sort().join('\n'))}`;
  const ranking = scoreTypes(features, seed);
  const winner = ranking[0]!;

  return {
    result: {
      typeId: winner.typeId,
      mode: 'text',
      evidence: pickEvidence(winner.typeId, features),
      ranking: ranking.slice(0, 5).map((r) => ({ typeId: r.typeId, score: Math.round(r.score * 1000) / 1000 })),
      detail: describe(features, meta, ranking),
    },
    features,
  };
}

/** A secondary reading needs an observed core signal outside the winning type's signature. */
export function secondaryAura(result: AnalyzeResult): { typeId: number; signal: FeatureKey } | undefined {
  const detail = result.detail;
  if (!detail || detail.sufficiency !== 'high') return;
  const primary = new Set([...typeProfile(result.typeId).core, ...result.evidence]);
  const leadingScore = detail.candidates.find(candidate => candidate.typeId === result.typeId)?.score ?? 0;
  for (const candidate of detail.candidates.slice(0, 5)) {
    if (candidate.typeId === result.typeId || candidate.score < Math.max(.3, leadingScore * .58)) continue;
    const core = typeProfile(candidate.typeId).core;
    const signal = detail.signals.find(key => !primary.has(key) && core.includes(key));
    if (signal) return { typeId: candidate.typeId, signal };
  }
}

/** 특징 키 목록 → 화면 라벨 목록 */
export function evidenceLabels(keys: FeatureKey[]): string[] {
  return keys.map((k) => FEATURE_LABELS[k]);
}

/**
 * 모듈을 불러올 때 모든 패턴을 한 번씩 실행해 둔다.
 * V8 은 정규식을 처음 실행할 때 컴파일하므로, 이 비용이 첫 사용자 요청의 CPU 시간(무료 플랜 10ms)에
 * 들어가지 않고 Worker 시작 단계로 옮겨지게 한다. 결과는 버린다.
 */
const WARMUP = 'RT @a: warm up lol 준비 중ㅋㅋ 안 함\n\n@b "quote" 準備中です草 https://example.com #tag 1/2\n\n2/2 終わったｗ';
for (let i = 0; i < 2; i++) analyze({ username: 'warmup', bio: 'warm · 준비 · 準備', tweets: WARMUP });
