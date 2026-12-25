/**
 * 로그인 상태 (zustand 전역 상태)
 *
 * 비유: 앱 전체에서 하나만 있는 싱글톤 빈(`@Component`). 어느 컴포넌트에서나 꺼내 쓴다.
 *
 * - `user`: 화면에 보여 줄 사용자 정보. 새로고침해도 유지되도록 localStorage 에 저장한다
 *   (nova-api 재발급 응답에는 사용자 정보가 없기 때문). 토큰은 여기에 넣지 않는다.
 * - `status`
 *   - `checking`: 앱 시작 직후, 로그인 상태 확인 중 (refresh token 으로 재발급 시도)
 *   - `authenticated`: 로그인됨
 *   - `unauthenticated`: 로그인 안 됨
 *
 * @example
 * const user = useAuthStore((s) => s.user);
 * const isLoggedIn = useAuthStore((s) => s.status === 'authenticated');
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_PREFIX } from '@/shared/utils/storage';
import type { AuthUser } from './types';

/** 로그인 화면에서 알려 줄 로그아웃 이유. `idle` 은 오래 쓰지 않아 자동 로그아웃 */
export type SignOutReason = 'idle';

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
  signOutReason: SignOutReason | null;
  /** 로그인 성공 */
  signIn: (user: AuthUser) => void;
  /** 토큰 재발급 성공 (사용자 정보는 저장된 값을 그대로 쓴다) */
  markAuthenticated: () => void;
  /** 로그아웃·세션 만료 */
  signOut: (reason?: SignOutReason) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      status: 'checking',
      signOutReason: null,
      signIn: (user) => set({ user, status: 'authenticated', signOutReason: null }),
      markAuthenticated: () => set({ status: 'authenticated' }),
      signOut: (reason) =>
        set((state) => ({
          user: null,
          status: 'unauthenticated',
          // 로그아웃한 뒤 늦게 온 세션 만료가 이유를 지우지 않게 한다
          signOutReason:
            reason ?? (state.status === 'unauthenticated' ? state.signOutReason : null),
        })),
    }),
    {
      name: `${STORAGE_PREFIX}auth.user`,
      storage: createJSONStorage(() => localStorage),
      // status 는 저장하지 않는다 (앱을 열 때마다 다시 확인)
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
