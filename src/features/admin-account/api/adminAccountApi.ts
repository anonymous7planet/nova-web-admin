/**
 * 관리자 계정 API (nova-api auth 서비스 `/v1/admin/accounts`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/auth/v1/admin/accounts |
 * | create | POST /api/auth/v1/admin/accounts |
 * | resetPassword | POST /api/auth/v1/admin/accounts/{loginId}/password/reset |
 * | suspend | POST /api/auth/v1/admin/accounts/{loginId}/suspend |
 * | resume | POST /api/auth/v1/admin/accounts/{loginId}/resume |
 */
import { http } from '@/shared/api/http';
import type { AccountResponse, CreateRequest, InitialPassword } from '../model/types';

const ACCOUNTS = '/api/auth/v1/admin/accounts';
const ofAccount = (loginId: string) => `${ACCOUNTS}/${encodeURIComponent(loginId)}`;

export const adminAccountApi = {
  list: () => http.get<AccountResponse[]>(ACCOUNTS),
  create: (request: CreateRequest) => http.post<InitialPassword, CreateRequest>(ACCOUNTS, request),
  resetPassword: (loginId: string) =>
    http.post<InitialPassword>(`${ofAccount(loginId)}/password/reset`),
  suspend: (loginId: string) => http.post<void>(`${ofAccount(loginId)}/suspend`),
  resume: (loginId: string) => http.post<void>(`${ofAccount(loginId)}/resume`),
};
