/** 회원 통계 조회 훅 (TanStack Query). 오류는 화면에 직접 보여 준다 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { statisticsApi } from '../api/statisticsApi';
import type { SignupDays } from '../model/chart';

export function useMemberStatistics() {
  return useQuery({
    queryKey: ['statistics', 'members'],
    queryFn: statisticsApi.members,
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 기간을 바꾸는 동안에는 이전 그래프를 그대로 보여 준다 */
export function useDailySignups(days: SignupDays) {
  return useQuery({
    queryKey: ['statistics', 'signups', days],
    queryFn: () => statisticsApi.signups(days),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}
