/**
 * 남은 초를 1초마다 줄여 보여 주는 타이머 (예: 인증번호 남은 시간, "60초 뒤 다시 받기")
 *
 * - 끝나는 시각을 기억해서 계산하므로, 탭이 잠깐 멈췄다 돌아와도 시간이 밀리지 않는다.
 * - 0초가 되면 저절로 멈춘다.
 *
 * @example
 * const resend = useCountdown(60);           // 화면이 열리자마자 60초 시작
 * <Button disabled={resend.isRunning}>
 *   {resend.isRunning ? `${resend.remaining}초 뒤 다시 받기` : '다시 받기'}
 * </Button>
 * resend.start(60);                          // 다시 60초부터
 * formatCountdown(resend.remaining);         // '0:59'
 */
import { useCallback, useEffect, useState } from 'react';

/** 화면을 다시 그리는 간격 (ms). 1초보다 짧게 둬서 초가 건너뛰지 않게 한다 */
const TICK_MS = 250;

const secondsLeft = (endAt: number | null, now: number) =>
  endAt === null ? 0 : Math.max(0, Math.ceil((endAt - now) / 1000));

export function useCountdown(initialSeconds = 0) {
  const [endAt, setEndAt] = useState<number | null>(() =>
    initialSeconds > 0 ? Date.now() + initialSeconds * 1000 : null,
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endAt === null) return undefined;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endAt) clearInterval(timer);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [endAt]);

  /** `seconds` 초부터 다시 센다 */
  const start = useCallback((seconds: number) => {
    const current = Date.now();
    setNow(current);
    setEndAt(seconds > 0 ? current + seconds * 1000 : null);
  }, []);

  /** 멈추고 0초로 만든다 */
  const stop = useCallback(() => setEndAt(null), []);

  const remaining = secondsLeft(endAt, now);
  return { remaining, isRunning: remaining > 0, start, stop };
}

/**
 * 초를 `분:초` 로 바꾼다
 *
 * @example
 * formatCountdown(300); // '5:00'
 * formatCountdown(9);   // '0:09'
 */
export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}
