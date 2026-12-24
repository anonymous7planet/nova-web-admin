/**
 * 팝업·배너 상태 배지
 *
 * @example <DisplayStatusBadge status="ACTIVE" />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import type { DisplayStatus } from '../model/types';

const VARIANT = {
  HIDDEN: 'neutral',
  SCHEDULED: 'primary',
  ACTIVE: 'success',
  ENDED: 'warning',
} as const;

export function DisplayStatusBadge({ status }: { status: DisplayStatus }) {
  const { t } = useTranslation('display');
  return <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>;
}
