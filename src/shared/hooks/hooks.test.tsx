import { act, renderHook } from '@testing-library/react';
import { localStore } from '@/shared/utils/storage';
import { useDebounce } from './useDebounce';
import { useFormatter } from './useFormatter';
import { useLocalStorage } from './useLocalStorage';
import { useToggle } from './useToggle';
import { changeLanguage } from '@/shared/i18n';

describe('공통 훅', () => {
  afterEach(() => vi.useRealTimers());

  it('useDebounce: 시간이 지나야 값이 바뀐다', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), {
      initialProps: { v: 'a' },
    });
    rerender({ v: 'ab' });
    expect(result.current).toBe('a');
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe('ab');
  });

  it('useToggle', () => {
    const { result } = renderHook(() => useToggle());
    act(() => result.current[1].toggle());
    expect(result.current[0]).toBe(true);
    act(() => result.current[1].off());
    expect(result.current[0]).toBe(false);
  });

  it('useLocalStorage: 저장하고 다시 읽는다', () => {
    const { result } = renderHook(() => useLocalStorage('view', 'list'));
    act(() => result.current[1]('grid'));
    expect(result.current[0]).toBe('grid');
    expect(localStore.get('view')).toBe('grid');
  });

  it('useFormatter: 현재 언어로 표시한다', async () => {
    const { result } = renderHook(() => useFormatter());
    expect(result.current.locale).toBe('ko-KR');
    await act(() => changeLanguage('en'));
    expect(result.current.locale).toBe('en-US');
    expect(result.current.currency(9.9, 'USD')).toBe('$9.90');
  });
});
