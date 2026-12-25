/**
 * 로그인 응답(토큰 + 관리자 정보)으로 로그인 상태를 만든다.
 *
 * - 토큰: `tokenStore` (access 는 메모리, refresh 는 localStorage)
 * - 관리자 정보: `useAuthStore`
 */
import { tokenStore } from '@/shared/auth/tokenStore';
import { useAuthStore } from './authStore';
import { markActive } from './idle';
import type { AdminLoginResponse } from './types';

export function signInWithResponse({ tokenInfo, ...user }: AdminLoginResponse): void {
  // 지난번에 쓴 시각이 남아 있으면 로그인하자마자 자동 로그아웃된다
  markActive();
  tokenStore.setTokens(tokenInfo);
  useAuthStore.getState().signIn(user);
}
