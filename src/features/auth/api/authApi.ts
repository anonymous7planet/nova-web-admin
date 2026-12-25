/**
 * 관리자 인증 API (nova-api auth 서비스, 게이트웨이 경로 `/api/auth/v1/...`)
 *
 * | 함수 | API | 인증 |
 * |---|---|---|
 * | login | POST /api/auth/v1/login/admin | 불필요 (`X-Device-Id` 필수 → 공통 헤더가 자동으로 붙인다) |
 * | changePassword | POST /api/auth/v1/login/admin/password | 불필요 (초기 비밀번호를 바꾸면서 로그인) |
 * | logout | POST /api/auth/v1/logout | 불필요 (refresh token 으로 본인 확인) |
 * | changeMyPassword | PUT /api/auth/v1/members/me/password | 필요 (`X-Device-Id` 기기에 새 토큰을 준다) |
 *
 * 토큰 재발급은 `@/shared/auth/tokenRefresher` 가 자동으로 처리한다.
 */
import { http } from '@/shared/api/http';
import type { TokenInfo } from '@/shared/auth/tokenStore';
import type {
  AdminLoginRequest,
  AdminLoginResponse,
  AdminPasswordChangeRequest,
  MyPasswordChangeRequest,
} from '../model/types';

export const AUTH_API = {
  LOGIN: '/api/auth/v1/login/admin',
  CHANGE_PASSWORD: '/api/auth/v1/login/admin/password',
  LOGOUT: '/api/auth/v1/logout',
  MY_PASSWORD: '/api/auth/v1/members/me/password',
} as const;

export const authApi = {
  login: (request: AdminLoginRequest) =>
    http.post<AdminLoginResponse, AdminLoginRequest>(AUTH_API.LOGIN, request, { skipAuth: true }),

  changePassword: (request: AdminPasswordChangeRequest) =>
    http.post<AdminLoginResponse, AdminPasswordChangeRequest>(AUTH_API.CHANGE_PASSWORD, request, {
      skipAuth: true,
    }),

  logout: (refreshToken: string) =>
    http.post<void>(AUTH_API.LOGOUT, { refreshToken }, { skipAuth: true }),

  /** 응답에는 회원용 정보도 있지만 새 토큰만 쓴다 */
  changeMyPassword: (request: MyPasswordChangeRequest) =>
    http.put<{ tokenInfo: TokenInfo }, MyPasswordChangeRequest>(AUTH_API.MY_PASSWORD, request),
};
