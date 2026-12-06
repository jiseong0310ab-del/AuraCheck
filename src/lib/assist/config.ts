/**
 * Gemini Assist 설정 (모든 값은 서버 환경 변수에서만 읽는다)
 *
 * 기본값은 꺼짐(OFF). 아래가 모두 맞아야 실제 사용자 요청에서 호출한다(HYBRID).
 *   GEMINI_ENABLED=true, GEMINI_MODE=HYBRID, GEMINI_API_KEY(Worker Secret), GEMINI_MODEL,
 *   GEMINI_DAILY_BUDGET>0, GEMINI_MAX_RPM>0, GEMINI_USER_TRAFFIC_TERMS_OK=yes
 *
 * GEMINI_USER_TRAFFIC_TERMS_OK 는 "Gemini API 약관상 이 서비스의 실제 사용자에게 써도 된다"는 것을
 * 사람이 확인했다는 표시다. 2026-12 기준 약관은 18세 미만이 이용할 가능성이 있는 앱에서의 사용을 금지하므로
 * 공개 AuraCheck 에서는 설정하지 않는다(docs/upgrade/03-gemini-assist.md).
 *
 * 모델 이름은 코드에 고정하지 않는다. 사용자는 모델·URL·프롬프트·토큰 한도를 지정할 수 없다.
 */
export type AssistMode = 'OFF' | 'EVAL' | 'HYBRID';

export interface AssistEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  GEMINI_ENABLED?: string;
  GEMINI_MODE?: string;
  GEMINI_TIMEOUT_MS?: string;
  GEMINI_DAILY_BUDGET?: string;
  GEMINI_MAX_RPM?: string;
  GEMINI_USER_TRAFFIC_TERMS_OK?: string;
}

export interface AssistConfig {
  /** 실제로 적용되는 모드. 설정이 하나라도 빠지면 OFF 로 내려간다. */
  mode: AssistMode;
  /** OFF 로 내려간 이유 (운영 확인용, 비밀값은 담지 않는다) */
  disabledReason?: 'disabled' | 'mode_off' | 'missing_key' | 'invalid_model' | 'no_budget' | 'terms_not_confirmed';
  apiKey?: string;
  model?: string;
  timeoutMs: number;
  dailyBudget: number;
  maxRpm: number;
}

/** 모델 ID 는 URL 경로에 들어가므로 영숫자·점·하이픈만 허용 */
const MODEL_RE = /^[a-z0-9][a-z0-9.-]{2,63}$/;

const int = (v: string | undefined, def: number, min: number, max: number) => {
  const n = v === undefined || v.trim() === '' ? NaN : Number(v);
  return Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : def;
};

export function readAssistConfig(env: AssistEnv | undefined): AssistConfig {
  const e = env ?? {};
  const requested = (e.GEMINI_MODE ?? 'OFF').toUpperCase();
  const base: AssistConfig = {
    mode: 'OFF',
    timeoutMs: int(e.GEMINI_TIMEOUT_MS, 2500, 500, 5000),
    dailyBudget: int(e.GEMINI_DAILY_BUDGET, 0, 0, 100_000),
    maxRpm: int(e.GEMINI_MAX_RPM, 0, 0, 1000),
  };
  if (e.GEMINI_ENABLED !== 'true') return { ...base, disabledReason: 'disabled' };
  if (requested !== 'EVAL' && requested !== 'HYBRID') return { ...base, disabledReason: 'mode_off' };
  if (!e.GEMINI_API_KEY) return { ...base, disabledReason: 'missing_key' };
  const model = (e.GEMINI_MODEL ?? '').trim();
  if (!MODEL_RE.test(model)) return { ...base, disabledReason: 'invalid_model' };
  if (requested === 'HYBRID') {
    if (e.GEMINI_USER_TRAFFIC_TERMS_OK !== 'yes') return { ...base, disabledReason: 'terms_not_confirmed' };
    if (base.dailyBudget === 0 || base.maxRpm === 0) return { ...base, disabledReason: 'no_budget' };
  }
  return { ...base, mode: requested, apiKey: e.GEMINI_API_KEY, model };
}
