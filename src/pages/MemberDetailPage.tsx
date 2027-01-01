/**
 * 회원 상세 화면 (`/members/:userUuid`, 매니저 이상. 맞선 회원은 관리자 이상). 가입 승인·반려, 메모, 강제 로그아웃은 매니저도, 정지·해제는 관리자 이상만 할 수 있다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import { ManualMatchingButton } from '@/features/manual-matching';
import {
  ApprovalActions,
  MemberActivityCards,
  MemberDetailCards,
  MemberLinks,
  MemberStatusBadge,
  MemoCard,
  PasswordResetAction,
  ServiceModeText,
  SessionCard,
  SuspensionActions,
  useMember,
} from '@/features/member';
import { MemberName } from '@/shared/ui/MemberName';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function MemberDetailPage() {
  const { t } = useTranslation('member');
  const { userUuid = '' } = useParams();
  const { data, error, refetch } = useMember(userUuid);
  // 목록에서 넘어왔으면 그때의 목록과 검색 조건으로 돌아간다
  const { listPath = '/members', listSearch = '' } = (useLocation().state ?? {}) as {
    listPath?: string;
    listSearch?: string;
  };

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <Link
        to={{ pathname: listPath, search: listSearch }}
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
          <div className="page-header flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <MemberName {...data.summary}>
                {(text, button) => (
                  <>
                    <h1 className="text-2xl font-bold break-all">{text}</h1>
                    {button}
                  </>
                )}
              </MemberName>
              <MemberStatusBadge status={data.summary.status} approval={data.summary.approval} />
              {data.purgedAt === null && (
                <span className="text-sm text-muted-foreground">
                  <ServiceModeText member={data.summary} />
                </span>
              )}
            </div>
          </div>
          <MemberLinks userUuid={data.summary.userUuid} />
          <MemberDetailCards member={data} />
          <MemberActivityCards userUuid={data.summary.userUuid} />
          <MemoCard
            key={data.summary.userUuid}
            userUuid={data.summary.userUuid}
            writable={data.purgedAt === null}
          />
          <SessionCard member={data.summary} />
          <div className="flex flex-wrap justify-end gap-2">
            <ManualMatchingButton userUuid={data.summary.userUuid} status={data.summary.status} />
            <ApprovalActions member={data.summary} />
            <PasswordResetAction member={data} />
            <SuspensionActions member={data.summary} />
          </div>
        </>
      ) : error ? (
        <ErrorState
          message={
            // 매니저는 맞선 회원의 상세를 볼 수 없다
            isNovaApiError(error) && error.status === 403 ? t('forbidden') : error.message
          }
          onRetry={() => void refetch()}
        />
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
