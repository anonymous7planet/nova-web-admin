/**
 * 공지사항 상세 화면 (`/notices/:noticeId`, 매니저 이상). 수정과 숨김·공개는 관리자 이상만 할 수 있다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import {
  NoticeDetailCards,
  NoticeStatusBadge,
  useNotice,
  VisibilityButton,
} from '@/features/notice';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function NoticeDetailPage() {
  const { t } = useTranslation('notice');
  const { noticeId = '' } = useParams();
  const canEdit = usePermission('notice:edit');
  const { data, error, refetch } = useNotice(noticeId);
  // 목록에서 넘어왔으면 그때의 검색 조건으로 돌아간다
  const state = (useLocation().state ?? {}) as { listSearch?: string };

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <Link
        to={{ pathname: '/notices', search: state.listSearch ?? '' }}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold break-all">{data.title}</h1>
              <NoticeStatusBadge status={data.status} />
            </div>
            {canEdit && (
              <div className="flex gap-2">
                <VisibilityButton notice={data} />
                <Link
                  to={`/notices/${data.noticeId}/edit`}
                  state={state}
                  className={buttonVariants()}
                >
                  {t('action.edit')}
                </Link>
              </div>
            )}
          </div>
          <NoticeDetailCards notice={data} />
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
