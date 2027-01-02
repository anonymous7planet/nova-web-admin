/**
 * 수동 매칭 API (nova-api member 서비스 `AdminManualMatchingController`, 관리자 이상)
 *
 * 소개까지만 한다. 친구 요청과 수락은 회원이 직접 하고, 취소하는 API 는 없다.
 *
 * | 함수 | API |
 * |---|---|
 * | candidates | GET /api/member/v1/admin/members/{userUuid}/matching-candidates |
 * | create | POST /api/member/v1/admin/manual-matchings |
 * | list | GET /api/member/v1/admin/manual-matchings |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import type { CreateRequest, ManualMatching, MatchingCandidate } from '../model/types';

const ADMIN = '/api/member/v1/admin';

export const manualMatchingApi = {
  /** 점수가 높은 순서. 최근에 로그인한 500명 안에서 고른다 */
  candidates: (userUuid: string, page: number) =>
    http.get<NovaPagingResponse<MatchingCandidate>>(
      `${ADMIN}/members/${encodeURIComponent(userUuid)}/matching-candidates`,
      { params: { page } },
    ),
  create: (request: CreateRequest) =>
    http.post<ManualMatching, CreateRequest>(`${ADMIN}/manual-matchings`, request),
  /** 최근에 이어 준 것부터 */
  list: (page: number, size: number) =>
    http.get<NovaPagingResponse<ManualMatching>>(`${ADMIN}/manual-matchings`, {
      params: { page, size },
    }),
};
