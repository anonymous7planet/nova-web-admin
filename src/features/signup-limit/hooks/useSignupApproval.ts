/** 가입 승인제 설정 조회·변경 훅 (TanStack Query) */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { signupApprovalApi } from '../api/signupApprovalApi';

const QUERY_KEY = ['signupApproval'];

export function useSignupApproval() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: signupApprovalApi.get,
    // 다른 관리자가 바꿨을 수 있으므로 화면을 열 때마다 새로 받는다
    staleTime: 0,
    // 오류는 화면에 직접 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useUpdateSignupApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signupApprovalApi.update,
    onSuccess: (setting) => queryClient.setQueryData(QUERY_KEY, setting),
  });
}
