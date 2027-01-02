/** 회원 신고 타입 (nova-api member 서비스 `ReportDto` 와 1:1) */
import type { ReportSource, SanctionResponse, ViolationCode } from '@/shared/api/moderation';
import type { Attachment } from '@/shared/hooks/useAttachment';

/** `ReportStatusCode`: 접수, 확정 대기(1차 검토 끝), 확정, 기각 */
export const REPORT_STATUSES = ['RECEIVED', 'REVIEWED', 'ACCEPTED', 'REJECTED'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

/** `ReportDto.Member`: 신고에 나오는 회원 */
export interface ReportMember {
  userUuid: string;
  /** 개인정보가 지워진 탈퇴 회원은 null */
  nickname: string | null;
  /** 가린 이름. 개인정보를 지운 회원이면 null */
  name: string | null;
  /** `UserStatusCode` */
  status: 'PENDING' | 'NORMAL' | 'SUSPENDED' | 'WITHDRAWN';
  /** 누적 신고 횟수 (기각된 것도 센다) */
  reportCount: number | null;
}

/** `ReportDto.ReportSummary` */
export interface ReportSummary {
  reportId: number;
  status: ReportStatus;
  reasonCode: ViolationCode;
  /** 신고당한 회원 */
  reported: ReportMember;
  /** 신고한 회원 */
  reporter: ReportMember;
  reportedAt: string;
  /** 1차 검토 일시. 검토 전이면 null */
  handledAt: string | null;
  source?: ReportSource | null;
}

/** `ReportDto.ChatMessage`: 신고할 때 함께 저장한 대화. 글과 사진 중 하나만 있다 */
export interface ReportChatMessage {
  messageId: number;
  /** 신고당한 회원이 보냈는지. false 면 신고한 회원 */
  fromReported: boolean;
  content: string | null;
  /** 로그인 토큰을 보내야 받을 수 있다 */
  imageUrl: string | null;
  sentAt: string;
}

/** `ReportDto.ReportDetail`. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface ReportDetail {
  summary: ReportSummary;
  description: string | null;
  files: Attachment[];
  /** 함께 저장한 최근 대화 수 (최대 50). 대화한 적이 없으면 0 */
  chatMessageCount: number;
  /** 1차 검토 (검토 전이면 null) */
  handledMemo: string | null;
  handledByLoginId: string | null;
  violationCode: ViolationCode | null;
  /** 같은 사건으로 묶었으면 0 */
  violationPoints: number | null;
  sameIncidentReportId: number | null;
  /** 2차 확인. 상태가 RECEIVED 인데 값이 있으면 돌려보낸 것이다 */
  confirmedMemo: string | null;
  confirmedByLoginId: string | null;
  confirmedAt: string | null;
  /** 신고당한 회원의 최근 2년 위반 점수 */
  currentPoints: number;
  /** 확정 전이거나 같은 사건으로 묶었으면 null */
  sanction: SanctionResponse | null;
  /** 보관 기간이 지나 신고 내용·증거 파일·대화를 지운 일시. 지우기 전이면 null */
  evidencePurgedAt: string | null;
}

/** `ReportDto.HandleRequest`: 1차 검토 */
export interface HandleRequest {
  /** true 면 위반으로 보고 2차 확인으로 넘김, false 면 기각하고 끝냄 */
  accepted: boolean;
  memo: string;
  /** 위반이면 필수 */
  violationCode: ViolationCode | null;
  /** 위반 항목이 OTHER 일 때만 (1~3) */
  points: number | null;
  sameIncidentReportId: number | null;
  /** 신고 출처를 바로잡을 때만 */
  source?: ReportSource;
}

/** `ReportDto.ConfirmRequest`: 2차 확인 */
export interface ConfirmRequest {
  /** true 면 확정하고 제재, false 면 1차 검토로 돌려보냄 */
  approved: boolean;
  memo: string;
  /** 심각한 위반. 확정하면 바로 정지하고 최고관리자가 영구 정지를 결정한다 */
  serious?: boolean;
}
