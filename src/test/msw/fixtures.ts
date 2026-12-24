/**
 * 테스트용 가짜 응답 데이터와 NovaResponse 생성 도우미
 */
import type { NovaErrorResponse, NovaResponse } from '@/shared/api/types';
import type { TokenInfo } from '@/shared/auth/tokenStore';

/** 성공 응답을 만든다 */
export function ok<T>(data: T): NovaResponse<T> {
  return {
    success: true,
    message: '성공',
    data,
    traceId: 'test-trace-id',
    spanId: 'test-span-id',
    path: null,
    error: null,
    timestamp: '2026-12-21T09:00:00',
  };
}

/** 실패 응답을 만든다 */
export function fail(error: Partial<NovaErrorResponse> & { code: string }): NovaResponse<null> {
  return {
    success: false,
    message: '실패',
    data: null,
    traceId: 'test-trace-id',
    spanId: 'test-span-id',
    path: null,
    error: { message: '오류', displayType: 'TOAST', violations: [], ...error },
    timestamp: '2026-12-21T09:00:00',
  };
}

/** 역할(role)이 들어 있는 가짜 access token (서명은 가짜) */
export function accessTokenOf(role: string): string {
  return `header.${btoa(JSON.stringify({ role }))}.signature`;
}

export function tokenInfo(suffix = '1'): TokenInfo {
  return {
    accessToken: `access-${suffix}`,
    tokenType: 'Bearer',
    expiresIn: 1800,
    refreshToken: `refresh-${suffix}`,
    refreshTokenExpiresIn: 1_209_600,
  };
}
