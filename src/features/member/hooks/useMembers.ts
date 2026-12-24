/** 회원 관리 조회·변경 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { memberApi } from '../api/memberApi';
import type { MemberQuery } from '../model/memberQuery';

const MEMBERS_KEY = ['members'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useMembers(query: MemberQuery) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'list', query],
    queryFn: () => memberApi.list(query),
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 이메일·휴대폰으로 찾기. 입력한 개인정보를 캐시에 남기지 않는다 */
export function useMemberSearch() {
  return useMutation({
    mutationFn: memberApi.search,
    gcTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useMember(userUuid: string) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'detail', userUuid],
    queryFn: () => memberApi.get(userUuid),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useMemberPhoto(url: string) {
  return useQuery({
    queryKey: ['memberPhoto', url],
    queryFn: () => memberApi.photo(url),
    staleTime: Infinity, // 사진을 바꾸면 주소가 바뀐다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 정지. 끝나면 목록과 상세를 다시 받는다 */
export function useSuspendMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memberApi.suspend,
    onSettled: () => queryClient.invalidateQueries({ queryKey: MEMBERS_KEY }),
    // 입력 오류(violations)는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 정지 해제. 끝나면 목록과 상세를 다시 받는다 */
export function useResumeMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memberApi.resume,
    onSettled: () => queryClient.invalidateQueries({ queryKey: MEMBERS_KEY }),
  });
}
