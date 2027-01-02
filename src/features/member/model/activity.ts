/** 회원의 활동 정보 (nova-api `AdminMemberActivityDto`). 글자는 HTML 이 아니므로 글자로만 보여 준다 */
import type { SanctionType, ViolationCode } from '@/shared/api/moderation';
import type { Application } from './approval';

/** 이상형의 코드 목록 항목. 이름은 서버의 같은 이름 코드 묶음에서 찾는다 */
export const PREFERENCE_CODES = [
  ['bodyTypes', 'bodyType'],
  ['mbtis', 'mbti'],
  ['bloodTypes', 'bloodType'],
  ['religions', 'religion'],
  ['jobCategories', 'jobCategory'],
  ['educationLevels', 'educationLevel'],
  ['incomeRanges', 'incomeRange'],
  ['maritalStatuses', 'maritalStatus'],
  ['marriagePlans', 'marriagePlan'],
] as const;

type PreferenceCodeKey = (typeof PREFERENCE_CODES)[number][0];

export type Preference = Partial<Record<PreferenceCodeKey, string[] | null>> & {
  minAge?: number | null;
  maxAge?: number | null;
  minHeight?: number | null;
  maxHeight?: number | null;
  cities?: string[] | null;
};

export interface ActivityReport {
  reportId: number;
  reason: ViolationCode;
  description: string | null;
  status: string;
  reportedAt: string;
}

export interface ActivitySanction {
  sanctionId: number;
  type: SanctionType;
  violation: ViolationCode;
  points: number;
  startedAt: string;
  endsAt: string | null;
  cancelledAt: string | null;
}

export interface ActivityInquiry {
  inquiryId: number;
  category: string;
  title: string;
  content: string;
  inquiredAt: string;
  answer: string | null;
  answeredAt: string | null;
}

export interface MemberActivities {
  preference: Preference | null;
  preferenceRequired: boolean;
  signupApplications: Application[];
  datingApplications: Application[];
  /** 맞선 승인 기록 (최신 순) */
  matchApplications?: Application[];
  counts: {
    recommendations: number;
    friendRequestsSent: number;
    friendRequestsReceived: number;
    friends: number;
    blocks: number;
  };
  reportsMade: ActivityReport[];
  reportsReceived: ActivityReport[];
  sanctions: ActivitySanction[];
  inquiries: ActivityInquiry[];
  /** 매니저에게는 null */
  surveyAnswers:
    | {
        question: string;
        /** 주관식은 null */
        choiceNo: number | null;
        answerText?: string | null;
        /** 고른 보기 글. 주관식은 null */
        choiceText?: string | null;
        answeredOn: string;
      }[]
    | null;
}

/** 회원 상태가 바뀐 기록 (nova-api `StatusChangeResponse`) */
export interface StatusChange {
  changedAt: string;
  /** 가입이면 null */
  from: string | null;
  to: string;
  reason: string | null;
  /** 본인·자동이면 null */
  actorLoginId: string | null;
}

export interface AccessDay {
  /** YYYY-MM-DD */
  date: string;
  count: number;
  lastAt: string;
}

export interface AccessLog {
  loggedAt: string;
  deviceId: string | null;
  deviceType: string | null;
  appVersion: string | null;
  /** 매니저에게는 null */
  ipAddress: string | null;
}
