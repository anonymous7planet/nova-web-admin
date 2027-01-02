/**
 * 팝업·배너 상세 화면 (`/displays/:displayId`, 매니저 이상). 수정과 켜기·끄기는 관리자 이상만 할 수 있다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import {
  DisplayDetailCards,
  DisplayStatusBadge,
  useDisplay,
  VisibilityButton,
} from '@/features/display';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function DisplayDetailPage() {
  const { t } = useTranslation('display');
  const { displayId = '' } = useParams();
  const canEdit = usePermission('display:edit');
  const { data, error, refetch } = useDisplay(displayId);
  // 목록에서 넘어왔으면 그때의 검색 조건으로 돌아간다
  const state = (useLocation().state ?? {}) as { listSearch?: string };

  return (
    <div className="detail-bands flex max-w-6xl flex-col gap-4">
      <Link
        to={{ pathname: '/displays', search: state.listSearch ?? '' }}
        className={buttonVariants({
          variant: 'outline',
          size: 'sm',
          className: 'self-start max-md:h-10',
        })}
      >
        {t('backToList')}
      </Link>
      {data ? (
        <>
          <div className="detail-head flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold break-all">{data.title}</h1>
              <DisplayStatusBadge status={data.status} />
            </div>
          </div>
          <DisplayDetailCards display={data} />
          {canEdit && (
            <div className="flex flex-wrap justify-end gap-2">
              <VisibilityButton display={data} />
              <Link
                to={`/displays/${data.displayId}/edit`}
                state={state}
                className={buttonVariants()}
              >
                {t('action.edit')}
              </Link>
            </div>
          )}
        </>
      ) : error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <Card>
          <SkeletonArea>
            <SkeletonText lines={8} />
          </SkeletonArea>
        </Card>
      )}
    </div>
  );
}
