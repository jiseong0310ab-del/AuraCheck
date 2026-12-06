/**
 * Analysis Router
 *
 *   입력 → Aura Engine 2.0 (항상 먼저, 단독으로 완결) → 필요할 때만 Gemini Assist → 검증 → 최종 유형
 *
 * - OFF: 자체 엔진만. (운영 기본값)
 * - EVAL: 실제 사용자 요청에서는 절대 호출하지 않는다. 합성 데이터 비교 평가(bench/assist-eval.ts) 전용.
 * - HYBRID: 이용 조건이 확인된 환경에서만, 애매한 사례에 한해 후보 재판정.
 *
 * 어떤 실패(키 없음, 네트워크, 401/403/429/5xx, 시간 초과, 잘못된 JSON, 후보 밖 응답, 안전 차단, 전송 부적격)도
 * 사용자에게는 오류가 아니라 자체 엔진 결과로 조용히 이어진다. 안전 차단 시 프롬프트를 바꿔 재시도하지 않는다.
 */
import { analyzeDetailed, evidenceFor, type AnalyzeInput, type AnalyzeResult } from '../analyzer';
import { readAssistConfig, type AssistEnv } from './config';
import { callGemini, type FetchLike } from './gemini';
import { CircuitBreaker, ConcurrencyGate, MemoryUsageStore, type UsageStore } from './limits';
import { buildPayload } from './payload';

export type AssistStatus =
  | 'off' | 'eval_only' | 'not_needed' | 'ineligible_low_information' | 'ineligible_sensitive' | 'ineligible_no_candidates'
  | 'rate_limited' | 'budget_exhausted' | 'circuit_open' | 'busy'
  | 'timeout' | 'network' | 'auth' | 'quota' | 'server' | 'http' | 'too_large' | 'blocked' | 'invalid_json' | 'invalid_shape' | 'out_of_candidates'
  | 'abstained' | 'confirmed' | 'changed';

/** 운영 집계용 결과. 원문·특징·점수는 담지 않는다. */
export interface AssistOutcome { status: AssistStatus; called: boolean; latencyMs?: number }

export interface RouterDeps {
  fetch?: FetchLike;
  store?: UsageStore;
  breaker?: CircuitBreaker;
  gate?: ConcurrencyGate;
  now?: () => number;
}

// isolate 단위 공유 상태 (limits.ts 주석 참고)
const shared = { store: new MemoryUsageStore(), breaker: new CircuitBreaker(), gate: new ConcurrencyGate() };

export async function resolveAnalysis(input: AnalyzeInput, env: AssistEnv | undefined, deps: RouterDeps = {}): Promise<{ result: AnalyzeResult; assist: AssistOutcome }> {
  const { result, features } = analyzeDetailed(input);
  const config = readAssistConfig(env);
  if (config.mode === 'OFF') return { result, assist: { status: 'off', called: false } };
  if (config.mode === 'EVAL') return { result, assist: { status: 'eval_only', called: false } };
  if (!result.detail || !features || !result.detail.needsAssist) return { result, assist: { status: 'not_needed', called: false } };

  const eligibility = buildPayload(result.detail);
  if (!eligibility.ok) return { result, assist: { status: `ineligible_${eligibility.reason}`, called: false } };

  const now = deps.now ?? Date.now;
  const breaker = deps.breaker ?? shared.breaker;
  const gate = deps.gate ?? shared.gate;
  const store = deps.store ?? shared.store;
  const doFetch = deps.fetch ?? ((url, init) => fetch(url, init));

  if (breaker.isOpen(now())) return { result, assist: { status: 'circuit_open', called: false } };
  if (!gate.tryEnter()) return { result, assist: { status: 'busy', called: false } };
  try {
    const usage = await store.take(now());
    if (usage.day > config.dailyBudget) return { result, assist: { status: 'budget_exhausted', called: false } };
    if (usage.minute > config.maxRpm) return { result, assist: { status: 'rate_limited', called: false } };

    const started = now();
    const outcome = await callGemini({ apiKey: config.apiKey!, model: config.model!, timeoutMs: config.timeoutMs, payload: eligibility.payload, fetch: doFetch });
    const latencyMs = now() - started;
    if (!outcome.ok) {
      breaker.failure(now(), outcome.reason === 'auth' || outcome.reason === 'quota');
      return { result, assist: { status: outcome.reason, called: true, latencyMs } };
    }
    breaker.success();
    const { decision } = outcome;
    if (decision.abstain) return { result, assist: { status: 'abstained', called: true, latencyMs } };
    if (decision.selectedType === result.typeId) return { result, assist: { status: 'confirmed', called: true, latencyMs } };
    // 표시되는 문구·그림은 기존 AuraCheck 데이터. 근거 칩도 같은 특징에서 다시 고른다.
    return {
      result: { ...result, typeId: decision.selectedType, evidence: evidenceFor(decision.selectedType, features) },
      assist: { status: 'changed', called: true, latencyMs },
    };
  } finally {
    gate.leave();
  }
}
