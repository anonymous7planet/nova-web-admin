/** 가입 인원 제한 조회·변경 훅 (TanStack Query) */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { signupLimitApi } from '../api/signupLimitApi';

const QUERY_KEY = ['signupLimit'];

export function useSignupLimit() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: signupLimitApi.get,
    // 지금 인원이 계속 바뀌므로 화면을 열 때마다 새로 받는다
    staleTime: 0,
    // 오류는 화면에 직접 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useUpdateSignupLimit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signupLimitApi.update,
    onSuccess: (limit) => queryClient.setQueryData(QUERY_KEY, limit),
    // 입력 오류(violations)는 화면에서 입력칸에 연결한다
    meta: { skipGlobalErrorHandler: true },
  });
}
