/** 관리자 인원 제한 조회·변경 훅 (TanStack Query) */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminAccountApi } from '../api/adminAccountApi';

const QUERY_KEY = ['adminAccountLimit'];

export function useAccountLimit() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: adminAccountApi.getLimit,
    // 지금 인원이 바뀔 수 있어 화면을 열 때마다 새로 받는다
    staleTime: 0,
    // 오류는 화면에 직접 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useUpdateAccountLimit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminAccountApi.updateLimit,
    onSuccess: (limit) => queryClient.setQueryData(QUERY_KEY, limit),
    // 입력 오류(violations)는 화면에서 입력칸에 연결한다
    meta: { skipGlobalErrorHandler: true },
  });
}
