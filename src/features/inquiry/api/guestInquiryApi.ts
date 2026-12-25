/**
 * 비회원 문의 API (nova-api auth 서비스 `AdminGuestInquiryController`)
 *
 * 서버가 아직 만드는 중이라 이슈에 적힌 모양을 따른다.
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/auth/v1/admin/guest-inquiries |
 * | get | GET /api/auth/v1/admin/guest-inquiries/{inquiryId} |
 * | answer | POST /api/auth/v1/admin/guest-inquiries/{inquiryId}/answer |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { toRequestParams, type InquiryQuery } from '../model/inquiryQuery';
import type { GuestInquiryDetail, GuestInquiryListItem } from '../model/types';

const GUEST_INQUIRIES = '/api/auth/v1/admin/guest-inquiries';
const ofInquiry = (inquiryId: number | string) =>
  `${GUEST_INQUIRIES}/${encodeURIComponent(String(inquiryId))}`;

export const guestInquiryApi = {
  /** 답변하지 않은 것이 오래 기다린 순서로 먼저, 그 뒤에 답변한 것이 최근 순서로 */
  list: (query: InquiryQuery) =>
    http.get<NovaPagingResponse<GuestInquiryListItem>>(GUEST_INQUIRIES, {
      params: toRequestParams(query),
    }),
  get: (inquiryId: string) => http.get<GuestInquiryDetail>(ofInquiry(inquiryId)),
  /** 한 번만 할 수 있다. 이미 답변했으면 409 */
  answer: ({ inquiryId, answer }: { inquiryId: number; answer: string }) =>
    http.post<GuestInquiryDetail, { answer: string }>(`${ofInquiry(inquiryId)}/answer`, { answer }),
};
