/** 고객센터 문의 타입 (nova-api member 서비스 `InquiryDto` 와 1:1) */
import type { Attachment } from '@/shared/hooks/useAttachment';

/** `InquiryStatusCode`: 답변 전, 답변 완료 */
export const INQUIRY_STATUSES = ['RECEIVED', 'ANSWERED'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

/** `InquiryCategoryCode` */
export const INQUIRY_CATEGORIES = ['ACCOUNT', 'MATCHING', 'REPORT', 'ERROR', 'OTHER'] as const;
export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number];

/** `InquiryDto.Summary`. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface InquirySummary {
  inquiryId: number;
  category: InquiryCategory;
  title: string;
  status: InquiryStatus;
  inquiredAt: string;
  /** 답변 전이면 null */
  answeredAt: string | null;
}

/** `InquiryDto.Member`: 문의한 회원 */
export interface InquiryMember {
  userUuid: string;
  /** 개인정보가 지워진 탈퇴 회원은 null */
  nickname: string | null;
  /** 가린 이름. 개인정보를 지운 회원이면 null */
  name: string | null;
  /** `UserStatusCode` */
  status: 'PENDING' | 'NORMAL' | 'SUSPENDED' | 'WITHDRAWN';
}

/** `InquiryDto.AdminSummary`: 목록의 한 줄 */
export interface InquiryListItem {
  inquiry: InquirySummary;
  member: InquiryMember;
  /** 24시간이 지나도록 답변하지 않았는지 */
  overdue: boolean;
}

/** `InquiryDto.AdminDetail` */
export interface InquiryDetail {
  inquiry: {
    summary: InquirySummary;
    content: string;
    files: Attachment[];
    /** 답변 전이면 null */
    answer: string | null;
  };
  member: InquiryMember;
  overdue: boolean;
  /** 답변한 관리자의 아이디. 답변 전이면 null */
  answeredBy: string | null;
}

/** `GuestInquiryCategoryCode`: 서비스 이용, 가입, 제휴·광고, 기타 */
export const GUEST_INQUIRY_CATEGORIES = ['SERVICE', 'SIGNUP', 'PARTNERSHIP', 'OTHER'] as const;
export type GuestInquiryCategory = (typeof GUEST_INQUIRY_CATEGORIES)[number];

/** `GuestInquiryDto.AdminSummary`: 광고 사이트에서 로그인 없이 보낸 문의. 목록의 한 줄 */
export interface GuestInquiryListItem {
  inquiryId: number;
  /** 문의한 사람이 답변을 확인할 때 쓰는 접수 번호 */
  inquiryNo: string;
  category: GuestInquiryCategory;
  title: string;
  name: string;
  status: InquiryStatus;
  inquiredAt: string;
  /** 답변 전이면 null */
  answeredAt: string | null;
  /** 24시간이 지나도록 답변하지 않았는지 */
  overdue: boolean;
}

/** `GuestInquiryDto.AdminDetail` */
export interface GuestInquiryDetail extends GuestInquiryListItem {
  email: string;
  content: string;
  /** 답변 전이면 null */
  answer: string | null;
  /** 답변한 관리자의 아이디. 답변 전이면 null */
  answeredBy: string | null;
}
