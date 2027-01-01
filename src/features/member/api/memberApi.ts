/**
 * 회원 관리 API (nova-api member 서비스 `AdminMemberController`, `AdminSignupApprovalController`, `AdminMemberMemoController`. 로그인 기기는 auth 서비스 `AdminSessionController`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/member/v1/admin/members |
 * | search | POST /api/member/v1/admin/members/search |
 * | get | GET /api/member/v1/admin/members/{userUuid} |
 * | suspend | POST /api/member/v1/admin/members/{userUuid}/suspend |
 * | activities | GET /api/member/v1/admin/members/{userUuid}/activities |
 * | statusHistory | GET /api/member/v1/admin/members/{userUuid}/status-history |
 * | accessDays·accessLogs | GET /api/member/v1/admin/members/{userUuid}/access-days[/{date}] |
 * | resetPassword | POST /api/auth/v1/admin/users/{userUuid}/password/reset |
 * | resume | POST /api/member/v1/admin/members/{userUuid}/resume |
 * | approve | POST /api/member/v1/admin/members/{userUuid}/approve |
 * | reject | POST /api/member/v1/admin/members/{userUuid}/reject |
 * | sessions | GET /api/auth/v1/admin/users/{userUuid}/sessions |
 * | logout | POST /api/auth/v1/admin/users/{userUuid}/sessions/logout (모든 기기) |
 * | logout | POST /api/auth/v1/admin/users/{userUuid}/sessions/{deviceId}/logout (한 기기) |
 * | memos | GET /api/member/v1/admin/members/{userUuid}/memos |
 * | createMemo | POST /api/member/v1/admin/members/{userUuid}/memos |
 * | deleteMemo | DELETE /api/member/v1/admin/members/{userUuid}/memos/{memoId} |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import type { AccessDay, AccessLog, MemberActivities, StatusChange } from '../model/activity';
import { toRequestParams, type MemberQuery } from '../model/memberQuery';
import type {
  MemberDetail,
  MemberMemo,
  MemberSession,
  MemberSummary,
  MemberType,
  RejectRequest,
} from '../model/types';

const MEMBERS = '/api/member/v1/admin/members';
const ofMember = (userUuid: string) => `${MEMBERS}/${encodeURIComponent(userUuid)}`;

const sessionsOf = (userUuid: string) =>
  `/api/auth/v1/admin/users/${encodeURIComponent(userUuid)}/sessions`;

export interface ForceLogoutRequest {
  userUuid: string;
  /** 없으면 모든 기기 */
  deviceId?: string;
  reason: string;
}

export const memberApi = {
  /** `type` 을 주면 그 구분의 회원만 */
  list: (query: MemberQuery, type?: MemberType) =>
    http.get<NovaPagingResponse<MemberSummary>>(MEMBERS, { params: toRequestParams(query, type) }),
  /** 개인정보가 주소와 접속 로그에 남지 않도록 본문으로 보낸다 */
  search: (contact: string) => http.post<MemberSummary[]>(`${MEMBERS}/search`, { contact }),
  get: (userUuid: string) => http.get<MemberDetail>(ofMember(userUuid)),
  suspend: ({ userUuid, reason }: { userUuid: string; reason: string }) =>
    http.post<void>(`${ofMember(userUuid)}/suspend`, { reason }),
  /** 활동 정보. 볼 때마다 활동 기록이 남는다 */
  activities: (userUuid: string) => http.get<MemberActivities>(`${ofMember(userUuid)}/activities`),
  statusHistory: (userUuid: string) =>
    http.get<StatusChange[]>(`${ofMember(userUuid)}/status-history`),
  accessDays: (userUuid: string, page: number) =>
    http.get<NovaPagingResponse<AccessDay>>(`${ofMember(userUuid)}/access-days`, {
      params: { page },
    }),
  accessLogs: (userUuid: string, date: string) =>
    http.get<AccessLog[]>(`${ofMember(userUuid)}/access-days/${encodeURIComponent(date)}`),
  resetPassword: ({ userUuid, reason }: { userUuid: string; reason: string }) =>
    http.post<void, { reason: string }>(
      `/api/auth/v1/admin/users/${encodeURIComponent(userUuid)}/password/reset`,
      { reason },
    ),
  resume: (userUuid: string) => http.post<void>(`${ofMember(userUuid)}/resume`),
  /** 가입 승인. 반려한 회원도 승인할 수 있고, 승인하면 모든 기기에서 로그아웃된다 */
  approve: (userUuid: string) => http.post<void>(`${ofMember(userUuid)}/approve`),
  /** 가입 반려. 사유가 회원에게 그대로 보인다 */
  reject: ({ userUuid, ...body }: RejectRequest) =>
    http.post<void>(`${ofMember(userUuid)}/reject`, body),
  sessions: (userUuid: string) => http.get<MemberSession[]>(sessionsOf(userUuid)),
  logout: ({ userUuid, deviceId, reason }: ForceLogoutRequest) => {
    const device = deviceId === undefined ? '' : `/${encodeURIComponent(deviceId)}`;
    return http.post<void>(`${sessionsOf(userUuid)}${device}/logout`, { reason });
  },
  /** 최근에 쓴 것부터 */
  memos: (userUuid: string, page: number) =>
    http.get<NovaPagingResponse<MemberMemo>>(`${ofMember(userUuid)}/memos`, { params: { page } }),
  /** 쓴 뒤에는 고칠 수 없다. 회원마다 100개까지 */
  createMemo: ({ userUuid, content }: { userUuid: string; content: string }) =>
    http.post<MemberMemo, { content: string }>(`${ofMember(userUuid)}/memos`, { content }),
  deleteMemo: ({ userUuid, memoId }: { userUuid: string; memoId: number }) =>
    http.delete<void>(`${ofMember(userUuid)}/memos/${memoId}`),
  /** 사진 파일. 토큰을 보내야 해서 `<img src>` 로 바로 부를 수 없다 */
  photo: async (url: string) => (await http.download(url)).blob,
};
