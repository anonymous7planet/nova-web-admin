/**
 * 문의 상세 화면 (`/inquiries/:inquiryId`, 매니저 이상). 답변 전이면 답변을 보낸다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import {
  AnswerForm,
  InquiryDetailCards,
  InquiryStatusBadges,
  useAnswerInquiry,
  useInquiry,
} from '@/features/inquiry';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function InquiryDetailPage() {
  const { t } = useTranslation('inquiry');
  const { inquiryId = '' } = useParams();
  const canAnswer = usePermission('inquiry:answer');
  const { data, error, refetch } = useInquiry(inquiryId);
  const send = useAnswerInquiry();
  const summary = data?.inquiry.summary;
  // 목록에서 넘어왔으면 그때의 검색 조건으로 돌아간다
  const { listSearch = '' } = (useLocation().state ?? {}) as { listSearch?: string };

  return (
    <div className="detail-bands flex max-w-6xl flex-col gap-4">
      <Link
        to={{ pathname: '/inquiries', search: listSearch }}
        className={buttonVariants({
          variant: 'outline',
          size: 'sm',
          className: 'self-start max-md:h-10',
        })}
      >
        {t('backToList')}
      </Link>
      {data && summary ? (
        <>
          <div className="detail-head flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{t('detailTitle', { id: summary.inquiryId })}</h1>
            <InquiryStatusBadges status={summary.status} overdue={data.overdue} />
          </div>
          <InquiryDetailCards detail={data} />
          {canAnswer && summary.status === 'RECEIVED' && (
            <AnswerForm
              key={summary.inquiryId}
              guide={t('answer.guide')}
              onSend={(answer) => send.mutateAsync({ inquiryId: summary.inquiryId, answer })}
            />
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
