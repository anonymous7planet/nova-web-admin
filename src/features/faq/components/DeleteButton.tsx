/**
 * FAQ 삭제 버튼. 되돌릴 수 없어 확인창을 거친다.
 *
 * @example <DeleteButton faq={faq} onDeleted={() => navigate('/faqs')} />
 */
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { useDeleteFaq } from '../hooks/useFaqs';
import type { FaqResponse } from '../model/types';

export interface DeleteButtonProps {
  faq: FaqResponse;
  onDeleted: () => void;
}

export function DeleteButton({ faq, onDeleted }: DeleteButtonProps) {
  const { t } = useTranslation('faq');
  const remove = useDeleteFaq();
  const { faqId, question } = faq;

  const confirmAndDelete = async () => {
    const confirmed = await dialog.confirm({
      title: t('confirm.delete.title'),
      message: t('confirm.delete.message', { name: question }),
      confirmText: t('action.delete'),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    remove.mutate(faqId, {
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
      aria-label={t('action.of', { name: question, action: t('action.delete') })}
      onClick={() => void confirmAndDelete()}
    >
      {t('action.delete')}
    </Button>
  );
}
