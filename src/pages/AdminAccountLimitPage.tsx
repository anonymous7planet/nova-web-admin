/**
 * 관리자 인원 제한 화면 (`/admin-account-limit`, 최고관리자 전용)
 */
import { useTranslation } from 'react-i18next';
import { AccountLimitForm, useAccountLimit } from '@/features/admin-account';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function AdminAccountLimitPage() {
  const { t } = useTranslation('adminAccount');
  const { data, error, refetch } = useAccountLimit();

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('limit.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('limit.description')}</p>
      </div>
      {data ? (
        <Card>
          <AccountLimitForm limit={data} />
        </Card>
      ) : error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <Card>
          <SkeletonArea>
            <SkeletonText lines={6} />
          </SkeletonArea>
        </Card>
      )}
    </div>
  );
}
