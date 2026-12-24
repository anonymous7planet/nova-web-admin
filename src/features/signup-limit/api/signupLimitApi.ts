/**
 * 가입 인원 제한 API (nova-api auth 서비스 `AdminSignupLimitController`. 조회는 매니저 이상, 변경은 관리자 이상)
 *
 * | 함수 | API |
 * |---|---|
 * | get | GET /api/auth/v1/admin/signup-limit |
 * | update | PUT /api/auth/v1/admin/signup-limit |
 */
import { http } from '@/shared/api/http';
import type { LimitResponse, UpdateRequest } from '../model/types';

export const SIGNUP_LIMIT_API = '/api/auth/v1/admin/signup-limit';

export const signupLimitApi = {
  get: () => http.get<LimitResponse>(SIGNUP_LIMIT_API),
  update: (request: UpdateRequest) =>
    http.put<LimitResponse, UpdateRequest>(SIGNUP_LIMIT_API, request),
};
