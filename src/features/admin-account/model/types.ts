/** 관리자 계정 타입 (nova-api auth 서비스 `AdminAccountDto` 와 1:1) */
import type { AdminRoleCode } from '@/shared/auth/permissions';

/** 관리자 계정 상태 (`UserStatusCode` 중 목록에 나오는 값) */
export type AccountStatus = 'NORMAL' | 'SUSPENDED';

/** `AdminAccountDto.AccountResponse` */
export interface AccountResponse {
  userUuid: string;
  /** 아이디를 아직 붙이지 않은 예전 관리자는 null */
  loginId: string | null;
  name: string | null;
  role: AdminRoleCode;
  status: AccountStatus;
  /** 초기 비밀번호를 아직 바꾸지 않았는지 */
  passwordChangeRequired: boolean;
  /** 로그인한 적이 없으면 null */
  lastLoginAt: string | null;
  createdAt: string;
}

/** `AdminAccountDto.CreateRequest` */
export interface CreateRequest {
  /** 보내지 않으면 서버가 만든다 */
  loginId?: string;
  name: string;
  role: AdminRoleCode;
}

/** `AdminAccountDto.RoleUpdateRequest` */
export interface RoleUpdateRequest {
  role: AdminRoleCode;
}

/** 관리할 수 있는 계정 (아이디가 있어야 한다). 이름이 없으면 아이디를 이름으로 쓴다 */
export interface ManagedAccount {
  loginId: string;
  name: string;
  role: AdminRoleCode;
}

/**
 * 추가·초기화 응답에서 함께 쓰는 값 (`CreateResponse`, `PasswordResetResponse`).
 * 초기 비밀번호는 이 응답에서만 볼 수 있다. 저장하거나 로그로 남기지 않는다.
 */
export interface InitialPassword {
  loginId: string;
  initialPassword: string;
}
