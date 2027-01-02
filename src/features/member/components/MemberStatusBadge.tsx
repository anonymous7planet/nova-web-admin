/**
 * 회원 상태 배지. 가입을 반려한 회원은 상태가 아직 가입 대기(PENDING)라서 "가입 반려"로 바꿔 보여 준다.
 *
 * @example <MemberStatusBadge status="PENDING" approval="REJECTED" />
 */
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import type { MemberStatus, SignupApproval } from '../model/types';

const VARIANT = {
  PENDING: 'warning',
  NORMAL: 'success',
  SUSPENDED: 'danger',
  WITHDRAWN: 'neutral',
} as const;

export interface MemberStatusBadgeProps {
  status: MemberStatus;
  approval: SignupApproval;
  /** 값이 있으면 정상 대신 "휴면" (정지·탈퇴는 그대로) */
  dormantAt?: string | null;
}

export function MemberStatusBadge({ status, approval, dormantAt }: MemberStatusBadgeProps) {
  const { t } = useTranslation('member');
  if (approval === 'REJECTED') return <Badge variant="danger">{t('status.REJECTED')}</Badge>;
  if (dormantAt && status === 'NORMAL') {
    return <Badge variant="warning">{t('status.DORMANT')}</Badge>;
  }
  return <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>;
}
