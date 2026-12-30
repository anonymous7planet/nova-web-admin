/**
 * 고객센터 문의 API (nova-api member 서비스 `AdminInquiryController`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/member/v1/admin/inquiries |
 * | get | GET /api/member/v1/admin/inquiries/{inquiryId} |
 * | answer | POST /api/member/v1/admin/inquiries/{inquiryId}/answer |
 *
 * 첨부 파일(`GET …/files/{fileId}`)은 상세의 `files[].url` 로 받는다 → `useAttachment`
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type InquiryQuery } from '../model/inquiryQuery';
import type { InquiryDetail, InquiryListItem } from '../model/types';

const INQUIRIES = '/api/member/v1/admin/inquiries';
const ofInquiry = (inquiryId: number | string) =>
  `${INQUIRIES}/${encodeURIComponent(String(inquiryId))}`;

export const inquiryApi = {
  /** 답변하지 않은 것이 오래 기다린 순서로 먼저, 그 뒤에 답변한 것이 최근 순서로 */
  list: (query: InquiryQuery) =>
    http.get<NovaPagingResponse<InquiryListItem>>(INQUIRIES, { params: toRequestParams(query) }),
  get: (inquiryId: string) => http.get<InquiryDetail>(ofInquiry(inquiryId)),
  /** 한 번만 할 수 있다. 이미 답변했으면 409 */
  answer: ({ inquiryId, answer }: { inquiryId: number; answer: string }) =>
    http.post<InquiryDetail, { answer: string }>(`${ofInquiry(inquiryId)}/answer`, { answer }),
};
