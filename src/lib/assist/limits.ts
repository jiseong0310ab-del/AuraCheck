/**
 * 호출 한도·차단기 (Gemini 기능만 끄고 서비스는 계속 돈다)
 *
 * 중요: 아래 카운터는 Workers isolate 하나의 메모리에만 있다. Cloudflare 는 요청을 여러 isolate·지역에 나눠
 * 처리하므로 전역 사용량을 정확히 세지 못한다. 그래서
 *   - isolate 별 한도는 전역 한도보다 훨씬 낮게 잡는 보수적 장치로만 쓰고,
 *   - 실제 사용자 트래픽(HYBRID)을 켜려면 UsageStore 를 Durable Object 같은 중앙 저장소로 바꿔야 한다.
 * docs/upgrade/03-gemini-assist.md 의 비교표 참고. 여러 키·계정으로 제공자 한도를 우회하지 않는다.
 */

/** 일일·분당 사용량 저장소. 기본은 isolate 메모리. 중앙화하려면 같은 인터페이스로 바꾼다. */
export interface UsageStore {
  /** 이번 분·이번 날짜(태평양 시간, 제공자 일일 한도 기준) 사용량을 1 늘리고 늘린 뒤 값을 돌려준다 */
  take(now: number): Promise<{ minute: number; day: number }>;
}

/** 제공자 일일 한도는 태평양 시간 자정에 초기화된다(공식 rate-limits 문서) */
export function pacificDayKey(now: number): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export class MemoryUsageStore implements UsageStore {
  private minuteKey = -1;
  private minuteCount = 0;
  private dayKey = '';
  private dayCount = 0;
  async take(now: number) {
    const m = Math.floor(now / 60_000);
    if (m !== this.minuteKey) { this.minuteKey = m; this.minuteCount = 0; }
    const d = pacificDayKey(now);
    if (d !== this.dayKey) { this.dayKey = d; this.dayCount = 0; }
    this.minuteCount++;
    this.dayCount++;
    return { minute: this.minuteCount, day: this.dayCount };
  }
}

/** 연속 실패가 쌓이면 일정 시간 호출을 멈춘다. 429·인증 오류는 더 오래 멈춘다. */
export class CircuitBreaker {
  private failures = 0;
  private openUntil = 0;
  constructor(private threshold = 3, private cooldownMs = 60_000) {}
  isOpen(now: number) { return now < this.openUntil; }
  success() { this.failures = 0; }
  failure(now: number, severe = false) {
    this.failures++;
    if (severe) this.openUntil = now + this.cooldownMs * 10;
    else if (this.failures >= this.threshold) { this.openUntil = now + this.cooldownMs; this.failures = 0; }
  }
}

export class ConcurrencyGate {
  private active = 0;
  constructor(private max = 2) {}
  tryEnter() { if (this.active >= this.max) return false; this.active++; return true; }
  leave() { this.active = Math.max(0, this.active - 1); }
}
