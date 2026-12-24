/** 팝업·배너 조회·변경 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { displayApi } from '../api/displayApi';
import type { DisplayQuery } from '../model/displayQuery';

const DISPLAYS_KEY = ['displays'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useDisplays(query: DisplayQuery) {
  return useQuery({
    queryKey: [...DISPLAYS_KEY, 'list', query],
    queryFn: () => displayApi.list(query),
    placeholderData: keepPreviousData,
    // 상태가 시간에 따라 바뀐다
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useDisplay(displayId: string) {
  return useQuery({
    queryKey: [...DISPLAYS_KEY, 'detail', displayId],
    queryFn: () => displayApi.get(displayId),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 실패해도 다시 받는다 (다른 관리자가 먼저 바꿨을 수 있다) */
function useRefreshDisplays() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: DISPLAYS_KEY });
}

export function useCreateDisplay() {
  return useMutation({
    mutationFn: displayApi.create,
    onSettled: useRefreshDisplays(),
    // 입력 오류는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useUpdateDisplay() {
  return useMutation({
    mutationFn: displayApi.update,
    onSettled: useRefreshDisplays(),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useChangeDisplayVisibility() {
  return useMutation({
    mutationFn: displayApi.changeVisibility,
    onSettled: useRefreshDisplays(),
  });
}
