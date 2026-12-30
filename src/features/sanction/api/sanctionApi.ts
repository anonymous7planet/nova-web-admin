/**
 * 회원 제재 관리 API (nova-api member 서비스 `AdminSanctionController`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/member/v1/admin/sanctions (매니저 이상) |
 * | cancel | POST /api/member/v1/admin/sanctions/{sanctionId}/cancel (관리자 이상, 영구 정지는 최고관리자) |
 * | decidePermanent | POST /api/member/v1/admin/sanctions/{sanctionId}/permanent (최고관리자) |
 */
import { http } from '@/shared/api/http';
import type { SanctionResponse } from '@/shared/api/moderation';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type SanctionQuery } from '../model/sanctionQuery';

const SANCTIONS = '/api/member/v1/admin/sanctions';

export interface CancelRequest {
  sanctionId: number;
  reason: string;
}

export interface PermanentRequest extends CancelRequest {
  /** true 면 영구 정지, false 면 30일 정지로 끝냄 */
  permanent: boolean;
}

export const sanctionApi = {
  /** 나중에 받은 것부터. 취소한 제재도 나온다 */
  list: (query: SanctionQuery) =>
    http.get<NovaPagingResponse<SanctionResponse>>(SANCTIONS, { params: toRequestParams(query) }),
  cancel: ({ sanctionId, reason }: CancelRequest) =>
    http.post<SanctionResponse>(`${SANCTIONS}/${sanctionId}/cancel`, { reason }),
  decidePermanent: ({ sanctionId, permanent, reason }: PermanentRequest) =>
    http.post<SanctionResponse>(`${SANCTIONS}/${sanctionId}/permanent`, { permanent, reason }),
};
