/**
 * 공지사항 상태 배지
 *
 * @example <NoticeStatusBadge status="ACTIVE" />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import type { NoticeStatus } from '../model/types';

const VARIANT = {
  HIDDEN: 'neutral',
  SCHEDULED: 'primary',
  ACTIVE: 'success',
} as const;

export function NoticeStatusBadge({ status }: { status: NoticeStatus }) {
  const { t } = useTranslation('notice');
  return <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>;
}
