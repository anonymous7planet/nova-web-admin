/** 통계 조회 훅 (TanStack Query). 오류는 화면에 직접 보여 준다 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { statisticsApi } from '../api/statisticsApi';
import type { StatisticsDays } from '../model/chart';
import type { StatisticsService } from '../model/types';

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

export function useMatchingSummary(days: StatisticsDays, service?: StatisticsService) {
  return useQuery({
    queryKey: ['statistics', 'matching', days, service ?? 'ALL'],
    queryFn: () => statisticsApi.matching(days, service),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useDailyMatching(days: StatisticsDays, service?: StatisticsService) {
  return useQuery({
    queryKey: ['statistics', 'matching-daily', days, service ?? 'ALL'],
    queryFn: () => statisticsApi.dailyMatching(days, service),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useMatchingWeightResults(days: StatisticsDays, service?: StatisticsService) {
  return useQuery({
    queryKey: ['statistics', 'matching-weights', days, service ?? 'ALL'],
    queryFn: () => statisticsApi.matchingWeights(days, service),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useMemberTypes() {
  return useQuery({
    queryKey: ['statistics', 'member-types'],
    queryFn: statisticsApi.memberTypes,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useApprovalStatistics() {
  return useQuery({
    queryKey: ['statistics', 'approvals'],
    queryFn: statisticsApi.approvals,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useFriendStatistics() {
  return useQuery({
    queryKey: ['statistics', 'friend'],
    queryFn: statisticsApi.friend,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useReviewStatistics(days: StatisticsDays) {
  return useQuery({
    queryKey: ['statistics', 'reviews', days],
    queryFn: () => statisticsApi.reviews(days),
    placeholderData: keepPreviousData,
    meta: { skipGlobalErrorHandler: true },
  });
}
