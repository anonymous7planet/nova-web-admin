/**
 * 홈 화면 (`/`, 로그인 필요)
 *
 * 지금은 로그인 정보만 보여 준다. 통계 API 가 생기면 대시보드로 바꾼다.
 */
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/features/auth';
import { Card } from '@/shared/ui/Card';

export default function HomePage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('home.welcome', { name: user?.name ?? '' })}</h1>
      <Card as="section" title={t('home.account')}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">{t('home.loginId')}</dt>
          <dd>{user?.loginId}</dd>
          <dt className="text-muted-foreground">{t('home.name')}</dt>
          <dd>{user?.name}</dd>
        </dl>
      </Card>
    </div>
  );
}
