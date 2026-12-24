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
 * | changeRole | PUT /api/auth/v1/admin/accounts/{loginId}/role |
 * | remove | DELETE /api/auth/v1/admin/accounts/{loginId} |
 * | getLimit | GET /api/auth/v1/admin/account-limit |
 * | updateLimit | PUT /api/auth/v1/admin/account-limit |
 */
import { http } from '@/shared/api/http';
import type { LimitResponse, LimitUpdateRequest } from '../model/accountLimit';
import type {
  AccountResponse,
  CreateRequest,
  InitialPassword,
  RoleUpdateRequest,
} from '../model/types';

const ACCOUNTS = '/api/auth/v1/admin/accounts';
const ACCOUNT_LIMIT = '/api/auth/v1/admin/account-limit';
const ofAccount = (loginId: string) => `${ACCOUNTS}/${encodeURIComponent(loginId)}`;

export const adminAccountApi = {
  list: () => http.get<AccountResponse[]>(ACCOUNTS),
  create: (request: CreateRequest) => http.post<InitialPassword, CreateRequest>(ACCOUNTS, request),
  resetPassword: (loginId: string) =>
    http.post<InitialPassword>(`${ofAccount(loginId)}/password/reset`),
  suspend: (loginId: string) => http.post<void>(`${ofAccount(loginId)}/suspend`),
  resume: (loginId: string) => http.post<void>(`${ofAccount(loginId)}/resume`),
  changeRole: ({ loginId, role }: { loginId: string } & RoleUpdateRequest) =>
    http.put<void, RoleUpdateRequest>(`${ofAccount(loginId)}/role`, { role }),
  remove: (loginId: string) => http.delete(ofAccount(loginId)),
  getLimit: () => http.get<LimitResponse>(ACCOUNT_LIMIT),
  updateLimit: (request: LimitUpdateRequest) =>
    http.put<LimitResponse, LimitUpdateRequest>(ACCOUNT_LIMIT, request),
};
