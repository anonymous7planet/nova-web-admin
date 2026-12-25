/**
 * 설문 문항 공개·숨기기 버튼. 확인창을 거친다.
 *
 * @example <VisibilityButton question={question} />
 */
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { useChangeSurveyQuestionVisibility } from '../hooks/useSurveyQuestions';
import type { SurveyQuestion } from '../model/types';

export interface VisibilityButtonProps {
  question: SurveyQuestion;
  size?: 'sm' | 'md';
}

export function VisibilityButton({ question, size = 'md' }: VisibilityButtonProps) {
  const { t } = useTranslation('surveyQuestion');
  const change = useChangeSurveyQuestionVisibility();
  const { questionId, question: name, visible } = question;
  const action = visible ? 'hide' : 'show';

  const toggle = async () => {
    const confirmed = await dialog.confirm({
      title: t(`confirm.${action}.title`),
      message: t(`confirm.${action}.message`, { name }),
      confirmText: t(`action.${action}`),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    change.mutate(
      { questionId, visible: !visible },
      {
        onSuccess: (saved) => toast.success(t(saved.visible ? 'shown' : 'hidden')),
      },
    );
  };

  return (
    <Button
      variant="outline"
      size={size}
      className={size === 'sm' ? 'max-md:h-10' : undefined}
      loading={change.isPending}
      aria-label={t('action.of', { name, action: t(`action.${action}`) })}
      onClick={() => void toggle()}
    >
      {t(`action.${action}`)}
    </Button>
  );
}
