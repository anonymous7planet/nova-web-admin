/**
 * 회원 관리 API (nova-api auth 서비스 `AdminMemberController`, `AdminSessionController`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/auth/v1/admin/members |
 * | search | POST /api/auth/v1/admin/members/search |
 * | get | GET /api/auth/v1/admin/members/{userUuid} |
 * | suspend | POST /api/auth/v1/admin/members/{userUuid}/suspend |
 * | resume | POST /api/auth/v1/admin/members/{userUuid}/resume |
 * | sessions | GET /api/auth/v1/admin/users/{userUuid}/sessions |
 * | logout | POST /api/auth/v1/admin/users/{userUuid}/sessions/logout (모든 기기) |
 * | logout | POST /api/auth/v1/admin/users/{userUuid}/sessions/{deviceId}/logout (한 기기) |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type MemberQuery } from '../model/memberQuery';
import type { MemberDetail, MemberSession, MemberSummary } from '../model/types';

const MEMBERS = '/api/auth/v1/admin/members';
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
  list: (query: MemberQuery) =>
    http.get<NovaPagingResponse<MemberSummary>>(MEMBERS, { params: toRequestParams(query) }),
  /** 개인정보가 주소와 접속 로그에 남지 않도록 본문으로 보낸다 */
  search: (contact: string) => http.post<MemberSummary[]>(`${MEMBERS}/search`, { contact }),
  get: (userUuid: string) => http.get<MemberDetail>(ofMember(userUuid)),
  suspend: ({ userUuid, reason }: { userUuid: string; reason: string }) =>
    http.post<void>(`${ofMember(userUuid)}/suspend`, { reason }),
  resume: (userUuid: string) => http.post<void>(`${ofMember(userUuid)}/resume`),
  sessions: (userUuid: string) => http.get<MemberSession[]>(sessionsOf(userUuid)),
  logout: ({ userUuid, deviceId, reason }: ForceLogoutRequest) => {
    const device = deviceId === undefined ? '' : `/${encodeURIComponent(deviceId)}`;
    return http.post<void>(`${sessionsOf(userUuid)}${device}/logout`, { reason });
  },
  /** 사진 파일. 토큰을 보내야 해서 `<img src>` 로 바로 부를 수 없다 */
  photo: async (url: string) => (await http.download(url)).blob,
};
