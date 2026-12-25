/**
 * 문의 상태 배지. 24시간 넘게 답변하지 않았으면 빨간 배지를 함께 보여 준다.
 *
 * @example <InquiryStatusBadges status="RECEIVED" overdue />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import type { InquiryStatus } from '../model/types';

export interface InquiryStatusBadgesProps {
  status: InquiryStatus;
  overdue: boolean;
}

export function InquiryStatusBadges({ status, overdue }: InquiryStatusBadgesProps) {
  const { t } = useTranslation('inquiry');
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge variant={status === 'RECEIVED' ? 'warning' : 'neutral'}>{t(`status.${status}`)}</Badge>
      {overdue && <Badge variant="danger">{t('overdue')}</Badge>}
    </span>
  );
}
