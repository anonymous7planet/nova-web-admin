/**
 * CSS 미디어 쿼리 결과를 돌려준다. 화면 크기에 따라 다른 컴포넌트를 그릴 때 쓴다.
 * (단순 스타일 차이는 Tailwind 의 `md:` 같은 접두사를 쓴다)
 *
 * @example
 * const isMobile = useMediaQuery('(max-width: 767px)');
 */
import { useSyncExternalStore } from 'react';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia?.(query);
      mql?.addEventListener('change', onChange);
      return () => mql?.removeEventListener('change', onChange);
    },
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
}
