/** 통계 조회 훅 (TanStack Query). 오류는 화면에 직접 보여 준다 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { statisticsApi } from '../api/statisticsApi';
import type { StatisticsDays } from '../model/chart';

export function useMemberStatistics() {
  return useQuery({
    queryKey: ['statistics', 'members'],
    queryFn: statisticsApi.members,
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 기간을 바꾸는 동안에는 이전 그래프를 그대로 보여 준다 */
export function useDailySignups(days: StatisticsDays) {
  return useQuery({
    queryKey: ['statistics', 'signups', days],
    queryFn: () => statisticsApi.signups(days),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useMatchingSummary(days: StatisticsDays) {
  return useQuery({
    queryKey: ['statistics', 'matching', days],
    queryFn: () => statisticsApi.matching(days),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useDailyMatching(days: StatisticsDays) {
  return useQuery({
    queryKey: ['statistics', 'matching-daily', days],
    queryFn: () => statisticsApi.dailyMatching(days),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useMatchingWeightResults(days: StatisticsDays) {
  return useQuery({
    queryKey: ['statistics', 'matching-weights', days],
    queryFn: () => statisticsApi.matchingWeights(days),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}
