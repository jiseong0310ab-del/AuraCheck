/**
 * 결과 URL 만들기 / 해석하기 (DB 대신 URL 에 결과를 싣는다)
 *
 *   /result/{username}                   → 아이디 모드 (해시로 유형 결정)
 *   /result/{username}?t=37&e=brag.link  → 텍스트 분석 결과
 *        t = 유형 번호 (1~100)
 *        e = 감지된 신호 키 (점으로 구분, 최대 3개)
 *
 * 입력한 바이오/트윗 원문은 URL 에도, 서버에도 남기지 않는다.
 */
import { isFeatureKey, type FeatureKey } from '../data/keywords';
import type { Locale } from './locale';
import { TYPE_COUNT } from '../data/types';

const EVIDENCE_SEPARATOR = '.';
const MAX_EVIDENCE = 3;

export function buildResultPath(
  username: string,
  result?: { typeId: number; evidence: FeatureKey[]; mode: 'text' | 'username' },
): string {
  const path = `/result/${encodeURIComponent(username)}`;
  if (!result || result.mode === 'username') return path;

  const params = new URLSearchParams({ t: String(result.typeId) });
  if (result.evidence.length > 0) {
    params.set('e', result.evidence.slice(0, MAX_EVIDENCE).join(EVIDENCE_SEPARATOR));
  }
  return `${path}?${params.toString()}`;
}

export interface ParsedResultParams {
  /** 유효한 t 가 있으면 유형 번호, 없으면 undefined (→ 아이디 모드) */
  typeId?: number;
  evidence: FeatureKey[];
}

/** 쿼리 파라미터 검증. 이상한 값은 조용히 버린다. */
export function parseResultParams(t: string | undefined, e: string | undefined): ParsedResultParams {
  const n = t !== undefined && /^\d{1,3}$/.test(t) ? Number(t) : NaN;
  const typeId = Number.isInteger(n) && n >= 1 && n <= TYPE_COUNT ? n : undefined;

  const evidence = typeId === undefined || !e
    ? []
    : [...new Set(e.split(EVIDENCE_SEPARATOR))].filter(isFeatureKey).slice(0, MAX_EVIDENCE);

  return { typeId, evidence };
}

/** Public card links carry no handle or original writing. Evidence is private to the immediate result view. */
export function cardPath(typeId: number, mode: 'text' | 'username', locale: Locale, evidence: FeatureKey[] = []) {
  const query = new URLSearchParams({ t: String(typeId) });
  if (mode === 'username') query.set('m', 'draw');
  if (locale !== 'ko') query.set('lang', locale);
  if (mode === 'text' && evidence.length) query.set('e', evidence.slice(0, MAX_EVIDENCE).join(EVIDENCE_SEPARATOR));
  return '/result/card?' + query.toString();
}
