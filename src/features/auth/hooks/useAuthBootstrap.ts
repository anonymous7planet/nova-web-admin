/**
 * 앱을 열 때 로그인 상태를 복원한다.
 *
 * access token 은 메모리에만 있어 새로고침하면 사라진다.
 * 그래서 refresh token 이 남아 있으면 한 번 재발급을 시도한다.
 *
 * 1. refresh token 없음 → 로그인 안 됨
 * 2. 재발급 성공 → 로그인됨
 * 3. 재발급 실패 → 토큰 지우고 로그인 안 됨
 */
import { useEffect } from 'react';
import { refreshTokens } from '@/shared/auth/tokenRefresher';
import { tokenStore } from '@/shared/auth/tokenStore';
import { useAuthStore } from '../model/authStore';

export function useAuthBootstrap() {
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    if (status !== 'checking') return;
    const { markAuthenticated, signOut } = useAuthStore.getState();

    if (!tokenStore.getRefreshToken()) {
      signOut();
      return;
    }
    refreshTokens()
      .then(() => markAuthenticated())
      .catch(() => {
        tokenStore.clear();
        signOut();
      });
  }, [status]);

  return status;
}
