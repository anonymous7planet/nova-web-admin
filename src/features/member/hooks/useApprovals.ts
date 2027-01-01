/** 가입 심사 조회·결정 훅. 키를 회원과 같이 써서 승인·반려하면 함께 다시 받는다 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRefreshTodos } from '@/shared/hooks/useRefreshTodos';
import { approvalApi } from '../api/approvalApi';
import type { ApplicationQuery, DecisionRequest, ReviewStage } from '../model/approval';
import type { RejectRequest } from '../model/types';

const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useApplications(stage: ReviewStage, query: ApplicationQuery) {
  return useQuery({
    queryKey: ['members', 'applications', stage, query],
    queryFn: () => approvalApi.list(stage, query),
    placeholderData: keepPreviousData,
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 심사 상세를 연다. 여는 것이 곧 담당을 맡는 것이라 POST 다 */
export function useReview(stage: ReviewStage, userUuid: string) {
  return useQuery({
    queryKey: ['members', 'review', stage, userUuid],
    queryFn: () => approvalApi.open(stage, userUuid),
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

function useDecisionMutation<T>(mutationFn: (request: T) => Promise<void>) {
  const refreshTodos = useRefreshTodos();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: refreshTodos,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['members'] }),
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useAssignees(stage: ReviewStage) {
  return useQuery({
    queryKey: ['members', 'assignees', stage],
    queryFn: () => approvalApi.assignees(stage),
  });
}

/** 담당자 변경. 오류는 공통 알림으로 보여 준다 */
export function useChangeAssignee(stage: ReviewStage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userUuid, loginId }: { userUuid: string; loginId: string }) =>
      approvalApi.changeAssignee(stage, userUuid, loginId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['members'] }),
  });
}

export const useApproveApplication = (stage: ReviewStage) =>
  useDecisionMutation((userUuid: string) => approvalApi.approve(stage, userUuid));
export const useRejectApplication = (stage: ReviewStage) =>
  useDecisionMutation((request: RejectRequest) => approvalApi.reject(stage, request));
export const useDecideRejection = (stage: ReviewStage) =>
  useDecisionMutation((request: DecisionRequest) => approvalApi.decide(stage, request));
export const useDecideAppeal = (stage: ReviewStage) =>
  useDecisionMutation((request: { userUuid: string; accept: boolean }) =>
    approvalApi.decideAppeal(stage, request),
  );

/** 같은 목록(상태 또는 이의)에서 앞뒤 신청의 회원. 목록의 앞 100건 안에서 찾는다 */
export function useNeighbors(
  stage: ReviewStage,
  userUuid: string,
  filter: Pick<ApplicationQuery, 'status' | 'appealOnly'> | undefined,
) {
  const query = { ...filter, page: 0, size: 100 };
  const { data } = useQuery({
    queryKey: ['members', 'applications', stage, query],
    queryFn: () => approvalApi.list(stage, query),
    enabled: filter !== undefined,
    meta: SHOW_ERROR_ON_PAGE,
  });
  const uuids = data?.content.map((item) => item.userUuid) ?? [];
  const index = uuids.indexOf(userUuid);
  return index < 0 ? {} : { previous: uuids[index - 1], next: uuids[index + 1] };
}

/** 다음에 심사할 신청의 회원. 없거나 목록을 못 받으면 `undefined` (이미 처리는 끝났으므로 알리지 않는다) */
export const findNextApplication = (stage: ReviewStage, currentUuid: string) =>
  approvalApi
    .list(stage, { status: 'WAITING', page: 0, size: 2 })
    .then((list) => list.content.find((item) => item.userUuid !== currentUuid)?.userUuid)
    .catch(() => undefined);
