/**
 * 결정적(deterministic) 해시 유틸
 *
 * DB 없이 "같은 입력 → 항상 같은 결과"를 보장하려고 쓴다.
 * 암호학적 용도가 아니므로 가벼운 FNV-1a + murmur3 finalizer 조합이면 충분하다.
 */

/** FNV-1a 32bit */
export function fnv1a(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** murmur3 fmix32: 비슷한 입력('seed:1', 'seed:2')도 결과가 고르게 퍼지도록 섞어준다. */
function fmix32(h: number): number {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** 문자열 → 0 이상 2^32 미만 정수 */
export function hash32(input: string): number {
  return fmix32(fnv1a(input));
}

/** 문자열 → [0, 1) 실수 */
export function hashUnit(input: string): number {
  return hash32(input) / 0x1_0000_0000;
}
