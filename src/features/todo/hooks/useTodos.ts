/** 할 일 개수 조회 훅 (TanStack Query). 오류는 화면에 직접 보여 준다 */
import { useQuery } from '@tanstack/react-query';
import { todoApi } from '../api/todoApi';

/**
 * 홈을 열 때만 조회한다. 부를 때마다 활동 기록이 남으므로 자동으로 다시 부르지 않는다.
 * 일을 처리하고 돌아왔을 때 옛 개수가 보이지 않도록 홈을 열 때는 항상 새로 받는다.
 */
export function useTodos() {
  return useQuery({
    queryKey: ['todos'],
    queryFn: todoApi.counts,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
    meta: { skipGlobalErrorHandler: true },
  });
}
