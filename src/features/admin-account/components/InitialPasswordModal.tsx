/**
 * 새로 만든 초기 비밀번호를 한 번만 보여 주는 팝업
 *
 * 서버가 다시 알려 주지 않으므로, 바깥을 눌러 실수로 닫히지 않게 한다.
 *
 * @example <InitialPasswordModal issued={issued} onClose={() => setIssued(null)} />
 */
import { useTranslation } from 'react-i18next';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import type { InitialPassword } from '../model/types';

export interface InitialPasswordModalProps {
  /** 보여 줄 값. null 이면 닫혀 있다 */
  issued: InitialPassword | null;
  onClose: () => void;
}

export function InitialPasswordModal({ issued, onClose }: InitialPasswordModalProps) {
  const { t } = useTranslation('adminAccount');
  const { t: tc } = useTranslation();
  const { copy, copied } = useCopyToClipboard();

  return (
    <Modal
      open={issued !== null}
      onClose={onClose}
      closeOnBackdrop={false}
      title={t('initialPassword.title')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {tc('button.close')}
          </Button>
          <Button onClick={() => void copy(issued?.initialPassword ?? '')}>
            {t(copied ? 'initialPassword.copied' : 'initialPassword.copy')}
          </Button>
        </>
      }
    >
      <p className="mb-4 rounded-md bg-warning/10 p-3 text-sm text-warning">
        {t('initialPassword.warning')}
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="text-muted-foreground">{t('field.loginId')}</dt>
        <dd className="break-all">{issued?.loginId}</dd>
        <dt className="text-muted-foreground">{t('initialPassword.title')}</dt>
        <dd className="font-mono font-semibold break-all select-all">{issued?.initialPassword}</dd>
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">{t('initialPassword.hint')}</p>
    </Modal>
  );
}
