/**
 * 가입 심사 API (nova-api member 서비스 `AdminSignupApprovalController`. 승인·반려는 memberApi)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/member/v1/admin/signup-applications |
 * | open | POST /api/member/v1/admin/members/{userUuid}/application/open (처음 연 관리자만 30분 동안 처리) |
 * | decide | POST /api/member/v1/admin/members/{userUuid}/reject/decision (관리자 이상) |
 * | decideAppeal | POST /api/member/v1/admin/members/{userUuid}/appeal (관리자 이상) |
 */
import { http } from '@/shared/api/http';
import type { ApplicationList, ApplicationQuery, DecisionRequest, Review } from '../model/approval';

const ADMIN = '/api/member/v1/admin';
const ofMember = (userUuid: string) => `${ADMIN}/members/${encodeURIComponent(userUuid)}`;

export const approvalApi = {
  list: (query: ApplicationQuery) =>
    http.get<ApplicationList>(`${ADMIN}/signup-applications`, { params: query }),
  open: (userUuid: string) => http.post<Review>(`${ofMember(userUuid)}/application/open`),
  decide: ({ userUuid, ...body }: DecisionRequest) =>
    http.post<void>(`${ofMember(userUuid)}/reject/decision`, body),
  decideAppeal: ({ userUuid, accept }: { userUuid: string; accept: boolean }) =>
    http.post<void>(`${ofMember(userUuid)}/appeal`, { accept }),
};
