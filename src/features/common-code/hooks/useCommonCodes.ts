/** 공통 코드 관리 훅 (TanStack Query) */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { commonCodeApi } from '../api/commonCodeApi';

const QUERY_KEY = ['adminCommonCodes'];

export function useCommonCodes() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: commonCodeApi.list,
    staleTime: 0,
    // 오류는 화면에 직접 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 실패해도 목록을 다시 받는다 (다른 관리자가 먼저 바꿨을 수 있다) */
function useRefreshCodes() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });
}

export function useCreateCode() {
  return useMutation({
    mutationFn: commonCodeApi.create,
    onSettled: useRefreshCodes(),
    // 입력 오류는 폼에서 입력칸에 연결한다
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useUpdateCode() {
  return useMutation({
    mutationFn: commonCodeApi.update,
    onSettled: useRefreshCodes(),
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useChangeCodeVisibility() {
  return useMutation({
    mutationFn: commonCodeApi.changeVisibility,
    onSettled: useRefreshCodes(),
  });
}
