/**
 * 신고 상세 화면 (`/reports/:reportId`, 매니저 이상). 접수 상태면 1차 검토, 확정 대기면 2차 확인(관리자 이상)을 한다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import { useAuthStore } from '@/features/auth';
import {
  ConfirmActions,
  ReportDetailCards,
  ReportStatusBadge,
  ReviewActions,
  useReport,
} from '@/features/report';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function ReportDetailPage() {
  const { t } = useTranslation('report');
  const { reportId = '' } = useParams();
  const canReview = usePermission('report:review');
  const myLoginId = useAuthStore((s) => s.user?.loginId);
  const { data, error, refetch } = useReport(reportId);
  // 목록에서 넘어왔으면 그때의 검색 조건으로 돌아간다
  const { listSearch = '' } = (useLocation().state ?? {}) as { listSearch?: string };

  return (
    <div className="detail-bands flex max-w-6xl flex-col gap-4">
      <Link
        to={{ pathname: '/reports', search: listSearch }}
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
          <div className="detail-head flex items-center gap-2">
            <h1 className="text-2xl font-bold">
              {t('detailTitle', { id: data.summary.reportId })}
            </h1>
            <ReportStatusBadge status={data.summary.status} />
          </div>
          <ReportDetailCards report={data} />
          {canReview && data.summary.status === 'RECEIVED' && <ReviewActions report={data} />}
          {data.summary.status === 'REVIEWED' && (
            <ConfirmActions report={data} myLoginId={myLoginId} />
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
