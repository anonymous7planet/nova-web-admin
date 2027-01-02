/** 가입 심사 타입 (nova-api member 서비스 `SignupApprovalDto` 와 1:1) */
import type { RejectType } from './types';

/** 심사 단계. 맞선은 관리자 이상만 심사한다 */
export const REVIEW_STAGES = ['signup', 'dating', 'match'] as const;
export type ReviewStage = (typeof REVIEW_STAGES)[number];

/** 매니저가 30일·영구 반려를 올릴 수 있는 단계. 맞선은 관리자가 바로 결정한다 */
export const ESCALATION_STAGES: readonly ReviewStage[] = ['signup', 'dating'];

const HOUR_MS = 60 * 60 * 1000;

/** 심사 목표 시간. 넘으면 빨갛게 보인다 */
export const LATE_MS: Record<ReviewStage, number> = {
  signup: 24 * HOUR_MS,
  dating: 24 * HOUR_MS,
  match: 72 * HOUR_MS,
};

export const APPLICATION_STATUSES = ['WAITING', 'ESCALATED', 'APPROVED', 'REJECTED'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number] | 'CANCELLED';
export type AppealStatus = 'WAITING' | 'ACCEPTED' | 'DECLINED';

/** 목록 한 줄 */
export interface ApplicationItem {
  userUuid: string;
  nickname: string | null;
  attemptNo: number;
  status: ApplicationStatus;
  rejectType: RejectType | null;
  appealStatus: AppealStatus | null;
  appliedAt: string;
  /** 담당자 "이름(아이디)". 없으면 null */
  assignee: string | null;
  /** 담당자나 최고관리자가 지금 열어 보고 있는지 */
  inReview?: boolean;
}

/** 담당자로 고를 수 있는 계정 */
export interface Assignee {
  loginId: string;
  name: string;
}

export interface ApplicationList {
  counts: Partial<Record<ApplicationStatus, number>>;
  totalElements: number;
  content: ApplicationItem[];
}

/** 담당자 검색: 나, 없음, 다른 관리자 */
export const ASSIGNEE_FILTERS = ['ME', 'NONE', 'OTHER'] as const;
export type AssigneeFilter = (typeof ASSIGNEE_FILTERS)[number];

export type ApplicationQuery = {
  assignee?: AssigneeFilter;
  status?: ApplicationStatus;
  appealOnly?: boolean;
  page: number;
  size: number;
};

/** 심사 기록 한 건 (최근 것이 앞) */
export interface Application {
  attemptNo: number;
  status: ApplicationStatus;
  rejectType: RejectType | null;
  rejectCategory?: string | null;
  reason: string | null;
  managerOpinion: string | null;
  decisionNote: string | null;
  appliedAt: string;
  decidedAt: string | null;
  appealContent: string | null;
  appealStatus: AppealStatus | null;
}

/** `editable` 이 false 면 담당자가 아니거나, 다른 관리자가 심사 중이거나, 끝난 신청이다 */
export interface Review {
  editable: boolean;
  assignee: string | null;
  /** 지난번 반려 때와 달라진 항목. 처음 신청이거나 비교할 기록이 없으면 null */
  changedItems?: string[] | null;
  applications: Application[];
  /** 같은 본인인증으로 만들었던 다른 계정의 기록 */
  pastAccounts?: PastAccount[];
  /** 지난 반려 때의 사진 파일 이름 */
  previousPhotos?: string[];
}

export interface PastAccount {
  joinedAt: string;
  /** 탈퇴하지 않았으면 null */
  withdrawnAt: string | null;
  /** 모든 단계, 최근 것부터 */
  applications: Application[];
}

export const DECISIONS = ['UPHOLD', 'CHANGE', 'APPROVE', 'RETURN'] as const;
export type Decision = (typeof DECISIONS)[number];

/** 올라온 반려 결정. `UPHOLD` 가 아니면 `note` 필수, `CHANGE` 는 `type` 도 필수 */
export interface DecisionRequest {
  userUuid: string;
  decision: Decision;
  type?: RejectType;
  note?: string;
}
