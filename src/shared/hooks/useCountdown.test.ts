import { act, renderHook } from '@testing-library/react';
import { formatCountdown, useCountdown } from './useCountdown';

describe('useCountdown', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('처음 초를 주면 바로 시작해서 1초마다 줄고 0초에 멈춘다', () => {
    const { result } = renderHook(() => useCountdown(3));
    expect(result.current.remaining).toBe(3);
    expect(result.current.isRunning).toBe(true);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.remaining).toBe(2);

    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.remaining).toBe(0);
    expect(result.current.isRunning).toBe(false);
  });

  it('처음 초가 없으면 멈춘 상태이고 start 로 시작한다', () => {
    const { result } = renderHook(() => useCountdown());
    expect(result.current.isRunning).toBe(false);

    act(() => result.current.start(60));
    expect(result.current.remaining).toBe(60);

    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current.remaining).toBe(50);
  });

  it('start 는 처음부터 다시 세고, stop 은 0초로 만든다', () => {
    const { result } = renderHook(() => useCountdown(10));
    act(() => vi.advanceTimersByTime(4000));
    expect(result.current.remaining).toBe(6);

    act(() => result.current.start(10));
    expect(result.current.remaining).toBe(10);

    act(() => result.current.stop());
    expect(result.current.remaining).toBe(0);
    expect(result.current.isRunning).toBe(false);
  });
});

describe('formatCountdown', () => {
  it('분:초 로 바꾼다', () => {
    expect(formatCountdown(300)).toBe('5:00');
    expect(formatCountdown(65)).toBe('1:05');
    expect(formatCountdown(9)).toBe('0:09');
    expect(formatCountdown(0)).toBe('0:00');
    expect(formatCountdown(-3)).toBe('0:00');
  });
});
