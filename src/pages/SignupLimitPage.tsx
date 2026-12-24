/**
 * 가입 인원 제한 화면 (`/signup-limit`, 로그인 필요)
 *
 * 성별 정원과 하루 가입자 수를 지금 인원과 함께 보여 주고 바꾼다.
 */
import { useTranslation } from 'react-i18next';
import { SignupLimitForm, useSignupLimit } from '@/features/signup-limit';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function SignupLimitPage() {
  const { t } = useTranslation('signupLimit');
  const { data, error, refetch } = useSignupLimit();

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('description')}</p>
      </div>
      {data ? (
        <Card>
          <SignupLimitForm limit={data} />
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
