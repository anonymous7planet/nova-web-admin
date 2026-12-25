/**
 * 인증 관련 타입 (nova-api auth 서비스 DTO 와 1:1)
 *
 * - `UserAuthDto.AdminLoginRequest`  → {@link AdminLoginRequest}
 * - `UserAuthDto.AdminLoginResponse` → {@link AdminLoginResponse}
 * - `TokenDto.IssueResponse`         → `TokenInfo` (`@/shared/auth/tokenStore`)
 */
import type { TokenInfo } from '@/shared/auth/tokenStore';

export interface AdminLoginRequest {
  /** 관리자 아이디 (이메일 아님, 대소문자 구분 없음) */
  loginId: string;
  password: string;
}

/** 초기 비밀번호를 새 비밀번호로 바꾸면서 로그인 (`UserAuthDto.AdminPasswordChangeRequest`) */
export interface AdminPasswordChangeRequest {
  loginId: string;
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}

/** 내 비밀번호 변경 (`AccountDto.PasswordChangeRequest`) */
export interface MyPasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
}

export interface AdminLoginResponse {
  loginId: string;
  name: string;
  tokenInfo: TokenInfo;
}

/** 로그인한 관리자 정보 (화면 표시용. 토큰은 넣지 않는다) */
export type AuthUser = Omit<AdminLoginResponse, 'tokenInfo'>;
