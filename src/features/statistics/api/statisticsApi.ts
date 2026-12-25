/**
 * 통계 API (nova-api auth 서비스 `AdminMemberStatisticsController`, `AdminMatchingStatisticsController`)
 *
 * 분석가를 포함한 모든 관리자가 볼 수 있다. 조회할 때마다 관리자 활동 기록에 남는다.
 *
 * | 함수 | API |
 * |---|---|
 * | members | GET /api/auth/v1/admin/statistics/members |
 * | signups | GET /api/auth/v1/admin/statistics/signups |
 * | matching | GET /api/auth/v1/admin/statistics/matching |
 * | dailyMatching | GET /api/auth/v1/admin/statistics/matching/daily |
 */
import { http } from '@/shared/api/http';
import type { StatisticsDays } from '../model/chart';
import type {
  DailyMatchingResponse,
  DailySignupResponse,
  MatchingSummaryResponse,
  MembersResponse,
} from '../model/types';

const STATISTICS = '/api/auth/v1/admin/statistics';

export const statisticsApi = {
  members: () => http.get<MembersResponse>(`${STATISTICS}/members`),
  /** 오래된 날부터 오늘까지. 가입자가 없는 날은 0 */
  signups: (days: StatisticsDays) =>
    http.get<DailySignupResponse[]>(`${STATISTICS}/signups`, { params: { days } }),
  matching: (days: StatisticsDays) =>
    http.get<MatchingSummaryResponse>(`${STATISTICS}/matching`, { params: { days } }),
  /** 오래된 날부터 오늘까지. 기록이 없는 날은 0 */
  dailyMatching: (days: StatisticsDays) =>
    http.get<DailyMatchingResponse[]>(`${STATISTICS}/matching/daily`, { params: { days } }),
};
