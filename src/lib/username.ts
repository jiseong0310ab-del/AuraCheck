/**
 * 트위터(X) 아이디 정규화
 *
 * 허용 입력 예시 → 결과
 *   'elonmusk'                         → 'elonmusk'
 *   '@elonmusk'                        → 'elonmusk'
 *   'https://x.com/elonmusk'           → 'elonmusk'
 *   'twitter.com/elonmusk/status/123'  → 'elonmusk'
 *   '한글아이디' / 16자 이상           → null (트위터 규칙상 불가능)
 */

/** 아이디 없이 텍스트만 넣었을 때 쓰는 경로/표시용 이름 */
export const ANONYMOUS_HANDLE = 'anonymous';

/** 트위터 핸들 규칙: 영문/숫자/밑줄, 1~15자 */
const HANDLE_RE = /^[A-Za-z0-9_]{1,15}$/;

/** x.com / twitter.com 프로필 URL 안의 핸들 */
const PROFILE_URL_RE = /(?:^|\/\/|\.)(?:twitter|x)\.com\/@?([A-Za-z0-9_]{1,15})(?:[/?#]|$)/i;

/** 프로필이 아닌 x.com 경로 (URL 에서 핸들로 오인하면 안 되는 것들) */
const RESERVED_PATHS = new Set(['home', 'i', 'search', 'explore', 'settings', 'intent', 'share', 'messages', 'notifications']);

/**
 * 입력값에서 핸들을 뽑아낸다.
 * @returns 유효한 핸들 / 유효하지 않으면 null
 */
export function normalizeUsername(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let s = raw.trim();
  if (!s) return null;

  const fromUrl = s.match(PROFILE_URL_RE)?.[1];
  if (fromUrl) {
    if (RESERVED_PATHS.has(fromUrl.toLowerCase())) return null;
    s = fromUrl;
  }

  s = s.replace(/^@+/, '');
  return HANDLE_RE.test(s) ? s : null;
}
