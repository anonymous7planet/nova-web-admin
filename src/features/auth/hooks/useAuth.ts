/**
 * 로그인·로그아웃 훅 (TanStack Query 의 useMutation 사용)
 *
 * useMutation: 서버 데이터를 바꾸는 요청(POST·PUT·DELETE)을 보내고,
 * 진행 중(isPending)·실패(error) 상태를 자동으로 관리해 준다.
 *
 * @example
 * const login = useLogin();
 * login.mutate({ loginId, password });
 * login.isPending // 요청 중이면 true
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { tokenStore } from '@/shared/auth/tokenStore';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../model/authStore';
import { signInWithResponse } from '../model/signInWithResponse';
import type { AdminLoginRequest } from '../model/types';

export function useLogin() {
  return useMutation({
    mutationFn: (request: AdminLoginRequest) => authApi.login(request),
    onSuccess: signInWithResponse,
    // 입력 오류(violations)는 화면에서 입력칸에 연결하므로 공통 처리기를 건너뛴다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 초기 비밀번호를 새 비밀번호로 바꾸면서 로그인 */
export function useChangePasswordAndLogin() {
  return useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: signInWithResponse,
    gcTime: 0, // 비밀번호가 든 요청을 캐시에 남기지 않는다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 현재 기기 로그아웃. 서버 요청이 실패해도 이 브라우저의 로그인 정보는 지운다 */
export function useLogout() {
  const signOut = useAuthStore((s) => s.signOut);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const refreshToken = tokenStore.getRefreshToken();
      if (refreshToken) await authApi.logout(refreshToken);
    },
    onSettled: () => {
      tokenStore.clear();
      signOut();
      queryClient.clear(); // 이전 사용자의 캐시 데이터 삭제
    },
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 내 비밀번호 변경. 응답의 새 토큰으로 바꿔 로그인을 이어 간다 */
export function useChangeMyPassword() {
  return useMutation({
    mutationFn: authApi.changeMyPassword,
    onSuccess: ({ tokenInfo }) => tokenStore.setTokens(tokenInfo),
    gcTime: 0, // 비밀번호가 든 요청을 캐시에 남기지 않는다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 오래 쓰지 않았을 때의 로그아웃. 서버 응답을 기다리지 않고 화면부터 잠근다 */
export function useIdleLogout() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    const refreshToken = tokenStore.getRefreshToken();
    tokenStore.clear();
    dialog.closeAll(); // 열려 있던 확인창이 로그인 화면에 남지 않게 한다
    useAuthStore.getState().signOut('idle');
    queryClient.clear();
    // 다른 탭이 먼저 로그아웃했으면 토큰이 없다. 실패해도 이 브라우저에서는 이미 로그아웃됐다
    if (refreshToken) authApi.logout(refreshToken).catch(() => {});
  }, [queryClient]);
}
