/**
 * 회원 정지·정지 해제 버튼 (관리자 이상). 탈퇴했거나 가입 승인 전인 회원에게는 보이지 않는다.
 *
 * @example <SuspensionActions member={data.summary} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { Modal } from '@/shared/ui/Modal';
import { ReasonForm } from '@/shared/ui/ReasonForm';
import { useResumeMember, useSuspendMember } from '../hooks/useMembers';
import type { MemberSummary } from '../model/types';

export function SuspensionActions({ member }: { member: MemberSummary }) {
  const { t } = useTranslation('member');
  const canSuspend = usePermission('member:suspend');
  const suspend = useSuspendMember();
  const resume = useResumeMember();
  const [open, setOpen] = useState(false);
  const { userUuid, nickname, status } = member;

  if (!canSuspend || status === 'WITHDRAWN' || status === 'PENDING') return null;

  const handleResume = async () => {
    const confirmed = await dialog.confirm({
      title: t('resume.title'),
      message: t('resume.message', { nickname }),
      confirmText: t('resume.action'),
    });
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    if (confirmed) resume.mutate(userUuid, { onSuccess: () => toast.success(t('resume.done')) });
  };

  if (status === 'SUSPENDED') {
    return (
      <Button variant="outline" loading={resume.isPending} onClick={() => void handleResume()}>
        {t('resume.action')}
      </Button>
    );
  }
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {t('suspend.action')}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        closeOnBackdrop={false}
        title={t('suspend.action')}
      >
        <ReasonForm
          description={t('suspend.description', { nickname })}
          label={t('suspend.reason')}
          submitText={t('suspend.action')}
          onSubmit={async (reason) => {
            await suspend.mutateAsync({ userUuid, reason });
            toast.success(t('suspend.done'));
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
