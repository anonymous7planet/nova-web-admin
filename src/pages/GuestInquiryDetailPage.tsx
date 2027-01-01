/**
 * 비회원 문의 상세 화면 (`/guest-inquiries/:inquiryId`, 매니저 이상). 답변 전이면 답변을 보낸다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import {
  AnswerForm,
  GuestInquiryDetailCards,
  InquiryStatusBadges,
  useAnswerGuestInquiry,
  useGuestInquiry,
} from '@/features/inquiry';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function GuestInquiryDetailPage() {
  const { t } = useTranslation('inquiry');
  const { inquiryId = '' } = useParams();
  const canAnswer = usePermission('inquiry:answer');
  const { data, error, refetch } = useGuestInquiry(inquiryId);
  const send = useAnswerGuestInquiry();
  // 목록에서 넘어왔으면 그때의 검색 조건으로 돌아간다
  const { listSearch = '' } = (useLocation().state ?? {}) as { listSearch?: string };

  return (
    <div className="detail-bands flex max-w-6xl flex-col gap-4">
      <Link
        to={{ pathname: '/guest-inquiries', search: listSearch }}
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
          <div className="detail-head flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{t('guest.detailTitle', { no: data.inquiryNo })}</h1>
            <InquiryStatusBadges status={data.status} overdue={data.overdue} />
          </div>
          <GuestInquiryDetailCards inquiry={data} />
          {canAnswer && data.status === 'RECEIVED' && (
            <AnswerForm
              key={data.inquiryId}
              guide={t('guest.answerGuide')}
              onSend={(answer) => send.mutateAsync({ inquiryId: data.inquiryId, answer })}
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
