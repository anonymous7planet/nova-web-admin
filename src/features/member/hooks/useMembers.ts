/** 회원 관리 조회·변경 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRefreshTodos } from '@/shared/hooks/useRefreshTodos';
import { memberApi } from '../api/memberApi';
import type { MemberQuery } from '../model/memberQuery';
import type { MemberType } from '../model/types';

const MEMBERS_KEY = ['members'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

/** 회원 목록. `type` 을 주면 그 구분의 회원만 */
export function useMembers(query: MemberQuery, type?: MemberType) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'list', type, query],
    queryFn: () => memberApi.list(query, type),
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

export function useMemberActivities(userUuid: string) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'activities', userUuid],
    queryFn: () => memberApi.activities(userUuid),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useStatusHistory(userUuid: string) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'statusHistory', userUuid],
    queryFn: () => memberApi.statusHistory(userUuid),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useAccessDays(userUuid: string, page: number) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'accessDays', userUuid, page],
    queryFn: () => memberApi.accessDays(userUuid, page),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useAccessLogs(userUuid: string, date: string) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'accessLogs', userUuid, date],
    queryFn: () => memberApi.accessLogs(userUuid, date),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: memberApi.resetPassword,
    // 입력 오류는 사유 폼에서 보여 준다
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

/** 로그인한 기기. 정지하면 모두 로그아웃되므로 회원 정보와 함께 다시 받는다 */
export function useMemberSessions(userUuid: string) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'sessions', userUuid],
    queryFn: () => memberApi.sessions(userUuid),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 강제 로그아웃. 끝나면 그 회원의 기기 목록을 다시 받는다 */
export function useForceLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memberApi.logout,
    onSettled: (_data, _error, { userUuid }) =>
      queryClient.invalidateQueries({ queryKey: [...MEMBERS_KEY, 'sessions', userUuid] }),
    // 입력 오류(violations)는 폼에서 입력칸에 연결한다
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

/** 가입 승인. 끝나면 목록과 상세를 다시 받는다 */
export function useApproveMember() {
  const refreshTodos = useRefreshTodos();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memberApi.approve,
    onSuccess: refreshTodos,
    onSettled: () => queryClient.invalidateQueries({ queryKey: MEMBERS_KEY }),
  });
}

/** 가입 반려. 끝나면 목록과 상세를 다시 받는다 */
export function useRejectMember() {
  const refreshTodos = useRefreshTodos();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memberApi.reject,
    onSuccess: refreshTodos,
    onSettled: () => queryClient.invalidateQueries({ queryKey: MEMBERS_KEY }),
    // 입력 오류(violations)는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useMemberMemos(userUuid: string, page: number) {
  return useQuery({
    queryKey: [...MEMBERS_KEY, 'memos', userUuid, page],
    queryFn: () => memberApi.memos(userUuid, page),
    placeholderData: keepPreviousData,
    // 다른 관리자가 썼을 수 있어 열 때마다 새로 받는다
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 메모 쓰기. 끝나면 그 회원의 메모를 다시 받는다 */
export function useCreateMemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memberApi.createMemo,
    onSettled: (_data, _error, { userUuid }) =>
      queryClient.invalidateQueries({ queryKey: [...MEMBERS_KEY, 'memos', userUuid] }),
    // 입력 오류(violations)는 폼에서 입력칸에 연결한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 메모 삭제. 실패해도 다시 받는다 (다른 관리자가 먼저 지웠을 수 있다) */
export function useDeleteMemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: memberApi.deleteMemo,
    onSettled: (_data, _error, { userUuid }) =>
      queryClient.invalidateQueries({ queryKey: [...MEMBERS_KEY, 'memos', userUuid] }),
  });
}
