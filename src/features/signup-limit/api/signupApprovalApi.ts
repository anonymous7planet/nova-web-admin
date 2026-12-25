/**
 * 가입 승인제 설정 API (nova-api auth 서비스 `AdminSignupApprovalController`)
 *
 * 조회는 매니저 이상, 변경은 관리자 이상. 회원을 승인·반려하는 API 는 회원 관리(`memberApi`)에 있다.
 *
 * | 함수 | API |
 * |---|---|
 * | get | GET /api/auth/v1/admin/signup-approval |
 * | update | PUT /api/auth/v1/admin/signup-approval |
 */
import { http } from '@/shared/api/http';
import type { SignupApprovalSetting } from '../model/types';

const URL = '/api/auth/v1/admin/signup-approval';

export const signupApprovalApi = {
  get: () => http.get<SignupApprovalSetting>(URL),
  update: (setting: SignupApprovalSetting) =>
    http.put<SignupApprovalSetting, SignupApprovalSetting>(URL, setting),
};
