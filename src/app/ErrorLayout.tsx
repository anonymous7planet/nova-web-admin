/** 오류 화면의 틀: 로그인했으면 메뉴를 그대로 보여 주고, 아니면 메뉴 없이 */
import { IdleTimeout, useAuthStore } from '@/features/auth';
import { PageLoading } from '@/shared/ui/PageLoading';
import { AdminLayout } from './AdminLayout';
import { PlainLayout } from './PlainLayout';

export function ErrorLayout() {
  const status = useAuthStore((s) => s.status);
  // 로그인 상태를 확인하는 동안 틀을 정하지 않는다 (틀이 바뀌면 화면이 다시 그려진다)
  if (status === 'checking') return <PageLoading />;
  if (status !== 'authenticated') return <PlainLayout />;
  return (
    <IdleTimeout>
      <AdminLayout />
    </IdleTimeout>
  );
}
