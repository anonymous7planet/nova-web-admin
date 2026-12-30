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
        <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-1">
          {todos.map(({ key, to, count }) => (
            <li key={key}>
              <Link
                to={to}
                className="grid h-full grid-cols-[1fr_auto] content-center items-center gap-x-3 rounded-xl bg-muted/60 px-4 py-3 transition-colors hover:bg-primary/10"
              >
                <span className="text-sm font-medium">{t(`${key}.label`)}</span>
                <span
                  className={cn(
                    'row-span-2 min-w-14 rounded-full px-3 py-1 text-center text-sm font-bold tabular-nums',
                    // 처리할 일이 있는 줄만 색을 채워 먼저 눈에 띄게 한다
                    count > 0 ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                  )}
                >
                  {t('count', { value: f.number(count) })}
                </span>
                <span className="text-xs text-muted-foreground">{t(`${key}.hint`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
