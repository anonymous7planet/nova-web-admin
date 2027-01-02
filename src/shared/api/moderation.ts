/**
 * 회원 신고와 제재가 함께 쓰는 코드와 타입 (nova-api member 서비스 `ReportReasonCode`, `SanctionDto`)
 */

/** `ReportReasonCode`: 신고 사유이자 위반 항목 */
export const VIOLATION_CODES = [
  'SPAM',
  'ABUSE',
  'THREAT',
  'SEXUAL_HARASSMENT',
  'FAKE_PROFILE',
  'MONEY_SCAM',
  'SOLICITATION',
  'OTHER',
] as const;
export type ViolationCode = (typeof VIOLATION_CODES)[number];

/** `SanctionTypeCode`: 경고, 기간 정지, 영구 정지 검토(30일 정지 중), 영구 정지 */
export const SANCTION_TYPES = ['WARNING', 'SUSPENSION', 'PERMANENT_REVIEW', 'PERMANENT'] as const;
export type SanctionType = (typeof SANCTION_TYPES)[number];

/** `ReportSourceCode`: 친구찾기, 소개팅, 맞선 */
export const REPORT_SOURCES = ['FRIEND', 'DATE', 'MATCH'] as const;
export type ReportSource = (typeof REPORT_SOURCES)[number];

/** `SanctionDto.SanctionResponse`. 글자는 HTML 이 아니므로 글자로만 보여 준다 */
export interface SanctionResponse {
  sanctionId: number;
  userUuid: string;
  /** 개인정보가 지워진 탈퇴 회원은 null */
  nickname: string | null;
  /** 가린 이름. 개인정보를 지운 회원이면 null */
  name: string | null;
  /** 근거가 된 신고 번호 */
  reportId: number;
  violationCode: ViolationCode;
  points: number;
  /** 이 제재까지 더한 최근 2년 점수 */
  totalPoints: number;
  type: SanctionType;
  /** 심각한 위반으로 바로 정지한 제재인지 */
  serious?: boolean;
  startedAt: string;
  /** 경고와 영구 정지는 null */
  endsAt: string | null;
  /** 취소하지 않았으면 null */
  cancelledAt: string | null;
  cancelReason: string | null;
  cancelledByLoginId: string | null;
}
