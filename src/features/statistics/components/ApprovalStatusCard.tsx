/**
 * 승인 대기 현황: 단계별 심사 대기와 오늘 처리한 수. 목표 시간을 넘긴 신청이 있으면 빨갛게 알린다.
 * 분석가를 포함해 모두 보고, 승인할 수 있으면 눌러서 승인 목록으로 간다.
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { useApprovalStatistics } from '../hooks/useStatistics';
import { useMaskedCount } from './maskedText';

const PATHS = { SIGNUP: 'signup', DATING: 'dating', MATCH: 'match' };

export function ApprovalStatusCard() {
  const { t } = useTranslation('statistics');
  const count = useMaskedCount();
  const canApprove = usePermission('member:approve');
  const canViewMatch = usePermission('member:viewMatch');
  const { data, error, refetch } = useApprovalStatistics();

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) return null;

  return (
    <Card as="section" title={t('approvals.title')}>
      <ul className="grid gap-x-8 md:grid-cols-3">
        {data.map((row) => {
          const waiting = `${t('approvals.waiting')} ${count(row.waiting)}`;
          const linked = canApprove && (row.stage !== 'MATCH' || canViewMatch);
          return (
            <li key={row.stage} className="flex flex-col gap-1 border-t border-border py-3 text-sm">
              <span className="font-semibold">{t(`approvals.${row.stage}`)}</span>
              {linked ? (
                <Link
                  to={`/approvals/${PATHS[row.stage]}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {waiting}
                </Link>
              ) : (
                <span>{waiting}</span>
              )}
              {row.overdue !== 0 && (
                <span className={row.overdue === null ? undefined : 'font-semibold text-danger'}>
                  {`${t(row.stage === 'MATCH' ? 'approvals.matchOverdue' : 'approvals.overdue')} ${count(row.overdue)}`}
                </span>
              )}
              <span className="text-muted-foreground">
                {`${t('approvals.todayApplied')} ${count(row.todayApplied)} · ${t('approvals.todayApproved')} ${count(row.todayApproved)} · ${t('approvals.todayRejected')} ${count(row.todayRejected)}`}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
