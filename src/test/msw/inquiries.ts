/** 고객센터 문의 가짜 데이터 */
import type { InquiryDetail, InquirySummary } from '@/features/inquiry/model/types';

/** 답변 전 문의 */
export const inquiry = (
  overrides: Partial<Omit<InquiryDetail, 'inquiry'>> = {},
  content: Partial<Omit<InquiryDetail['inquiry'], 'summary'>> = {},
  summary: Partial<InquirySummary> = {},
): InquiryDetail => ({
  inquiry: {
    summary: {
      inquiryId: 3,
      category: 'ERROR',
      title: '사진이 <b>안</b> 올라가요',
      status: 'RECEIVED',
      inquiredAt: '2026-12-24 10:00:00',
      answeredAt: null,
      ...summary,
    },
    content: '올리면 <i>오류</i>가 나옵니다.',
    files: [],
    answer: null,
    ...content,
  },
  member: { userUuid: 'uuid-1', nickname: '별빛여행자', name: '홍*동', status: 'NORMAL' },
  overdue: false,
  answeredBy: null,
  ...overrides,
});

export const answeredInquiry = (answer: string, answeredBy = 'manager01') =>
  inquiry({ answeredBy }, { answer }, { status: 'ANSWERED', answeredAt: '2026-12-25 11:00:00' });
