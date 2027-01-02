/** 회원 관리 타입 (nova-api member 서비스 `AdminMemberDto` 와 1:1) */
import type { YesNo } from '@/shared/api/codes';

/** `UserStatusCode` */
export const MEMBER_STATUSES = ['PENDING', 'NORMAL', 'SUSPENDED', 'WITHDRAWN'] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

/** `SignupApprovalCode`. 승인 없이 가입한 회원도 APPROVED */
export const SIGNUP_APPROVALS = ['WAITING', 'REJECTED', 'APPROVED'] as const;
export type SignupApproval = (typeof SIGNUP_APPROVALS)[number];

/** `ServiceModeCode` */
export const SERVICE_MODES = ['NONE', 'DATE', 'MATCH_PENDING', 'MATCH'] as const;
export type ServiceMode = (typeof SERVICE_MODES)[number];

/**
 * `MemberTypeCode`: 겹치지 않는 회원 구분. 일반회원(소개팅/맞선을 켜지 않음), 소개팅 회원, 맞선 회원.
 * 가입 승인을 기다리는 회원은 어느 구분에도 나오지 않는다
 */
export type MemberType = 'GENERAL' | 'DATE' | 'MATCH';

/** `GenderCode` */
export const GENDERS = ['M', 'F', 'O'] as const;
export type Gender = (typeof GENDERS)[number];

/** `AdminMemberDto.MemberSummary`. 이름은 서버가 가려서 준다 (홍*동) */
export interface MemberSummary {
  userUuid: string;
  /** 개인정보가 지워진 탈퇴 회원은 null */
  nickname: string | null;
  name: string | null;
  status: MemberStatus;
  /** 소개팅/맞선을 켜지 않았거나 개인정보가 지워졌으면 null */
  serviceMode: ServiceMode | null;
  gender: Gender | null;
  birthDate: string | null;
  joinedAt: string;
  lastLoginAt: string | null;
  /** 마지막 접속 일시 (자동 로그인 포함, 하루 한 번 갱신) */
  lastAccessAt?: string | null;
  /** 휴면이 된 일시. 휴면이 아니면 null. 로그인하면 풀린다 */
  dormantAt?: string | null;
  reportCount: number | null;
  approval: SignupApproval;
  /** 소개팅/맞선을 켠 정상 회원만. 받는 중, 7일 이상 미접속이라 제외, 필수 항목이 모자라 제외 */
  introductionState?: 'RECEIVING' | 'INACTIVE' | 'INCOMPLETE' | null;
  /** 받은 친구 요청의 수락률 (%). 받은 요청이 없으면 null */
  acceptRate?: number | null;
}

/** `ProfileImageDto.ImageResponse`. 사진은 로그인 토큰을 보내야 받을 수 있다 */
export interface ImageResponse {
  imageId: number;
  sortOrder: number;
  isMain: YesNo;
  /** 증명사진인지 (최대 1장). 소개팅/맞선을 켠 회원은 꼭 있어야 한다 */
  isIdPhoto: YesNo;
  url: string;
}

/** `MemberProfileDto.MyInfoResponse`. 가입할 때는 닉네임·사진·관심사만 받아 나머지는 null 일 수 있다 */
export interface MemberInfo {
  account: {
    /** 탈퇴 후 같은 정보로 다시 가입한 예전 계정은 이메일·휴대폰이 null */
    email: string | null;
    name: string | null;
    phoneNumber: string | null;
    city: string | null;
    district: string | null;
    loginProvider: string | null;
    agreements: { isMarketingAgreed: YesNo | null } | null;
  };
  birthDate: string | null;
  gender: Gender | null;
  height: number | null;
  mbti: string | null;
  bloodType: string | null;
  educationLevel: string | null;
  elementarySchool: string | null;
  middleSchool: string | null;
  highSchool: string | null;
  university: string | null;
  major: string | null;
  jobCategory: string | null;
  jobDetail: string | null;
  religion: string | null;
  isSmoker: YesNo | null;
  smokingAmount: number | null;
  smokeType: string | null;
  isDrinker: YesNo | null;
  drinkingAmount: number | null;
  drinkingType: string | null;
  bodyType: string | null;
  incomeRange: string | null;
  maritalStatus: string | null;
  hasChildren: YesNo | null;
  marriagePlan: string | null;
  siblingOrder: string | null;
  hobbies: string[];
  introductions: { title: string; content: string }[];
}

/** 로그인한 기기 (`AdminSessionDto.SessionResponse`) */
export interface MemberSession {
  deviceId: string;
  /** 마지막 로그인·재발급 시각. 예전 형식이면 null */
  lastIssuedAt: string | null;
}

/** `AdminMemberDto.MemberDetail` */
export interface MemberDetail {
  summary: MemberSummary;
  /** 정지 중일 때만 있다 */
  suspendedReason: string | null;
  suspendedAt: string | null;
  /** 정지가 끝나는 일시. 기간이 없는 정지면 null */
  suspendedUntil: string | null;
  /** 탈퇴한 회원만 있다 */
  withdrawnAt: string | null;
  /** 탈퇴 뒤 개인정보를 지운 일시. 값이 있으면 이름·연락처·프로필·사진이 없다 */
  purgedAt: string | null;
  /** 가입 반려 중일 때만 있다. 회원에게도 보이는 사유 */
  rejectedReason: string | null;
  rejectedAt: string | null;
  info: MemberInfo;
  images: ImageResponse[];
}

/** `MemberMemoDto.MemoResponse`: 관리자끼리만 보는 응대 기록. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface MemberMemo {
  memoId: number;
  content: string;
  /** 쓴 관리자의 아이디. 비어 있을 수 있다 */
  writtenBy: string | null;
  writtenAt: string;
  /** 지금 로그인한 관리자가 지울 수 있는지 (쓴 사람이거나 최고관리자) */
  deletable: boolean;
}

/** 반려 종류: 다시 신청 가능 · 30일 뒤 다시 신청 · 영구 */
export const REJECT_TYPES = ['RETRY', 'DAYS30', 'PERMANENT'] as const;
export type RejectType = (typeof REJECT_TYPES)[number];

/** 가입 반려 (`SignupApprovalDto.RejectRequest`). `opinion` 은 매니저가 30일·영구를 관리자에게 올릴 때 필수 */
export interface RejectRequest {
  userUuid: string;
  reason: string;
  type?: RejectType;
  opinion?: string;
  /** 사유 분류 (`RejectCategoryCode`) */
  category?: string;
}
