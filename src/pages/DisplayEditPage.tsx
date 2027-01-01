/**
 * 팝업·배너 수정 화면 (`/displays/:displayId/edit`, 관리자 이상)
 */
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router';
import { DisplayForm, DisplayStatusBadge, useDisplay } from '@/features/display';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function DisplayEditPage() {
  const { t } = useTranslation('display');
  const { displayId = '' } = useParams();
  const navigate = useNavigate();
  // 목록의 검색 조건을 상세 화면에 돌려준다
  const { state } = useLocation();
  const { data, error, refetch, isFetchedAfterMount } = useDisplay(displayId);
  const back = () => void navigate(`/displays/${displayId}`, { state, replace: true });

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    // 통째로 저장하므로, 기억해 둔 옛 값이 아니라 방금 받은 값으로 폼을 채운다
    if (!data || !isFetchedAfterMount) {
      return (
        <Card>
          <SkeletonArea>
            <SkeletonText lines={8} />
          </SkeletonArea>
        </Card>
      );
    }
    return <DisplayForm display={data} onDone={back} onCancel={back} />;
  };

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="page-header">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">{t('form.editTitle')}</h1>
          {data && <DisplayStatusBadge status={data.status} />}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{t('form.editHint')}</p>
      </div>
      {content()}
    </div>
  );
}
