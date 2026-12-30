/**
 * 가입·소개팅 심사 API (nova-api member 서비스 `AdminSignupApprovalController`, `AdminDatingApplicationController`)
 *
 * 아래 `{단계}` 는 회원가입이면 없고, 소개팅이면 `dating-application/` 이다.
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/member/v1/admin/signup-applications, /dating-applications |
 * | open | POST .../members/{userUuid}/application/open, /dating-application/open (처음 연 관리자만 30분 동안 처리) |
 * | approve·reject | POST .../members/{userUuid}/{단계}approve, {단계}reject (매니저 이상) |
 * | decide | POST .../members/{userUuid}/{단계}reject/decision (관리자 이상) |
 * | decideAppeal | POST .../members/{userUuid}/{단계}appeal (관리자 이상) |
 */
import { http } from '@/shared/api/http';
import type {
  ApplicationList,
  ApplicationQuery,
  DecisionRequest,
  Review,
  ReviewStage,
} from '../model/approval';
import type { RejectRequest } from '../model/types';

const ADMIN = '/api/member/v1/admin';
const ofMember = (userUuid: string) => `${ADMIN}/members/${encodeURIComponent(userUuid)}`;
const ofStage = (stage: ReviewStage, userUuid: string) =>
  stage === 'dating' ? `${ofMember(userUuid)}/dating-application` : ofMember(userUuid);

export const approvalApi = {
  list: (stage: ReviewStage, query: ApplicationQuery) =>
    http.get<ApplicationList>(`${ADMIN}/${stage}-applications`, { params: query }),
  open: (stage: ReviewStage, userUuid: string) =>
    http.post<Review>(
      stage === 'dating'
        ? `${ofStage(stage, userUuid)}/open`
        : `${ofMember(userUuid)}/application/open`,
    ),
  approve: (stage: ReviewStage, userUuid: string) =>
    http.post<void>(`${ofStage(stage, userUuid)}/approve`),
  reject: (stage: ReviewStage, { userUuid, ...body }: RejectRequest) =>
    http.post<void>(`${ofStage(stage, userUuid)}/reject`, body),
  decide: (stage: ReviewStage, { userUuid, ...body }: DecisionRequest) =>
    http.post<void>(`${ofStage(stage, userUuid)}/reject/decision`, body),
  decideAppeal: (stage: ReviewStage, { userUuid, accept }: { userUuid: string; accept: boolean }) =>
    http.post<void>(`${ofStage(stage, userUuid)}/appeal`, { accept }),
};
