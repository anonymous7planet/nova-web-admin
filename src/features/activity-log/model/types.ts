/** 관리자 활동 기록 타입 (nova-api auth 서비스 `AdminActivityDto` 와 1:1) */
import type { AdminRoleCode } from '@/shared/auth/permissions';

/** 바꾸기 전/후 값 (`ActivityChange`) */
export interface ActivityChange {
  field: string;
  before: string | null;
  after: string | null;
}

/** `AdminActivityDto.ActivityResponse` */
export interface ActivityResponse {
  id: number;
  occurredAt: string;
  /** 로그인 실패면 입력한 아이디 */
  loginId: string | null;
  /** 없는 아이디로 로그인을 시도하면 null */
  userUuid: string | null;
  /** 그때의 권한 */
  role: AdminRoleCode | null;
  action: string;
  actionName: string;
  /** 회원 uuid, 관리자 아이디, 공통 코드 ID 또는 팝업·배너·공지사항·신고·제재 번호 */
  target: string | null;
  reason: string | null;
  /** 바꾼 것이 없거나 실패했으면 빈 배열 */
  changes: ActivityChange[];
  success: boolean;
  httpStatus: number;
  errorCode: string | null;
  method: string;
  path: string;
  ipAddress: string | null;
}
