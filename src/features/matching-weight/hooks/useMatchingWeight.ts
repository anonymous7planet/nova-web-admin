/** 소개 점수 비율 조회·변경 훅 (TanStack Query) */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { matchingWeightApi } from '../api/matchingWeightApi';

const QUERY_KEY = ['matching-weight'];

export function useMatchingWeight() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: matchingWeightApi.get,
    // 다른 관리자가 바꿨을 수 있으므로 화면을 열 때마다 새로 받는다
    staleTime: 0,
    // 오류는 화면에 직접 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useUpdateMatchingWeight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: matchingWeightApi.update,
    onSuccess: (weight) => queryClient.setQueryData(QUERY_KEY, weight),
    // 입력 오류(violations)는 화면에서 입력칸에 연결한다
    meta: { skipGlobalErrorHandler: true },
  });
}
