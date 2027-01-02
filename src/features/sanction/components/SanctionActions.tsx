/**
 * 제재 한 줄의 버튼: 제재 취소(관리자 이상, 영구 정지는 최고관리자만)와 영구 정지 결정(최고관리자만).
 * 할 수 있는 것이 없으면 아무것도 그리지 않는다.
 *
 * @example <SanctionActions sanction={sanction} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useNickname } from '@/shared/hooks/useNickname';
import type { SanctionResponse } from '@/shared/api/moderation';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { ReasonForm } from '@/shared/ui/ReasonForm';
import { useCancelSanction } from '../hooks/useSanctions';
import { PermanentForm } from './PermanentForm';

export function SanctionActions({ sanction }: { sanction: SanctionResponse }) {
  const { t } = useTranslation('sanction');
  const nicknameOf = useNickname();
  const canCancel = usePermission('sanction:cancel');
  const canDecide = usePermission('sanction:permanent');
  const cancel = useCancelSanction();
  const [open, setOpen] = useState<'cancel' | 'permanent' | null>(null);
  const close = () => setOpen(null);
  const { sanctionId, type, nickname, points, cancelledAt } = sanction;

  if (cancelledAt) return null;
  return (
    <div className="flex flex-col items-end gap-2 whitespace-nowrap">
      {canDecide && type === 'PERMANENT_REVIEW' && (
        <Button
          variant="danger"
          size="sm"
          className="max-md:h-10"
          aria-label={t('permanent.of', { id: sanctionId })}
          onClick={() => setOpen('permanent')}
        >
          {t('permanent.action')}
        </Button>
      )}
      {(type === 'PERMANENT' ? canDecide : canCancel) && (
        <Button
          variant="outline"
          size="sm"
          className="max-md:h-10"
          aria-label={t('cancel.of', { id: sanctionId })}
          onClick={() => setOpen('cancel')}
        >
          {t('cancel.action')}
        </Button>
      )}
      {/* 표 칸의 정렬·줄바꿈 설정이 팝업에 이어지지 않게 한다 */}
      <div className="text-left whitespace-normal empty:hidden">
        <Modal
          open={open === 'permanent'}
          onClose={close}
          closeOnBackdrop={false}
          title={t('permanent.action')}
          fullOnPhone
        >
          <PermanentForm sanction={sanction} onClose={close} />
        </Modal>
        <Modal
          open={open === 'cancel'}
          onClose={close}
          closeOnBackdrop={false}
          title={t('cancel.action')}
        >
          <ReasonForm
            description={t('cancel.message', { nickname: nicknameOf(nickname), points })}
            label={t('cancel.reason')}
            submitText={t('cancel.action')}
            onSubmit={async (reason) => {
              await cancel.mutateAsync({ sanctionId, reason });
              toast.success(t('cancel.done'));
              close();
            }}
            onCancel={close}
          />
        </Modal>
      </div>
    </div>
  );
}
