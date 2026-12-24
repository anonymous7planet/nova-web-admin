import { applyTheme, isThemeMode, resolveTheme } from './theme';
import { startThemeSync } from './themeSync';
import { useThemeStore } from './themeStore';

describe('resolveTheme', () => {
  it.each([
    ['light', false, 'light'],
    ['light', true, 'light'],
    ['dark', false, 'dark'],
    ['system', false, 'light'],
    ['system', true, 'dark'],
  ] as const)('%s + 기기 어둡게 %s → %s', (mode, systemDark, expected) => {
    expect(resolveTheme(mode, systemDark)).toBe(expected);
  });
});

describe('applyTheme', () => {
  it('<html> 에 dark 클래스와 color-scheme 을 맞춘다', () => {
    const root = document.createElement('html');
    applyTheme('dark', root);
    expect(root).toHaveClass('dark');
    expect(root.style.colorScheme).toBe('dark');

    applyTheme('light', root);
    expect(root).not.toHaveClass('dark');
    expect(root.style.colorScheme).toBe('light');
  });
});

describe('isThemeMode', () => {
  it('세 값만 테마 모드로 본다', () => {
    expect(isThemeMode('system')).toBe(true);
    expect(isThemeMode('blue')).toBe(false);
    expect(isThemeMode(undefined)).toBe(false);
  });
});

describe('startThemeSync', () => {
  // 기기 설정(prefers-color-scheme)을 흉내 낸다
  let systemDark = false;
  const listeners = new Set<() => void>();
  beforeEach(() => {
    systemDark = false;
    listeners.clear();
    vi.stubGlobal('matchMedia', (query: string) => ({
      media: query,
      get matches() {
        return systemDark;
      },
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    }));
    useThemeStore.setState({ mode: 'system' });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.classList.remove('dark');
  });

  it('"기기 설정 따르기" 면 기기의 밝게/어둡게 변경을 따라간다', () => {
    const stop = startThemeSync();
    expect(document.documentElement).not.toHaveClass('dark');

    systemDark = true;
    listeners.forEach((fn) => fn());
    expect(document.documentElement).toHaveClass('dark');

    // 직접 "밝게" 를 고르면 기기 설정과 상관없이 밝게
    useThemeStore.getState().setMode('light');
    expect(document.documentElement).not.toHaveClass('dark');

    stop();
    expect(listeners.size).toBe(0);
  });
});
