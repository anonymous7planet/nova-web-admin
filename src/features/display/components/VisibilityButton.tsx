/**
 * 팝업·배너 켜기·끄기 버튼. 확인창을 거친다.
 *
 * @example <VisibilityButton display={display} />
 */
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { useChangeDisplayVisibility } from '../hooks/useDisplays';
import type { DisplayResponse } from '../model/types';

export interface VisibilityButtonProps {
  display: DisplayResponse;
  size?: 'sm' | 'md';
}

export function VisibilityButton({ display, size = 'md' }: VisibilityButtonProps) {
  const { t } = useTranslation('display');
  const change = useChangeDisplayVisibility();
  const { displayId, title, visible } = display;
  const action = visible ? 'off' : 'on';

  const toggle = async () => {
    const confirmed = await dialog.confirm({
      title: t(`confirm.${action}.title`),
      message: t(`confirm.${action}.message`, { name: title }),
      confirmText: t(`action.${action}`),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    change.mutate(
      { displayId, visible: !visible },
      {
        // 켜도 기간이 아니면 화면에 나가지 않으므로 서버가 계산한 상태를 알려 준다
        onSuccess: (saved) =>
          toast.success(
            saved.visible ? t('turnedOn', { status: t(`status.${saved.status}`) }) : t('turnedOff'),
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
