/**
 * 공지사항 삭제 버튼. 되돌릴 수 없어 확인창을 거친다.
 *
 * @example <DeleteButton notice={notice} onDeleted={() => navigate('/notices')} />
 */
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { useDeleteNotice } from '../hooks/useNotices';
import type { NoticeResponse } from '../model/types';

export interface DeleteButtonProps {
  notice: NoticeResponse;
  onDeleted: () => void;
}

export function DeleteButton({ notice, onDeleted }: DeleteButtonProps) {
  const { t } = useTranslation('notice');
  const remove = useDeleteNotice();
  const { noticeId, title } = notice;

  const confirmAndDelete = async () => {
    const confirmed = await dialog.confirm({
      title: t('confirm.delete.title'),
      message: t('confirm.delete.message', { name: title }),
      confirmText: t('action.delete'),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    remove.mutate(noticeId, {
      onSuccess: () => {
        toast.success(t('deleted'));
        onDeleted();
      },
    });
  };

  return (
    <Button
      variant="danger"
      loading={remove.isPending}
      aria-label={t('action.of', { name: title, action: t('action.delete') })}
      onClick={() => void confirmAndDelete()}
    >
      {t('action.delete')}
    </Button>
  );
}
