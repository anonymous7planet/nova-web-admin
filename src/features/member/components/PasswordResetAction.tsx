/**
 * 회원 비밀번호 초기화 버튼 (관리자 이상). 이유를 적고 확인창을 거친다.
 * 소셜 로그인 회원은 비밀번호가 없어 보이지 않는다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { Modal } from '@/shared/ui/Modal';
import { ReasonForm } from '@/shared/ui/ReasonForm';
import { useResetPassword } from '../hooks/useMembers';
import type { MemberDetail } from '../model/types';

export function PasswordResetAction({ member }: { member: MemberDetail }) {
  const { t } = useTranslation('member');
  const allowed = usePermission('member:resetPassword');
  const reset = useResetPassword();
  const [open, setOpen] = useState(false);
  const { userUuid, nickname, status } = member.summary;
  const provider = member.info.account.loginProvider;

  if (!allowed || member.purgedAt || status === 'WITHDRAWN' || (provider && provider !== 'LOCAL')) {
    return null;
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {t('password.action')}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        closeOnBackdrop={false}
        title={t('password.action')}
      >
        <ReasonForm
          description={t('password.description', { nickname })}
          label={t('password.reason')}
          hint={t('password.hint')}
          submitText={t('password.action')}
          onSubmit={async (reason) => {
            const confirmed = await dialog.confirm({
              title: t('password.confirmTitle'),
              message: t('password.confirm', { nickname }),
              confirmText: t('password.action'),
            });
            if (!confirmed) return;
            await reset.mutateAsync({ userUuid, reason });
            toast.success(t('password.done'));
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
