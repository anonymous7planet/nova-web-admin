/** 공지사항 조회·변경 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { noticeApi } from '../api/noticeApi';
import type { NoticeQuery } from '../model/noticeQuery';

const NOTICES_KEY = ['notices'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useNotices(query: NoticeQuery) {
  return useQuery({
    queryKey: [...NOTICES_KEY, 'list', query],
    queryFn: () => noticeApi.list(query),
    placeholderData: keepPreviousData,
    // 상태가 시간에 따라 바뀐다
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useNotice(noticeId: string) {
  return useQuery({
    queryKey: [...NOTICES_KEY, 'detail', noticeId],
    queryFn: () => noticeApi.get(noticeId),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 실패해도 다시 받는다 (다른 관리자가 먼저 바꿨을 수 있다) */
function useRefreshNotices() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: NOTICES_KEY });
}

export function useCreateNotice() {
  return useMutation({
    mutationFn: noticeApi.create,
    onSettled: useRefreshNotices(),
    // 입력 오류는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useUpdateNotice() {
  return useMutation({
    mutationFn: noticeApi.update,
    onSettled: useRefreshNotices(),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useChangeNoticeVisibility() {
  return useMutation({
    mutationFn: noticeApi.changeVisibility,
    onSettled: useRefreshNotices(),
  });
}

/** 삭제. 지운 글의 상세는 다시 받지 않고 캐시에서 지운다 */
export function useDeleteNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: noticeApi.remove,
    onSuccess: (_data, noticeId) => {
      queryClient.removeQueries({ queryKey: [...NOTICES_KEY, 'detail', String(noticeId)] });
      return queryClient.invalidateQueries({ queryKey: [...NOTICES_KEY, 'list'] });
    },
    // 다른 관리자가 먼저 지웠을 수 있다
    onError: () => queryClient.invalidateQueries({ queryKey: NOTICES_KEY }),
  });
}
