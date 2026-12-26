/** 문의 조회·답변 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRefreshTodos } from '@/shared/hooks/useRefreshTodos';
import { inquiryApi } from '../api/inquiryApi';
import type { InquiryQuery } from '../model/inquiryQuery';

const INQUIRIES_KEY = ['inquiries'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useInquiries(query: InquiryQuery) {
  return useQuery({
    queryKey: [...INQUIRIES_KEY, 'list', query],
    queryFn: () => inquiryApi.list(query),
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useInquiry(inquiryId: string) {
  return useQuery({
    queryKey: [...INQUIRIES_KEY, 'detail', inquiryId],
    queryFn: () => inquiryApi.get(inquiryId),
    // 다른 관리자가 먼저 답변했을 수 있어 열 때마다 새로 받는다
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useAnswerInquiry() {
  const refreshTodos = useRefreshTodos();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: inquiryApi.answer,
    onSuccess: refreshTodos,
    // 실패해도 다시 받는다 (다른 관리자가 먼저 답변했으면 그 답변이 보인다)
    onSettled: () => queryClient.invalidateQueries({ queryKey: INQUIRIES_KEY }),
    // 오류는 폼에서 처리한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}
