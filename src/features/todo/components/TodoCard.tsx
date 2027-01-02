/**
 * 할 일 카드: 지금 처리할 일의 개수. 누르면 해당 목록으로 간다.
 * 볼 수 없는 역할(분석가)에게는 아무것도 그리지 않고 API 도 부르지 않는다.
 * 처리할 권한이 없는 항목은 빼고 보여 준다.
 *
 * @example <TodoCard />
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useAdminRole, usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useTodos } from '../hooks/useTodos';
import { todosOf } from '../model/todos';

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

  const todos = todosOf(data, role);

  return (
    <Card as="section" title={t('title')}>
      {todos.every(({ count }) => count === 0) ? (
        <p className="text-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul className="grid gap-x-8 md:grid-cols-2 xl:grid-cols-3">
          {todos.map(({ key, to, count, overdue, processedToday }) => (
            <li key={key} className="border-t border-border">
              <Link
                to={to}
                className="group grid h-full grid-cols-[1fr_auto] content-center items-center gap-x-3 py-3 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span
                  className={cn(
                    'text-sm group-hover:text-primary group-hover:underline',
                    count > 0 ? 'font-semibold' : 'text-muted-foreground',
                  )}
                >
                  {t(`${key}.label`)}
                </span>
                <span
                  className={cn(
                    'row-span-2 text-right tabular-nums',
                    // 처리할 일이 있는 줄만 크게 보여 먼저 눈에 띄게 한다
                    count > 0 ? 'text-2xl font-bold text-primary' : 'text-sm text-muted-foreground',
                  )}
                >
                  {t('count', { value: f.number(count) })}
                </span>
                <span className="text-xs text-muted-foreground">
                  {overdue > 0 && (
                    <span className="mr-2 font-semibold text-danger">
                      {t('overdue', { value: f.number(overdue) })}
                    </span>
                  )}
                  {processedToday === undefined
                    ? t(`${key}.hint`)
                    : t('processedToday', { value: f.number(processedToday) })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
