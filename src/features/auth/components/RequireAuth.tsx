/**
 * 로그인해야 볼 수 있는 화면을 감싸는 라우트 가드
 * (Spring Security 의 `.authenticated()` 와 같은 역할)
 *
 * - 확인 중: 스피너
 * - 로그인 안 됨: `/login?redirect=원래경로` 로 이동
 *
 * @example
 * { element: <RequireAuth />, children: [{ path: '/settings', element: <SettingsPage /> }] }
 */
import { Navigate, Outlet, useLocation } from 'react-router';
import { PageLoading } from '@/shared/ui/PageLoading';
import { useAuthStore } from '../model/authStore';

export function RequireAuth() {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === 'checking') {
    return <PageLoading />;
  }
  if (status === 'unauthenticated') {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  return <Outlet />;
}
