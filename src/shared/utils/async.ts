/**
 * 비동기·타이밍 유틸
 */

/**
 * 정해진 시간(ms)만큼 기다린다.
 *
 * @example await sleep(1000);
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 취소 함수가 붙은 함수 */
// eslint-disable-next-line typescript/no-explicit-any -- 함수 인자 타입을 그대로 살리기 위함
export type Cancelable<F extends (...args: any[]) => void> = F & { cancel: () => void };

/**
 * 마지막 호출 후 `wait` ms 동안 다시 불리지 않을 때 한 번만 실행한다.
 * (검색어 입력처럼 연달아 일어나는 이벤트에 쓴다. 컴포넌트에서는 `useDebounce` 훅을 권장)
 *
 * @example const search = debounce((q: string) => fetchList(q), 300);
 */
export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  wait: number,
): Cancelable<(...args: A) => void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const debounced = (...args: A) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

/**
 * `wait` ms 에 최대 한 번만 실행한다. (스크롤·창 크기 변경 이벤트에 쓴다)
 *
 * @example window.addEventListener('scroll', throttle(onScroll, 200));
 */
export function throttle<A extends unknown[]>(
  fn: (...args: A) => void,
  wait: number,
): Cancelable<(...args: A) => void> {
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** 대기 중에 들어온 마지막 인자 (대기가 끝나면 이 값으로 실행한다) */
  let pendingArgs: A | undefined;
  const throttled = (...args: A) => {
    const now = Date.now();
    const remaining = wait - (now - last);
    if (remaining <= 0) {
      clearTimeout(timer);
      timer = undefined;
      last = now;
      fn(...args);
      return;
    }
    pendingArgs = args;
    timer ??= setTimeout(() => {
      last = Date.now();
      timer = undefined;
      const latest = pendingArgs;
      pendingArgs = undefined;
      if (latest) fn(...latest);
    }, remaining);
  };
  throttled.cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    pendingArgs = undefined;
  };
  return throttled;
}

export interface RetryOptions {
  /** 최대 시도 횟수 (첫 시도 포함). 기본 3 */
  attempts?: number;
  /** 첫 대기 시간(ms). 시도할 때마다 2배로 늘어난다. 기본 500 */
  delay?: number;
  /** 다시 시도할 오류인지 판단한다. 기본: 모든 오류 */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
}

/**
 * 실패하면 잠시 기다렸다가 다시 시도한다 (대기 시간 500ms → 1s → 2s …).
 * API 요청 재시도는 TanStack Query 의 `retry` 옵션을 먼저 고려한다.
 *
 * @example const data = await retry(() => loadConfig(), { attempts: 3 });
 */
export async function retry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const { attempts = 3, delay = 500, shouldRetry = () => true } = options;
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === attempts || !shouldRetry(error, attempt)) break;
      await sleep(delay * 2 ** (attempt - 1));
    }
  }
  throw lastError;
}
