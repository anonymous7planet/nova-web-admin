/**
 * 설문 문항 공개 여부 배지
 *
 * @example <QuestionStatusBadge visible={question.visible} />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';

export function QuestionStatusBadge({ visible }: { visible: boolean }) {
  const { t } = useTranslation('surveyQuestion');
  return <Badge variant={visible ? 'success' : 'neutral'}>{t(`visible.${visible}`)}</Badge>;
}
