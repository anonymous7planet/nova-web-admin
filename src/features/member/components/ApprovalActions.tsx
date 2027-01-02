/**
 * 가입 승인·반려 버튼 (매니저 이상). 승인을 기다리거나 반려한 회원에게만 보인다.
 *
 * @example <ApprovalActions member={data.summary} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { Modal } from '@/shared/ui/Modal';
import { ReasonForm } from '@/shared/ui/ReasonForm';
import { useApproveApplication, useRejectApplication } from '../hooks/useApprovals';
import { useApproveMember, useRejectMember } from '../hooks/useMembers';
import type { ReviewStage } from '../model/approval';
import type { MemberSummary } from '../model/types';
import { RejectForm } from './RejectForm';

export function ApprovalActions({
  member,
  stage = 'signup',
  onDone,
  priorRejections,
}: {
  member: MemberSummary;
  /** 소개팅은 심사 대기인 신청에만 그린다 (회원 상태는 정상) */
  stage?: ReviewStage;
  /** 승인·반려(올리기 포함)를 마친 뒤 */
  onDone?: () => void;
  /** 이 단계에서 전에 반려된 횟수 (3번째 반려는 30일) */
  priorRejections?: number;
}) {
  const { t } = useTranslation('member');
  const canApprove = usePermission('member:approve');
  // 소개팅·맞선 신청 심사. 회원가입 심사만 회원 상태를 따로 본다
  const application = stage !== 'signup';
  const textKey = (key: string) =>
    stage === 'signup' ? key : `${stage}${key[0]!.toUpperCase()}${key.slice(1)}`;
  const approveSignup = useApproveMember();
  const rejectSignup = useRejectMember();
  const approveDating = useApproveApplication('dating');
  const rejectDating = useRejectApplication('dating');
  const approveMatch = useApproveApplication('match');
  const rejectMatch = useRejectApplication('match');
  const approve = { signup: approveSignup, dating: approveDating, match: approveMatch }[stage];
  const reject = { signup: rejectSignup, dating: rejectDating, match: rejectMatch }[stage];
  const [open, setOpen] = useState(false);
  const { userUuid, nickname, status, approval } = member;

  if (!canApprove || (!application && status !== 'PENDING')) return null;

  // 이미 반려했으면 사유를 새로 적는다
  const again = !application && approval === 'REJECTED';
  const rejectText = t(again ? 'reject.again' : `reject.${textKey('action')}`);
  const approveText = t(`approve.${textKey('action')}`);

  const handleApprove = async () => {
    const confirmed = await dialog.confirm({
      title: t(`approve.${textKey('title')}`),
      message: t(`approve.${textKey('message')}`, { nickname }),
      confirmText: approveText,
    });
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    if (confirmed)
      approve.mutate(userUuid, {
        onSuccess: () => {
          toast.success(t(`approve.${textKey('done')}`));
          onDone?.();
        },
      });
  };

  return (
    <div className="flex gap-2">
      <Button variant="danger" onClick={() => setOpen(true)}>
        {rejectText}
      </Button>
      <Button loading={approve.isPending} onClick={() => void handleApprove()}>
        {approveText}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        closeOnBackdrop={false}
        title={rejectText}
        // 사유만 다시 적는 반려는 칸이 하나라 팝업 그대로다
        fullOnPhone={!again}
      >
        {again ? (
          // 이미 반려한 신청은 종류는 두고 사유만 바꾼다
          <ReasonForm
            description={t('reject.againDescription', { nickname })}
            label={t('reject.description')}
            hint={t('reject.hint')}
            submitText={rejectText}
            onSubmit={async (reason) => {
              await reject.mutateAsync({ userUuid, reason });
              toast.success(t('reject.done'));
              setOpen(false);
              onDone?.();
            }}
            onCancel={() => setOpen(false)}
          />
        ) : (
          <RejectForm
            nickname={nickname}
            stage={stage}
            priorRejections={priorRejections}
            onSubmit={async (request, escalated) => {
              await reject.mutateAsync({ userUuid, ...request });
              toast.success(t(escalated ? 'reject.escalated' : `reject.${textKey('done')}`));
              setOpen(false);
              onDone?.();
            }}
            onCancel={() => setOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
}
