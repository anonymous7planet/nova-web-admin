/**
 * 가입·소개팅·맞선 심사 API (nova-api member 서비스 `AdminSignupApprovalController`, `AdminDatingApplicationController`,
 * `AdminMatchApplicationController`)
 *
 * 아래 `{단계}` 는 회원가입이면 없고, 소개팅·맞선이면 `dating-application/`, `match-application/` 이다.
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/member/v1/admin/signup-applications, /dating-applications, /match-applications |
 * | open | POST .../members/{userUuid}/application/open, /{dating·match}-application/open (처음 연 관리자만 30분 동안 처리) |
 * | approve·reject | POST .../members/{userUuid}/{단계}approve, {단계}reject (매니저 이상) |
 * | decide | POST .../members/{userUuid}/{단계}reject/decision (관리자 이상) |
 * | assignees·changeAssignee | 담당자 후보·변경 (최고관리자) |
 * | decideAppeal | POST .../members/{userUuid}/{단계}appeal (관리자 이상) |
 */
import { http } from '@/shared/api/http';
import type {
  ApplicationList,
  ApplicationQuery,
  Assignee,
  DecisionRequest,
  Review,
  ReviewStage,
} from '../model/approval';
import type { RejectRequest } from '../model/types';

const ADMIN = '/api/member/v1/admin';
const ofMember = (userUuid: string) => `${ADMIN}/members/${encodeURIComponent(userUuid)}`;
/** 지난 반려 때 사진의 주소 */
export const previousImageUrl = (userUuid: string, fileName: string) =>
  `${ofMember(userUuid)}/previous-images/${encodeURIComponent(fileName)}`;

/** 승인·반려·결정·이의의 앞 주소. 회원가입만 회원 주소 바로 아래다 */
const ofStage = (stage: ReviewStage, userUuid: string) =>
  stage === 'signup' ? ofMember(userUuid) : `${ofMember(userUuid)}/${stage}-application`;
/** 열기·담당자 변경의 앞 주소 */
const ofApplication = (stage: ReviewStage, userUuid: string) =>
  stage === 'signup' ? `${ofMember(userUuid)}/application` : ofStage(stage, userUuid);

export const approvalApi = {
  list: (stage: ReviewStage, query: ApplicationQuery) =>
    http.get<ApplicationList>(`${ADMIN}/${stage}-applications`, { params: query }),
  open: (stage: ReviewStage, userUuid: string) =>
    http.post<Review>(`${ofApplication(stage, userUuid)}/open`),
  approve: (stage: ReviewStage, userUuid: string) =>
    http.post<void>(`${ofStage(stage, userUuid)}/approve`),
  reject: (stage: ReviewStage, { userUuid, ...body }: RejectRequest) =>
    http.post<void>(`${ofStage(stage, userUuid)}/reject`, body),
  decide: (stage: ReviewStage, { userUuid, ...body }: DecisionRequest) =>
    http.post<void>(`${ofStage(stage, userUuid)}/reject/decision`, body),
  /** 최고관리자만 */
  assignees: (stage: ReviewStage) =>
    http.get<Assignee[]>(`${ADMIN}/${stage}-applications/assignees`),
  changeAssignee: (stage: ReviewStage, userUuid: string, loginId: string) =>
    http.put<void>(`${ofApplication(stage, userUuid)}/assignee`, { loginId }),
  decideAppeal: (stage: ReviewStage, { userUuid, accept }: { userUuid: string; accept: boolean }) =>
    http.post<void>(`${ofStage(stage, userUuid)}/appeal`, { accept }),
};
