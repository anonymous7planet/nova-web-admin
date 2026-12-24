/**
 * 테마를 화면에 계속 맞춰 주는 연결 (앱 시작 때 한 번 호출)
 *
 * - 저장된 값을 바로 적용한다.
 * - 설정에서 값을 바꾸면 다시 적용한다.
 * - "기기 설정 따르기" 일 때 기기의 밝게/어둡게가 바뀌면 따라간다.
 *
 * @example
 * // main.tsx
 * startThemeSync();
 */
import { applyTheme, DARK_MEDIA_QUERY, resolveTheme } from './theme';
import { useThemeStore } from './themeStore';

/** 시작하고, 멈추는 함수를 돌려준다 (테스트에서 정리할 때 쓴다) */
export function startThemeSync(): () => void {
  const media = window.matchMedia?.(DARK_MEDIA_QUERY);
  const sync = () =>
    applyTheme(resolveTheme(useThemeStore.getState().mode, media?.matches ?? false));

  sync();
  const unsubscribe = useThemeStore.subscribe(sync);
  media?.addEventListener('change', sync);

  return () => {
    unsubscribe();
    media?.removeEventListener('change', sync);
  };
}
