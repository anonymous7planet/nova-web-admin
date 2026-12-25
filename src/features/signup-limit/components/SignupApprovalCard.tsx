/**
 * 가입 승인제 카드. 바꿀 수 있으면 스위치를, 아니면 지금 상태만 보여 준다.
 *
 * @example <SignupApprovalCard canEdit={canEdit} />
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { Switch } from '@/shared/ui/Switch';
import { useSignupApproval, useUpdateSignupApproval } from '../hooks/useSignupApproval';

export function SignupApprovalCard({ canEdit }: { canEdit: boolean }) {
  const { t } = useTranslation('signupLimit');
  const { data, error, refetch } = useSignupApproval();
  const update = useUpdateSignupApproval();

  const change = async (required: boolean) => {
    const action = required ? 'on' : 'off';
    const confirmed = await dialog.confirm({
      title: t(`approval.${action}.title`),
      message: t(`approval.${action}.message`),
      confirmText: t(`approval.${action}.action`),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 주고, 스위치는 서버 값 그대로 남는다
    update.mutate({ required }, { onSuccess: () => toast.success(t(`approval.${action}.done`)) });
  };

  const content = () => {
    if (error && !data) {
      return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    }
    if (!data) {
      return (
        <SkeletonArea>
          <SkeletonText lines={2} />
        </SkeletonArea>
      );
    }
    return (
      <div className="flex flex-col gap-3">
        {canEdit ? (
          <Switch
            label={t('approval.use')}
            description={t('approval.useHint')}
            checked={data.required}
            disabled={update.isPending}
            onCheckedChange={(required) => void change(required)}
          />
        ) : (
          <p className="flex items-center gap-2">
            {t('approval.use')}
            <Badge variant={data.required ? 'success' : 'neutral'}>
              {t(data.required ? 'approval.isOn' : 'approval.isOff')}
            </Badge>
          </p>
        )}
        <Link
          to="/members?approval=WAITING"
          className="self-start py-2 text-primary underline-offset-2 hover:underline"
        >
          {t('approval.waiting')}
        </Link>
      </div>
    );
  };

  return (
    <Card as="section" title={t('approval.title')} description={t('approval.description')}>
      {content()}
    </Card>
  );
}
