/**
 * Gemini 에 보내는 데이터 (최소화)
 *
 * 보내는 것: 언어, 추상화된 행동 코드(최대 8개), 문맥 플래그(부정·인용·RT·과장·반어 여부),
 *           상반된 특징 쌍, 후보 유형 ID + 영어 유형명 + 핵심/모순 행동 코드, 내부 점수.
 * 보내지 않는 것: 원문 게시물·바이오, 스크린샷, 아이디·닉네임, 링크, 멘션, 이메일, 전화번호, 숫자 그대로의 표현.
 *
 * 코드는 고정 어휘(약 90개)에서만 나오므로 원문을 복원하거나 사람을 특정할 수 없다.
 * 그래도 정서·심리와 가까운 코드(부정 감정, 상처받음, 감정 기복 등)가 판정의 중심이면 보내지 않는다.
 */
import { FEATURE_KEYS, type FeatureKey } from '../../data/keywords';
import { behaviorCode, typeProfile } from '../../data/type-profiles';
import { localizeType } from '../../data/type-locales';
import { getTypeById } from '../../data/types';
import type { AnalysisDetail } from '../analyzer';

/** 후보 압축: 벤치마크(test)에서 상위 8개 안에 정답이 남는 비율 87.1% */
export const MAX_CANDIDATES = 8;
const MAX_SIGNALS = 8;

/** 정서·심리 상태와 가까운 특징. 판정 근거나 상위 후보의 핵심이면 외부로 보내지 않는다. */
export const SENSITIVE_FEATURES = new Set<FeatureKey>(['negEmo', 'fragile', 'emoSwing', 'victim', 'targeted', 'lost', 'selfMock']);

/** 응답 근거 코드 허용 목록 = 모든 특징 키의 코드 */
export const EVIDENCE_CODES: string[] = [...FEATURE_KEYS].map(k => behaviorCode(k as FeatureKey)).sort();

export interface AssistPayload {
  language: string;
  signals: string[];
  context: { negated: boolean; quoted: boolean; reposted: boolean; hyperbole: boolean; irony: boolean };
  conflicts: [string, string][];
  candidates: { id: number; name: string; core: string[]; contra: string[]; score: number }[];
  margin: number;
}

export type Eligibility = { ok: true; payload: AssistPayload } | { ok: false; reason: 'low_information' | 'sensitive' | 'no_candidates' };

export function buildPayload(detail: AnalysisDetail): Eligibility {
  if (detail.sufficiency === 'low') return { ok: false, reason: 'low_information' };
  const candidates = detail.candidates.slice(0, MAX_CANDIDATES);
  if (candidates.length < 2) return { ok: false, reason: 'no_candidates' };

  const signals = detail.signals.slice(0, MAX_SIGNALS);
  const top = candidates.slice(0, 3).flatMap(c => typeProfile(c.typeId).core);
  if (signals.slice(0, 3).some(k => SENSITIVE_FEATURES.has(k)) || top.some(k => SENSITIVE_FEATURES.has(k))) {
    return { ok: false, reason: 'sensitive' };
  }

  const c = detail.context;
  return {
    ok: true,
    payload: {
      language: detail.language.mixed ? 'mixed' : detail.language.primary,
      signals: signals.filter(k => !SENSITIVE_FEATURES.has(k)).map(behaviorCode),
      context: { negated: c.negated > 0, quoted: c.quoted > 0, reposted: c.reposted > 0, hyperbole: c.hyperbole > 0, irony: c.irony > 0 },
      conflicts: detail.conflicts.map(([a, b]) => [behaviorCode(a), behaviorCode(b)]),
      candidates: candidates.map(({ typeId, score }) => {
        const p = typeProfile(typeId);
        return {
          id: typeId,
          name: localizeType(getTypeById(typeId)!, 'en').name,
          core: p.core.map(behaviorCode),
          contra: p.contra.map(behaviorCode),
          score: Math.round(score * 100) / 100,
        };
      }),
      margin: Math.round(detail.margin * 100) / 100,
    },
  };
}
