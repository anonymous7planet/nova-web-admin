/**
 * 모든 화면의 바깥 틀 (화면 모양 없음)
 *
 * - 앱 시작 시 로그인 상태 복원 (`useAuthBootstrap`)
 * - 브라우저 탭 제목 (`usePageTitle`)
 * - 전역 이벤트 처리: 세션 만료 → 로그인 화면, PAGE 오류 → 오류 화면
 */
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { useAuthBootstrap, useAuthStore } from '@/features/auth';
import { eventBus } from '@/shared/lib/eventBus';
import { usePageTitle } from './usePageTitle';

export function RootLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  useAuthBootstrap();
  usePageTitle();

  useEffect(() => {
    const offExpired = eventBus.on('auth:sessionExpired', () => {
      useAuthStore.getState().signOut();
      queryClient.clear(); // 이전 관리자의 캐시 삭제
      void navigate('/login', { replace: true });
    });
    const offPage = eventBus.on('error:page', (payload) => {
      void navigate('/error', { state: payload });
    });
    return () => {
      offExpired();
      offPage();
    };
  }, [navigate, queryClient]);

  return <Outlet />;
}
