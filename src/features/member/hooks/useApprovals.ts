/** 가입 심사 조회·결정 훅. 키를 회원과 같이 써서 승인·반려하면 함께 다시 받는다 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRefreshTodos } from '@/shared/hooks/useRefreshTodos';
import { approvalApi } from '../api/approvalApi';
import type { ApplicationQuery } from '../model/approval';

const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useApplications(query: ApplicationQuery) {
  return useQuery({
    queryKey: ['members', 'applications', query],
    queryFn: () => approvalApi.list(query),
    placeholderData: keepPreviousData,
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 심사 상세를 연다. 여는 것이 곧 담당을 맡는 것이라 POST 다 */
export function useReview(userUuid: string) {
  return useQuery({
    queryKey: ['members', 'review', userUuid],
    queryFn: () => approvalApi.open(userUuid),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

function useDecisionMutation<T>(mutationFn: (request: T) => Promise<void>) {
  const refreshTodos = useRefreshTodos();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: refreshTodos,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['members'] }),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export const useDecideRejection = () => useDecisionMutation(approvalApi.decide);
export const useDecideAppeal = () => useDecisionMutation(approvalApi.decideAppeal);
