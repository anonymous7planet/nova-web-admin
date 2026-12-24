/**
 * 화면 테마 (밝게 / 어둡게 / 기기 설정 따르기)
 *
 * - 고른 값은 이 기기(localStorage)에 저장한다 (`themeStore.ts`).
 * - 실제 적용은 `<html>` 에 `dark` 클래스를 붙이고 떼는 방식이다 (Tailwind `dark:` 와 `index.css` 토큰).
 * - 첫 화면 깜빡임 방지: `public/theme-init.js` 가 앱보다 먼저 같은 저장 값을 읽어 적용한다.
 *   저장 키·값 형식을 바꾸면 그 파일도 함께 고친다.
 *
 * @example
 * resolveTheme('system', true)   // 'dark'
 * applyTheme('dark')             // <html class="dark" style="color-scheme: dark">
 */

/** 사용자가 고르는 값 */
export type ThemeMode = 'light' | 'dark' | 'system';
/** 실제로 적용되는 값 */
export type ResolvedTheme = 'light' | 'dark';

export const THEME_MODES: readonly ThemeMode[] = ['light', 'dark', 'system'];

/** 기기가 어두운 모드인지 알려 주는 미디어 쿼리 */
export const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

/** 기기가 지금 어두운 모드인지 */
export function prefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.(DARK_MEDIA_QUERY).matches === true;
}

/** 고른 값과 기기 설정으로 실제 테마를 정한다 */
export function resolveTheme(mode: ThemeMode, systemDark: boolean = prefersDark()): ResolvedTheme {
  if (mode === 'system') return systemDark ? 'dark' : 'light';
  return mode;
}

/** `<html>` 에 테마를 적용한다 (dark 클래스 + 브라우저 기본 UI 색인 color-scheme) */
export function applyTheme(theme: ResolvedTheme, root: HTMLElement = document.documentElement) {
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

/** 값이 테마 모드인지 (저장 값이 깨졌을 때 대비) */
export function isThemeMode(value: unknown): value is ThemeMode {
  return THEME_MODES.includes(value as ThemeMode);
}
