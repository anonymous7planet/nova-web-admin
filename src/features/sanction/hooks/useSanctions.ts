/** 제재 조회·변경 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRefreshTodos } from '@/shared/hooks/useRefreshTodos';
import { sanctionApi } from '../api/sanctionApi';
import type { SanctionQuery } from '../model/sanctionQuery';

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useSanctions(query: SanctionQuery) {
  return useQuery({
    queryKey: ['sanctions', query],
    queryFn: () => sanctionApi.list(query),
    placeholderData: keepPreviousData,
    // 다른 관리자가 먼저 결정했을 수 있어 열 때마다 새로 받는다
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 제재를 바꾸면 회원의 정지 상태와 신고 상세도 바뀐다. 실패해도 다시 받는다 */
function useRefreshSanctions() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [['sanctions'], ['reports'], ['members']].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

export function useCancelSanction() {
  const refreshTodos = useRefreshTodos();
  return useMutation({
    mutationFn: sanctionApi.cancel,
    onSuccess: refreshTodos,
    onSettled: useRefreshSanctions(),
    // 오류는 폼에서 처리한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useDecidePermanent() {
  const refreshTodos = useRefreshTodos();
  return useMutation({
    mutationFn: sanctionApi.decidePermanent,
    onSuccess: refreshTodos,
    onSettled: useRefreshSanctions(),
    meta: SHOW_ERROR_ON_PAGE,
  });
}
