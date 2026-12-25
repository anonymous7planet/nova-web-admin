/** FAQ 조회·변경 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { faqApi } from '../api/faqApi';
import type { FaqQuery } from '../model/faqQuery';

const FAQS_KEY = ['faqs'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useFaqs(query: FaqQuery) {
  return useQuery({
    queryKey: [...FAQS_KEY, 'list', query],
    queryFn: () => faqApi.list(query),
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useFaq(faqId: string) {
  return useQuery({
    queryKey: [...FAQS_KEY, 'detail', faqId],
    queryFn: () => faqApi.get(faqId),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 실패해도 다시 받는다 (다른 관리자가 먼저 바꿨을 수 있다) */
function useRefreshFaqs() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: FAQS_KEY });
}

export function useCreateFaq() {
  return useMutation({
    mutationFn: faqApi.create,
    onSettled: useRefreshFaqs(),
    // 입력 오류는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useUpdateFaq() {
  return useMutation({
    mutationFn: faqApi.update,
    onSettled: useRefreshFaqs(),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useChangeFaqVisibility() {
  return useMutation({
    mutationFn: faqApi.changeVisibility,
    onSettled: useRefreshFaqs(),
  });
}

/** 삭제. 지운 글의 상세는 다시 받지 않고 캐시에서 지운다 */
export function useDeleteFaq() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: faqApi.remove,
    onSuccess: (_data, faqId) => {
      queryClient.removeQueries({ queryKey: [...FAQS_KEY, 'detail', String(faqId)] });
      return queryClient.invalidateQueries({ queryKey: [...FAQS_KEY, 'list'] });
    },
    // 다른 관리자가 먼저 지웠을 수 있다
    onError: () => queryClient.invalidateQueries({ queryKey: FAQS_KEY }),
  });
}
