/**
 * 화면 테마 상태 (이 기기에 저장)
 *
 * @example
 * const mode = useThemeStore((s) => s.mode);
 * useThemeStore.getState().setMode('dark');
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_PREFIX } from '@/shared/utils/storage';
import { isThemeMode, type ThemeMode } from './theme';

/** 저장 키. `public/theme-init.js` 와 같아야 한다 */
export const THEME_STORAGE_KEY = `${STORAGE_PREFIX}settings.theme`;

interface ThemeState {
  /** 처음에는 기기 설정을 따른다 */
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'system',
      setMode: (mode) => set({ mode }),
    }),
    {
      name: THEME_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ mode }) => ({ mode }),
      // 저장 값이 깨졌으면 기본값(기기 설정)으로
      merge: (persisted, current) => {
        const mode = (persisted as { mode?: unknown } | undefined)?.mode;
        return { ...current, mode: isThemeMode(mode) ? mode : current.mode };
      },
    },
  ),
);
