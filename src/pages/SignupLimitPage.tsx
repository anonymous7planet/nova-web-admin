/**
 * 가입 인원 제한 화면 (`/signup-limit`, 로그인 필요)
 *
 * 성별 정원과 하루 가입자 수를 지금 인원과 함께 보여 주고 바꾼다. 가입 승인제도 여기서 켜고 끈다. 변경 권한이 없으면 조회만 된다.
 */
import { useTranslation } from 'react-i18next';
import {
  SignupApprovalCard,
  SignupLimitForm,
  SignupLimitView,
  useSignupLimit,
} from '@/features/signup-limit';
import { usePermission } from '@/shared/auth/usePermission';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function SignupLimitPage() {
  const { t } = useTranslation('signupLimit');
  const canEdit = usePermission('signupLimit:edit');
  const { data, error, refetch } = useSignupLimit();

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t(canEdit ? 'description' : 'readOnly')}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{t('countGuide')}</p>
      </div>
      {data ? (
        <Card>{canEdit ? <SignupLimitForm limit={data} /> : <SignupLimitView limit={data} />}</Card>
      ) : error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <Card>
          <SkeletonArea>
            <SkeletonText lines={6} />
          </SkeletonArea>
        </Card>
      )}
      <SignupApprovalCard canEdit={canEdit} />
    </div>
  );
}
