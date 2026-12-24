/**
 * 로그인 응답(토큰 + 관리자 정보)으로 로그인 상태를 만든다.
 *
 * - 토큰: `tokenStore` (access 는 메모리, refresh 는 localStorage)
 * - 관리자 정보: `useAuthStore`
 */
import { tokenStore } from '@/shared/auth/tokenStore';
import { useAuthStore } from './authStore';
import type { AdminLoginResponse } from './types';

export function signInWithResponse({ tokenInfo, ...user }: AdminLoginResponse): void {
  tokenStore.setTokens(tokenInfo);
  useAuthStore.getState().signIn(user);
}
