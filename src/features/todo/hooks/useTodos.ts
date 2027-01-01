/** 할 일 개수 조회 훅 (TanStack Query). 부를 때마다 활동 기록이 남으므로 자동으로 다시 부르지 않는다 */
import { useQuery } from '@tanstack/react-query';
import { useAdminRole, usePermission } from '@/shared/auth/usePermission';
import { TODOS_KEY } from '@/shared/hooks/useRefreshTodos';
import { todoApi } from '../api/todoApi';
import { countByMenu, todosOf } from '../model/todos';

const QUERY = {
  queryKey: TODOS_KEY,
  queryFn: todoApi.counts,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchInterval: false,
  // 오류는 화면에 직접 보여 준다
  meta: { skipGlobalErrorHandler: true },
} as const;

/** 홈의 할 일. 일을 처리하고 돌아왔을 때 옛 개수가 보이지 않도록 홈을 열 때는 항상 새로 받는다 */
export function useTodos() {
  return useQuery({ ...QUERY, staleTime: 0, refetchOnMount: 'always' });
}

/**
 * 메뉴 주소별 처리할 일의 수. 받지 못했거나 볼 수 없는 역할(분석가)이면 빈 객체.
 *
 * 받아 둔 개수가 없을 때만 조회하고, 그 뒤에는 `useRefreshTodos` 를 부를 때만 다시 받는다.
 *
 * @param atHome 홈 화면인지. 홈에서는 할 일 카드가 조회하므로 받은 값만 함께 쓴다
 * @example const counts = useMenuTodoCounts(pathname === '/'); // { '/reports': 4 }
 */
export function useMenuTodoCounts(atHome: boolean): Record<string, number> {
  const role = useAdminRole();
  const canView = usePermission('todo:view');
  const { data } = useQuery({ ...QUERY, staleTime: Infinity, enabled: canView && !atHome });
  return data && canView ? countByMenu(data, role) : {};
}

/** 신고 상태별 처리할 일의 수. 이 역할이 처리할 수 없는 상태는 없다 */
export function useReportTodoCounts(): Partial<Record<string, number>> {
  const role = useAdminRole();
  const canView = usePermission('todo:view');
  const { data } = useQuery({ ...QUERY, staleTime: Infinity, enabled: canView });
  if (!data || !canView) return {};
  return Object.fromEntries(
    todosOf(data, role).flatMap(({ to, count }) => {
      const [menu, status] = to.split('?status=');
      return menu === '/reports' && status ? [[status, count]] : [];
    }),
  );
}
