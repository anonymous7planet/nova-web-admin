/**
 * 통계 API (nova-api member 서비스 `AdminMemberStatisticsController`, `AdminMatchingStatisticsController`)
 *
 * 분석가를 포함한 모든 관리자가 볼 수 있다. 조회할 때마다 관리자 활동 기록에 남는다.
 *
 * | 함수 | API |
 * |---|---|
 * | members | GET /api/member/v1/admin/statistics/members |
 * | signups | GET /api/member/v1/admin/statistics/signups |
 * | matching | GET /api/member/v1/admin/statistics/matching |
 * | dailyMatching | GET /api/member/v1/admin/statistics/matching/daily |
 * | matchingWeights | GET /api/member/v1/admin/statistics/matching/weights |
 * | memberTypes | GET /api/member/v1/admin/statistics/member-types |
 * | approvals | GET /api/member/v1/admin/statistics/approvals |
 * | friend | GET /api/member/v1/admin/statistics/friend |
 * | reviews | GET /api/member/v1/admin/statistics/reviews |
 */
import { http } from '@/shared/api/http';
import type { StatisticsDays } from '../model/chart';
import type {
  ApprovalStageResponse,
  DailyMatchingResponse,
  DailySignupResponse,
  MatchingSummaryResponse,
  MatchingWeightResult,
  FriendStatisticsResponse,
  MembersResponse,
  MemberTypeResponse,
  ReviewStageResponse,
  StatisticsService,
} from '../model/types';

const STATISTICS = '/api/member/v1/admin/statistics';

export const statisticsApi = {
  members: () => http.get<MembersResponse>(`${STATISTICS}/members`),
  /** 오래된 날부터 오늘까지. 가입자가 없는 날은 0 */
  signups: (days: StatisticsDays) =>
    http.get<DailySignupResponse[]>(`${STATISTICS}/signups`, { params: { days } }),
  /** `service` 가 없으면 소개팅·맞선을 합친다 */
  matching: (days: StatisticsDays, service?: StatisticsService) =>
    http.get<MatchingSummaryResponse>(`${STATISTICS}/matching`, { params: { days, service } }),
  /** 오래된 날부터 오늘까지. 기록이 없는 날은 0 */
  dailyMatching: (days: StatisticsDays, service?: StatisticsService) =>
    http.get<DailyMatchingResponse[]>(`${STATISTICS}/matching/daily`, {
      params: { days, service },
    }),
  /** 최근 비율부터. 기간 안에 쓰지 않은 비율은 나오지 않는다 */
  matchingWeights: (days: StatisticsDays, service?: StatisticsService) =>
    http.get<MatchingWeightResult[]>(`${STATISTICS}/matching/weights`, {
      params: { days, service },
    }),
  memberTypes: () => http.get<MemberTypeResponse[]>(`${STATISTICS}/member-types`),
  approvals: () => http.get<ApprovalStageResponse[]>(`${STATISTICS}/approvals`),
  friend: () => http.get<FriendStatisticsResponse>(`${STATISTICS}/friend`),
  reviews: (days: StatisticsDays) =>
    http.get<ReviewStageResponse[]>(`${STATISTICS}/reviews`, { params: { days } }),
};
