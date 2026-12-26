/**
 * 할 일 카드: 지금 처리할 일의 개수. 누르면 해당 목록으로 간다.
 * 볼 수 없는 역할(분석가)에게는 아무것도 그리지 않고 API 도 부르지 않는다.
 * 처리할 권한이 없는 항목은 빼고 보여 준다.
 *
 * @example <TodoCard />
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { hasPermission } from '@/shared/auth/permissions';
import { useAdminRole, usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useTodos } from '../hooks/useTodos';

/** `permission` 은 그 일을 처리할 수 있는 권한 */
const TODOS = [
  { key: 'receivedReports', to: '/reports?status=RECEIVED', permission: 'report:review' },
  { key: 'reviewedReports', to: '/reports?status=REVIEWED', permission: 'report:confirm' },
  { key: 'waitingApprovals', to: '/members?approval=WAITING', permission: 'member:approve' },
  {
    key: 'permanentReviews',
    to: '/sanctions?type=PERMANENT_REVIEW',
    permission: 'sanction:permanent',
  },
  { key: 'unansweredInquiries', to: '/inquiries?status=RECEIVED', permission: 'inquiry:answer' },
  {
    key: 'unansweredGuestInquiries',
    to: '/guest-inquiries?status=RECEIVED',
    permission: 'inquiry:answer',
  },
] as const;

export function TodoCard() {
  return usePermission('todo:view') ? <TodoCounts /> : null;
}

function TodoCounts() {
  const { t } = useTranslation('todo');
  const f = useFormatter();
  const role = useAdminRole();
  const { data, error, refetch } = useTodos();

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) {
    return (
      <SkeletonArea>
        <Skeleton className="h-40" />
      </SkeletonArea>
    );
  }

  // 처리할 수 없는 일과 서버가 주지 않은 개수는 빼고 그린다
  const todos = TODOS.flatMap(({ key, to, permission }) => {
    const count = data[key];
    return count === undefined || !hasPermission(role, permission) ? [] : [{ key, to, count }];
  });

  return (
    <Card as="section" title={t('title')}>
      {todos.every(({ count }) => count === 0) ? (
        <p className="text-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none">
          {todos.map(({ key, to, count }) => (
            <li key={key}>
              <Link
                to={to}
                className="flex h-full flex-col rounded-lg border border-border p-4 hover:bg-muted"
              >
                <span className="text-sm">{t(`${key}.label`)}</span>
                <span
                  className={cn(
                    'mt-1 text-2xl font-semibold',
                    count > 0 ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {t('count', { value: f.number(count) })}
                </span>
                <span className="mt-1 text-sm text-muted-foreground">{t(`${key}.hint`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
