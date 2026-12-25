/**
 * FAQ 관리 API (nova-api system 서비스 `AdminFaqController`)
 *
 * 조회는 매니저 이상, 나머지는 관리자 이상. 서버가 아직 만드는 중이라 이슈에 적힌 모양을 따른다.
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/system/v1/admin/faqs |
 * | get | GET /api/system/v1/admin/faqs/{faqId} |
 * | create | POST /api/system/v1/admin/faqs |
 * | update | PUT /api/system/v1/admin/faqs/{faqId} |
 * | changeVisibility | PUT /api/system/v1/admin/faqs/{faqId}/visibility |
 * | remove | DELETE /api/system/v1/admin/faqs/{faqId} |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type FaqQuery } from '../model/faqQuery';
import type { FaqResponse, SaveRequest } from '../model/types';

const FAQS = '/api/system/v1/admin/faqs';
const ofFaq = (faqId: number | string) => `${FAQS}/${encodeURIComponent(String(faqId))}`;

export const faqApi = {
  /** 화면에 보이는 순서대로 */
  list: (query: FaqQuery) =>
    http.get<NovaPagingResponse<FaqResponse>>(FAQS, { params: toRequestParams(query) }),
  get: (faqId: string) => http.get<FaqResponse>(ofFaq(faqId)),
  /** 숨긴 상태로 등록된다 */
  create: (request: SaveRequest) => http.post<FaqResponse, SaveRequest>(FAQS, request),
  update: ({ faqId, request }: { faqId: number; request: SaveRequest }) =>
    http.put<FaqResponse, SaveRequest>(ofFaq(faqId), request),
  changeVisibility: ({ faqId, visible }: { faqId: number; visible: boolean }) =>
    http.put<FaqResponse, { visible: boolean }>(`${ofFaq(faqId)}/visibility`, { visible }),
  /** 공개 중이어도 바로 지워지고 되돌릴 수 없다 */
  remove: (faqId: number) => http.delete<void>(ofFaq(faqId)),
};
