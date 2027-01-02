/**
 * 심사 상세 (`/approvals/signup/:userUuid`, `/approvals/dating/:userUuid`, 매니저 이상.
 * `/approvals/match/:userUuid`, 관리자 이상)
 *
 * 열면 30분 동안 담당이 된다. 올라온 반려 결정과 이의 처리는 관리자 이상.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import {
  ApplicationHistory,
  ChangedItemsCard,
  PastAccountsCard,
  PreviousPhotosCard,
  ApprovalActions,
  AssigneeSelect,
  DecisionForm,
  findNextApplication,
  MemberDetailCards,
  useDecideAppeal,
  useDecideRejection,
  useMember,
  useNeighbors,
  useReview,
  type ReviewStage,
} from '@/features/member';
import { useAuthStore } from '@/features/auth';
import { MemberName } from '@/shared/ui/MemberName';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

const navButton = buttonVariants({ variant: 'outline', size: 'sm', className: 'max-md:h-10' });

export default function ApprovalDetailPage({ stage }: { stage: ReviewStage }) {
  const { t } = useTranslation('member');
  const { userUuid = '' } = useParams();
  const canDecide = usePermission('member:rejectFinal');
  const canAssign = usePermission('member:assign');
  const myLoginId = useAuthStore((s) => s.user?.loginId);
  const member = useMember(userUuid);
  const review = useReview(stage, userUuid);
  const decide = useDecideRejection(stage);
  const appeal = useDecideAppeal(stage);
  const navigate = useNavigate();
  const location = useLocation();
  const { listPath = `/approvals/${stage}`, listSearch = '' } = (location.state ?? {}) as {
    listPath?: string;
    listSearch?: string;
  };

  // 처리하면 다음 심사 대기 신청으로, 없으면 보던 목록으로
  const goNext = async () => {
    const next = await findNextApplication(stage, userUuid);
    await navigate(
      next ? `/approvals/${stage}/${next}` : { pathname: listPath, search: listSearch },
      { state: location.state },
    );
  };

  const latest = review.data?.applications[0];
  const escalated = latest?.status === 'ESCALATED';
  const appealing = latest?.appealStatus === 'WAITING';
  const open = latest?.status === 'WAITING' || escalated;

  const neighbors = useNeighbors(
    stage,
    userUuid,
    latest && (appealing ? { appealOnly: true } : { status: latest.status }),
  );

  const handleAppeal = async (accept: boolean) => {
    const key = accept ? 'accept' : 'decline';
    const confirmed = await dialog.confirm({
      title: t(`review.${key}.title`),
      message: t(`review.${key}.${stage === 'signup' ? 'message' : `${stage}Message`}`),
      confirmText: t(`review.${key}.action`),
    });
    if (!confirmed) return;
    appeal.mutate(
      { userUuid, accept },
      { onSuccess: () => toast.success(t(`review.${key}.done`)) },
    );
  };

  const assignee = review.data?.assignee ?? null;
  // 올라온 신청은 담당자와 상관없이 관리자 이상이 결정한다
  const othersApplication =
    !escalated && !canAssign && assignee !== null && !assignee.endsWith(`(${myLoginId})`);

  const error = member.error ?? review.error;

  return (
    <div key={userUuid} className="detail-bands flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to={{ pathname: listPath, search: listSearch }} className={navButton}>
          {t('backToList')}
        </Link>
        <div className="flex gap-2">
          {(['previous', 'next'] as const).map((side) =>
            neighbors[side] ? (
              <Link
                key={side}
                to={`/approvals/${stage}/${neighbors[side]}`}
                state={location.state}
                className={navButton}
              >
                {t(`review.${side}`)}
              </Link>
            ) : null,
          )}
        </div>
      </div>
      {member.data && review.data ? (
        <>
          <div className="detail-head flex flex-wrap items-center justify-between gap-3">
            <MemberName {...member.data.summary}>
              {(text, button) => (
                <>
                  <h1 className="min-w-0 text-2xl font-bold break-all">{text}</h1>
                  {button}
                </>
              )}
            </MemberName>
          </div>
          {open && !review.data.editable && (
            <output className="text-sm text-muted-foreground">
              {othersApplication ? t('review.assignedTo', { value: assignee }) : t('review.locked')}
            </output>
          )}
          {latest && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">{t('review.assignee')}</span>
              {open && canAssign ? (
                <AssigneeSelect stage={stage} userUuid={userUuid} assignee={assignee} />
              ) : (
                <span className="font-medium">{assignee ?? t('none')}</span>
              )}
            </div>
          )}
          {escalated && canDecide && review.data.editable && (
            <Card as="section" title={t('review.decisionTitle')}>
              <DecisionForm
                onSubmit={async (request) => {
                  await decide.mutateAsync({ userUuid, ...request });
                  toast.success(t('review.decided'));
                }}
              />
            </Card>
          )}
          {appealing && canDecide && (
            <Card as="section" title={t('review.appeal')}>
              <p className="break-words whitespace-pre-line">{latest.appealContent}</p>
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" onClick={() => void handleAppeal(false)}>
                  {t('review.decline.action')}
                </Button>
                <Button onClick={() => void handleAppeal(true)}>{t('review.accept.action')}</Button>
              </div>
            </Card>
          )}
          {review.data.changedItems && <ChangedItemsCard items={review.data.changedItems} />}
          <ApplicationHistory applications={review.data.applications} />
          <PastAccountsCard accounts={review.data.pastAccounts ?? []} />
          {!!review.data.previousPhotos?.length && (
            <PreviousPhotosCard userUuid={userUuid} fileNames={review.data.previousPhotos} />
          )}
          <MemberDetailCards member={member.data} compareIdPhoto={stage !== 'signup'} />
          <div className="flex justify-end">
            {/* 올라온 신청은 아래 결정 폼으로만 처리한다 */}
            {review.data.editable &&
              !escalated &&
              (stage === 'signup' || latest?.status === 'WAITING') && (
                <ApprovalActions
                  member={member.data.summary}
                  stage={stage}
                  priorRejections={
                    review.data.applications.filter((a) => a.status === 'REJECTED').length
                  }
                  onDone={() => void goNext()}
                />
              )}
          </div>
        </>
      ) : error ? (
        <ErrorState
          message={error.message}
          onRetry={() => {
            void member.refetch();
            void review.refetch();
          }}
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
