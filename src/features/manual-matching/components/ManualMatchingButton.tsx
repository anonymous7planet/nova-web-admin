/**
 * 회원 상세에서 수동 매칭 후보로 가는 버튼. 권한이 없거나 정상 회원이 아니면(소개할 수 없다) 보이지 않는다.
 *
 * @example <ManualMatchingButton userUuid={member.userUuid} status={member.status} />
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';

export function ManualMatchingButton({ userUuid, status }: { userUuid: string; status: string }) {
  const { t } = useTranslation('manualMatching');
  // 상세로 돌아왔을 때도 회원 목록의 조건을 잊지 않게 그대로 넘긴다
  const { state } = useLocation();
  if (!usePermission('manualMatching:use') || status !== 'NORMAL') return null;
  return (
    <Link
      to={`/members/${encodeURIComponent(userUuid)}/matching-candidates`}
      state={state}
      className={buttonVariants({ variant: 'outline' })}
    >
      {t('open')}
    </Link>
  );
}
