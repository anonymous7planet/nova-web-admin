/**
 * 회원 상태 배지
 *
 * @example <MemberStatusBadge status="SUSPENDED" />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import type { MemberStatus } from '../model/types';

const VARIANT = {
  PENDING: 'warning',
  NORMAL: 'success',
  SUSPENDED: 'danger',
  WITHDRAWN: 'neutral',
} as const;

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const { t } = useTranslation('member');
  return <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>;
}
