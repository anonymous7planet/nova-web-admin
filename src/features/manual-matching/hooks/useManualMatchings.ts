/** 수동 매칭 조회·소개 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { manualMatchingApi } from '../api/manualMatchingApi';

const KEY = ['manual-matchings'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useMatchingCandidates(userUuid: string, page: number) {
  return useQuery({
    queryKey: [...KEY, 'candidates', userUuid, page],
    queryFn: () => manualMatchingApi.candidates(userUuid, page),
    // 그사이 정지·차단·소개됐을 수 있으므로 화면을 열 때마다 새로 받는다
    staleTime: 0,
    // 다른 회원의 후보가 잠깐이라도 보이면 잘못 이어 줄 수 있어, 같은 회원일 때만 이전 목록을 둔다
    placeholderData: (previous, query) => (query?.queryKey[2] === userUuid ? previous : undefined),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useManualMatchings(page: number, size: number) {
  return useQuery({
    queryKey: [...KEY, 'list', page, size],
    queryFn: () => manualMatchingApi.list(page, size),
    staleTime: 0,
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 실패해도 후보를 다시 받는다 (그사이 이어 줄 수 없게 됐을 수 있다) */
export function useCreateManualMatching() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: manualMatchingApi.create,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
    // 입력 오류는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}
