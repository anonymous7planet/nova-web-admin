/**
 * 회원 관리 API (nova-api auth 서비스 `AdminMemberController`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/auth/v1/admin/members |
 * | search | POST /api/auth/v1/admin/members/search |
 * | get | GET /api/auth/v1/admin/members/{userUuid} |
 * | suspend | POST /api/auth/v1/admin/members/{userUuid}/suspend |
 * | resume | POST /api/auth/v1/admin/members/{userUuid}/resume |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type MemberQuery } from '../model/memberQuery';
import type { MemberDetail, MemberSummary } from '../model/types';

const MEMBERS = '/api/auth/v1/admin/members';
const ofMember = (userUuid: string) => `${MEMBERS}/${encodeURIComponent(userUuid)}`;

export const memberApi = {
  list: (query: MemberQuery) =>
    http.get<NovaPagingResponse<MemberSummary>>(MEMBERS, { params: toRequestParams(query) }),
  /** 개인정보가 주소와 접속 로그에 남지 않도록 본문으로 보낸다 */
  search: (contact: string) => http.post<MemberSummary[]>(`${MEMBERS}/search`, { contact }),
  get: (userUuid: string) => http.get<MemberDetail>(ofMember(userUuid)),
  suspend: ({ userUuid, reason }: { userUuid: string; reason: string }) =>
    http.post<void>(`${ofMember(userUuid)}/suspend`, { reason }),
  resume: (userUuid: string) => http.post<void>(`${ofMember(userUuid)}/resume`),
  /** 사진 파일. 토큰을 보내야 해서 `<img src>` 로 바로 부를 수 없다 */
  photo: async (url: string) => (await http.download(url)).blob,
};
