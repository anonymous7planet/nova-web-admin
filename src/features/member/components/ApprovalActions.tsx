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
import { useApproveMember, useRejectMember } from '../hooks/useMembers';
import type { MemberSummary } from '../model/types';
import { RejectForm } from './RejectForm';

export function ApprovalActions({ member }: { member: MemberSummary }) {
  const { t } = useTranslation('member');
  const canApprove = usePermission('member:approve');
  const approve = useApproveMember();
  const reject = useRejectMember();
  const [open, setOpen] = useState(false);
  const { userUuid, nickname, status, approval } = member;

  if (!canApprove || status !== 'PENDING') return null;

  // 이미 반려했으면 사유를 새로 적는다
  const rejectText = t(approval === 'REJECTED' ? 'reject.again' : 'reject.action');

  const handleApprove = async () => {
    const confirmed = await dialog.confirm({
      title: t('approve.title'),
      message: t('approve.message', { nickname }),
      confirmText: t('approve.action'),
    });
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    if (confirmed) approve.mutate(userUuid, { onSuccess: () => toast.success(t('approve.done')) });
  };

  return (
    <div className="flex gap-2">
      <Button variant="danger" onClick={() => setOpen(true)}>
        {rejectText}
      </Button>
      <Button loading={approve.isPending} onClick={() => void handleApprove()}>
        {t('approve.action')}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} closeOnBackdrop={false} title={rejectText}>
        {approval === 'REJECTED' ? (
          // 이미 반려한 신청은 종류는 두고 사유만 바꾼다
          <ReasonForm
            description={t('reject.againDescription', { nickname })}
            label={t('reject.reason')}
            hint={t('reject.hint')}
            submitText={rejectText}
            onSubmit={async (reason) => {
              await reject.mutateAsync({ userUuid, reason });
              toast.success(t('reject.done'));
              setOpen(false);
            }}
            onCancel={() => setOpen(false)}
          />
        ) : (
          <RejectForm
            nickname={nickname}
            onSubmit={async (request, escalated) => {
              await reject.mutateAsync({ userUuid, ...request });
              toast.success(t(escalated ? 'reject.escalated' : 'reject.done'));
              setOpen(false);
            }}
            onCancel={() => setOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
}
