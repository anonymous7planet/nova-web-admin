/** 통계 타입 (nova-api member 서비스 `MemberStatisticsDto`, `MatchingStatisticsDto` 와 1:1) */
import type { MatchingWeight } from '@/shared/utils/matchingWeight';

/** `CountResponse`: 항목별 회원 수. 값을 정하지 않은 회원이 있을 때만 끝에 `UNKNOWN` 이 붙는다 */
export interface CountResponse {
  code: string;
  count: number;
}

/** `MembersResponse`: 일반 회원만 센다. 가입자 수가 아닌 숫자는 탈퇴한 회원을 뺀다 */
export interface MembersResponse {
  /** 가입 후 탈퇴한 사람도 포함 */
  todaySignups: number;
  yesterdaySignups: number;
  /** 정지 포함 */
  totalMembers: number;
  suspendedMembers: number;
  /** 최근 7일 안에 직접 로그인한 회원. 자동 로그인은 빠지므로 "활성 회원" 이 아니다 */
  recentLoginMembers: number;
  genders: CountResponse[];
  ageGroups: CountResponse[];
  /** 소개팅/맞선을 켜지 않은 회원은 세지 않아 합계가 전체 회원 수보다 작을 수 있다 */
  serviceModes: CountResponse[];
}

/** `DailySignupResponse`: 하루 가입자 수 */
export interface DailySignupResponse {
  /** `YYYY-MM-DD` (한국 시간) */
  date: string;
  count: number;
}

/** `RecommendationResponse`: 소개한 수와 회원의 반응 */
export interface RecommendationSummary {
  total: number;
  viewed: number;
  requested: number;
  viewRate: number | null;
  requestRate: number | null;
}

/** `SummaryResponse`: 매칭 현황. 탈퇴한 회원의 기록도 센다. 비율은 퍼센트(60.0)이고 계산할 기록이 없으면 null */
export interface MatchingSummaryResponse {
  /** 기간 안에 자동으로 소개한 것 */
  recommendations: RecommendationSummary;
  /** 기간 안에 관리자가 이어 준 소개. 두 회원에게 소개하면 2로 센다. 예전 서버는 주지 않는다 */
  manualRecommendations?: RecommendationSummary;
  /** 기간 안에 보낸 친구 요청의 지금 결과 */
  friendRequests: {
    total: number;
    /** 답을 기다리는 요청은 빼고 계산한다 */
    acceptanceRate: number | null;
  } & Record<FriendRequestResult, number>;
  /** 자동 소개의 점수 구간. 낮은 구간부터 10개 */
  scores: MatchingScoreResponse[];
}

/** 친구 요청의 결과. 모두 더하면 전체 요청 수다 */
export const FRIEND_REQUEST_RESULTS = [
  'accepted',
  'rejected',
  'pending',
  'expired',
  'cancelled',
  'separated',
] as const;
export type FriendRequestResult = (typeof FRIEND_REQUEST_RESULTS)[number];

/** `ScoreResponse`: 점수 구간별 소개 결과 */
export interface MatchingScoreResponse {
  from: number;
  to: number;
  recommendations: number;
  requests: number;
  friends: number;
}

/** `DailyResponse`: 하루 매칭 수. recommendations 는 자동과 수동을 더한 수, friends 는 수락한 날로 센다 */
export interface DailyMatchingResponse {
  /** `YYYY-MM-DD` (한국 시간) */
  date: string;
  recommendations: number;
  requests: number;
  friends: number;
}

/** `WeightResponse`: 소개 점수 비율별 결과 (자동 소개만). 비율은 소개한 수 기준 퍼센트(66.7) */
export interface MatchingWeightResult {
  weight: MatchingWeight;
  recommendations: number;
  viewed: number;
  requests: number;
  friends: number;
  viewRate: number | null;
  requestRate: number | null;
  friendRate: number | null;
}

export const STATISTICS_SERVICES = ['DATE', 'MATCH'] as const;
export type StatisticsService = (typeof STATISTICS_SERVICES)[number];

/** 아래 수는 분석가에게 5명보다 적으면 null 이다 */
export interface MemberTypeResponse {
  type: 'GENERAL' | 'DATE' | 'MATCH';
  total: number | null;
  normal: number | null;
  dormantSoon: number | null;
  dormant: number | null;
  suspended: number | null;
  todayStarted: number | null;
  todayStopped: number | null;
  todayWithdrawn: number | null;
}

export interface ApprovalStageResponse {
  stage: 'SIGNUP' | 'DATING' | 'MATCH';
  waiting: number | null;
  overdue: number | null;
  todayApplied: number | null;
  todayApproved: number | null;
  todayRejected: number | null;
}

export interface MaskedCount {
  code: string;
  count: number | null;
}

export interface FriendStatisticsResponse {
  activeMembers: number | null;
  genders: MaskedCount[];
  ageGroups: MaskedCount[];
  inactiveEnded: number | null;
}

export interface ReviewStageResponse {
  stage: 'SIGNUP' | 'DATING' | 'MATCH';
  approved: number | null;
  rejected: number | null;
  /** % */
  approvalRate: number | null;
  averageHours: number | null;
  rejectCategories: MaskedCount[];
  waiting: number | null;
  overdue: number | null;
}
