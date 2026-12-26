/**
 * 두 회원을 소개하는 버튼. 이유를 적고, 알림이 간다는 확인을 한 번 더 받은 뒤 보낸다 (취소할 수 없다).
 *
 * @example <IntroduceButton member={{ userUuid, nickname }} candidate={candidate} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { Modal } from '@/shared/ui/Modal';
import { ReasonForm } from '@/shared/ui/ReasonForm';
import { useCreateManualMatching } from '../hooks/useManualMatchings';
import { REASON_MAX, type MatchingCandidate } from '../model/types';

export interface IntroduceButtonProps {
  /** 먼저 고른 회원 */
  member: { userUuid: string; nickname: string };
  candidate: MatchingCandidate;
}

export function IntroduceButton({ member, candidate }: IntroduceButtonProps) {
  const { t } = useTranslation('manualMatching');
  const create = useCreateManualMatching();
  const [open, setOpen] = useState(false);
  const names = { member: member.nickname, candidate: candidate.nickname };

  const introduce = async (reason: string) => {
    const confirmed = await dialog.confirm({
      title: t('introduce.title'),
      message: t(candidate.introduced ? 'introduce.confirmOne' : 'introduce.confirmBoth', names),
      confirmText: t('introduce.action'),
    });
    if (!confirmed) return;
    await create.mutateAsync({
      userUuid: member.userUuid,
      targetUserUuid: candidate.userUuid,
      reason,
    });
    toast.success(t('introduce.done'));
    setOpen(false);
  };

  return (
    <>
      <Button
        size="sm"
        className="max-md:h-10"
        aria-label={t('introduce.of', { name: candidate.nickname })}
        onClick={() => setOpen(true)}
      >
        {t('introduce.action')}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        closeOnBackdrop={false}
        title={t('introduce.action')}
        className="text-left whitespace-normal"
      >
        <ReasonForm
          description={t('introduce.description', names)}
          label={t('introduce.reason')}
          maxLength={REASON_MAX}
          submitText={t('introduce.action')}
          submitVariant="primary"
          onSubmit={introduce}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
