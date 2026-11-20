// 동시 실행 개수·요청 속도를 제한하고 429(한도 초과)를 재시도하는 도구. (Podo Speak 임포터와 같은 규칙)

// 요청 시작 간격을 최소 minIntervalMs 로 벌려 분당 요청 수(RPM)를 지킨다
export class RateLimiter {
  private nextSlot = 0;
  constructor(private readonly minIntervalMs: number) {}

  // 다음 허용 시각까지 기다린다 (동시 호출도 순서대로 벌어지게 슬롯을 먼저 잡는다)
  async acquire(): Promise<void> {
    const now = Date.now();
    const slot = Math.max(now, this.nextSlot);
    this.nextSlot = slot + this.minIntervalMs;
    if (slot > now) await new Promise((r) => setTimeout(r, slot - now));
  }
}

// 일일 한도처럼 몇 시간짜리 대기는 기다리지 않고 바로 알린다
export const MAX_RETRY_WAIT_MS = 90_000;

// 429 면 서버가 알려준 재시도 대기시간(ms)을 뽑는다. 아니면 null
function retryDelayMs(err: unknown): number | null {
  const msg = String((err as any)?.message ?? err);
  if (!/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) return null;
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(msg) ?? /retry in (\d+(?:\.\d+)?)s/i.exec(msg);
  return Math.ceil((m ? parseFloat(m[1]) : 10) * 1000) + 500;
}

// 일일 한도 소진인지 (그날은 더 보내도 전부 실패하므로 멈춰야 한다)
export function isDailyQuotaError(err: unknown): boolean {
  return /per_?day/i.test(String((err as any)?.message ?? err));
}

// 한도 초과(429)면 기다렸다 다시 시도한다. 그 밖의 오류는 바로 올린다
export async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 5, onRetry?: (waitMs: number, attempt: number) => void): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (e) {
      const delay = retryDelayMs(e);
      if (delay == null || delay > MAX_RETRY_WAIT_MS || ++attempt >= maxAttempts) throw e;
      const wait = Math.min(delay * attempt, MAX_RETRY_WAIT_MS);
      onRetry?.(wait, attempt);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

// items 를 최대 limit 개씩 동시에 처리하고 입력 순서대로 결과를 돌려준다
export async function pMap<T, R>(items: T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

// 제공자의 원문 오류를 할 수 있는 행동으로 바꿔 알린다
export function friendlyTtsError(e: unknown): Error {
  const msg = String((e as any)?.message ?? e);
  if (!/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) return new Error(msg.slice(0, 300));
  const perDay = /per_day/i.test(msg);
  return new Error(`TTS ${perDay ? '일일' : '분당'} 한도를 모두 썼습니다. 잠시 뒤 다시 시도하세요. (AI Studio 키라면 GEMINI_BACKEND=vertex 로 바꾸면 한도가 넉넉합니다)`);
}
