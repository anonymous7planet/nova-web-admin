/** 관리자 계정 조회·변경 훅 (TanStack Query) */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminAccountApi } from '../api/adminAccountApi';

const QUERY_KEY = ['adminAccounts'];

export function useAdminAccounts() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: adminAccountApi.list,
    staleTime: 0,
    // 오류는 화면에 직접 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 실패해도 목록을 다시 받는다 (다른 관리자가 먼저 바꿨을 수 있다) */
function useRefreshAccounts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });
}

export function useCreateAccount() {
  return useMutation({
    mutationFn: adminAccountApi.create,
    onSettled: useRefreshAccounts(),
    gcTime: 0, // 초기 비밀번호가 든 응답을 캐시에 남기지 않는다
    // 입력 오류와 중복 아이디는 폼에서 입력칸에 연결한다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useResetAccountPassword() {
  return useMutation({
    mutationFn: adminAccountApi.resetPassword,
    onSettled: useRefreshAccounts(),
    gcTime: 0, // 초기 비밀번호가 든 응답을 캐시에 남기지 않는다
  });
}

export function useSuspendAccount() {
  return useMutation({ mutationFn: adminAccountApi.suspend, onSettled: useRefreshAccounts() });
}

export function useResumeAccount() {
  return useMutation({ mutationFn: adminAccountApi.resume, onSettled: useRefreshAccounts() });
}

export function useChangeAccountRole() {
  return useMutation({ mutationFn: adminAccountApi.changeRole, onSettled: useRefreshAccounts() });
}

export function useDeleteAccount() {
  return useMutation({ mutationFn: adminAccountApi.remove, onSettled: useRefreshAccounts() });
}
