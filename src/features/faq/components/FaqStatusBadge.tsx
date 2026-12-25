/**
 * FAQ 공개 여부 배지
 *
 * @example <FaqStatusBadge visible={faq.visible} />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';

export function FaqStatusBadge({ visible }: { visible: boolean }) {
  const { t } = useTranslation('faq');
  return <Badge variant={visible ? 'success' : 'neutral'}>{t(`visible.${visible}`)}</Badge>;
}
