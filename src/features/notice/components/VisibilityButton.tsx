/**
 * 공지사항 공개·숨기기 버튼. 확인창을 거친다.
 *
 * @example <VisibilityButton notice={notice} />
 */
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { useChangeNoticeVisibility } from '../hooks/useNotices';
import type { NoticeResponse } from '../model/types';

export interface VisibilityButtonProps {
  notice: NoticeResponse;
  size?: 'sm' | 'md';
}

export function VisibilityButton({ notice, size = 'md' }: VisibilityButtonProps) {
  const { t } = useTranslation('notice');
  const change = useChangeNoticeVisibility();
  const { noticeId, title, visible } = notice;
  const action = visible ? 'hide' : 'show';

  const toggle = async () => {
    const confirmed = await dialog.confirm({
      title: t(`confirm.${action}.title`),
      message: t(`confirm.${action}.message`, { name: title }),
      confirmText: t(`action.${action}`),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    change.mutate(
      { noticeId, visible: !visible },
      {
        // 공개해도 게시 일시 전이면 보이지 않으므로 서버가 계산한 상태를 알려 준다
        onSuccess: (saved) =>
          toast.success(
            saved.visible ? t('shown', { status: t(`status.${saved.status}`) }) : t('hidden'),
          ),
      },
    );
  };

  return (
    <Button
      variant="outline"
      size={size}
      className={size === 'sm' ? 'max-md:h-10' : undefined}
      loading={change.isPending}
      aria-label={t('action.of', { name: title, action: t(`action.${action}`) })}
      onClick={() => void toggle()}
    >
      {t(`action.${action}`)}
    </Button>
  );
}
