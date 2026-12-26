/** 신고 조회·검토 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRefreshTodos } from '@/shared/hooks/useRefreshTodos';
import { reportApi } from '../api/reportApi';
import type { ReportQuery } from '../model/reportQuery';

const REPORTS_KEY = ['reports'];

/** 오류를 화면에 직접 보여 주는 조회·변경 */
const SHOW_ERROR_ON_PAGE = { skipGlobalErrorHandler: true };

export function useReports(query: ReportQuery) {
  return useQuery({
    queryKey: [...REPORTS_KEY, 'list', query],
    queryFn: () => reportApi.list(query),
    placeholderData: keepPreviousData,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

export function useReport(reportId: string) {
  return useQuery({
    queryKey: [...REPORTS_KEY, 'detail', reportId],
    queryFn: () => reportApi.get(reportId),
    // 다른 관리자가 먼저 처리했을 수 있어 열 때마다 새로 받는다
    staleTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 신고된 대화. 받을 때마다 활동 기록이 남으므로 화면에 있는 동안 한 번만 받고, 떠나면 바로 지운다 */
export function useReportMessages(reportId: number) {
  return useQuery({
    queryKey: ['reportMessages', reportId],
    queryFn: () => reportApi.messages(reportId),
    staleTime: Infinity,
    gcTime: 0,
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 신고 1차 검토 */
export function useReviewReport() {
  const refreshTodos = useRefreshTodos();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reportApi.handle,
    onSuccess: refreshTodos,
    // 실패해도 다시 받는다 (다른 관리자가 먼저 처리했으면 그 결과가 보인다)
    onSettled: () => queryClient.invalidateQueries({ queryKey: REPORTS_KEY }),
    // 오류는 폼에서 처리한다
    meta: SHOW_ERROR_ON_PAGE,
  });
}

/** 신고 2차 확인. 확정하면 제재하므로 제재와 회원 정보도 다시 받는다 */
export function useConfirmReport() {
  const refreshTodos = useRefreshTodos();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reportApi.confirm,
    onSuccess: refreshTodos,
    onSettled: () =>
      Promise.all(
        [REPORTS_KEY, ['sanctions'], ['members']].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
    meta: SHOW_ERROR_ON_PAGE,
  });
}
