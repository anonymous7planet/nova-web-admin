/**
 * 신고 처리 상태 배지
 *
 * @example <ReportStatusBadge status="RECEIVED" />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import type { ReportStatus } from '../model/types';

const VARIANT = {
  RECEIVED: 'warning',
  REVIEWED: 'primary',
  ACCEPTED: 'danger',
  REJECTED: 'neutral',
} as const;

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const { t } = useTranslation('report');
  return <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>;
}
