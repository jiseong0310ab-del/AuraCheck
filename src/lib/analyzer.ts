/**
 * AuraCheck 분석기 (규칙 기반, 유료 AI API 없음)
 *
 * 동작 방식
 *  [텍스트 모드]  바이오/트윗이 있으면
 *     1. extractFeatures() 로 특징 점수(0~1)를 뽑고
 *     2. 100개 유형마다 Σ(특징 × 가중치) 를 계산한 뒤
 *     3. 아주 작은 결정적 지터(입력 해시 기반)를 더해 동점을 깨고
 *     4. 1등 유형을 반환한다.
 *  [아이디 모드]  아이디만 있으면
 *     - X API 는 유료라서 프로필을 가져올 수 없다 → 아이디 해시로 유형을 고정 배정한다.
 *     - 같은 아이디는 언제나 같은 결과 (DB 없이도 재현 가능).
 *
 * 같은 입력 → 항상 같은 결과. 저장도 안 하고, 랜덤도 아니다.
 */
import { FEATURE_LABELS, type FeatureKey } from '../data/keywords';
import { TYPE_COUNT } from '../data/types';
import { extractFeatures, type FeatureVector } from './features';
import { hash32, hashUnit } from './hash';
import { TYPE_SIGNATURES } from './signatures';

/** 입력 길이 상한 (악의적인 초대형 입력 방어) */
export const MAX_BIO_LENGTH = 1000;
export const MAX_TWEETS_LENGTH = 8000;

/** 동점 깨기용 지터 크기. 너무 키우면 랜덤 뽑기가 된다. */
const JITTER = 0.08;

/** 결과 페이지에 보여줄 "감지된 신호" 최대 개수 */
const MAX_EVIDENCE = 3;

export interface AnalyzeInput {
  username: string;
  bio?: string;
  tweets?: string;
}

export interface AnalyzeResult {
  typeId: number;
  mode: 'text' | 'username';
  /** 이 유형으로 판정된 근거 특징 (점수 기여도 순) */
  evidence: FeatureKey[];
  /** 디버그/튜닝용 상위 5개 후보 */
  ranking: { typeId: number; score: number }[];
}

/** 아이디만으로 유형 결정 (대소문자 무시) */
export function typeIdFromUsername(username: string): number {
  return (hash32(`auracheck|${username.toLowerCase()}`) % TYPE_COUNT) + 1;
}

/** 특징 벡터로 100개 유형 점수 계산 */
export function scoreTypes(features: FeatureVector, seed: string): { typeId: number; score: number }[] {
  const scores: { typeId: number; score: number }[] = [];
  for (let typeId = 1; typeId <= TYPE_COUNT; typeId++) {
    const signature = TYPE_SIGNATURES[typeId] ?? {};
    let score = 0;
    for (const [key, weight] of Object.entries(signature)) {
      score += (features[key as FeatureKey] ?? 0) * (weight ?? 0);
    }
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

export function analyze(input: AnalyzeInput): AnalyzeResult {
  const bio = (input.bio ?? '').slice(0, MAX_BIO_LENGTH);
  const tweets = (input.tweets ?? '').slice(0, MAX_TWEETS_LENGTH);

  // 텍스트가 하나도 없으면 아이디 모드
  if (!bio.trim() && !tweets.trim()) {
    return {
      typeId: typeIdFromUsername(input.username),
      mode: 'username',
      evidence: [],
      ranking: [],
    };
  }

  const features = extractFeatures({ bio, tweets });
  const seed = `${input.username.toLowerCase()}|${hash32(bio)}|${hash32(tweets)}`;
  const ranking = scoreTypes(features, seed);
  const winner = ranking[0]!;

  return {
    typeId: winner.typeId,
    mode: 'text',
    evidence: pickEvidence(winner.typeId, features),
    ranking: ranking.slice(0, 5).map((r) => ({ typeId: r.typeId, score: Math.round(r.score * 1000) / 1000 })),
  };
}

/** 특징 키 목록 → 화면 라벨 목록 */
export function evidenceLabels(keys: FeatureKey[]): string[] {
  return keys.map((k) => FEATURE_LABELS[k]);
}
