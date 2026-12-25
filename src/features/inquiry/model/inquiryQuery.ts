/** 회원 문의와 비회원 문의의 목록 조건 (주소에 담긴다) */
import { DATE_FORMAT, isValidDate } from '@/shared/utils/date';
import { INQUIRY_CATEGORIES, INQUIRY_STATUSES } from './types';

export interface InquiryFilters {
  status: string;
  category: string;
  /** 문의한 날짜 `YYYY-MM-DD`, 그날 포함 */
  from: string;
  to: string;
}

export interface InquiryQuery extends InquiryFilters {
  /** 0부터 */
  page: number;
}

/** 주소에 아무것도 없을 때의 조건 */
export const INQUIRY_QUERY_DEFAULTS: InquiryQuery = {
  status: '',
  category: '',
  from: '',
  to: '',
  page: 0,
};

const oneOf = (values: readonly string[], value: string) => (values.includes(value) ? value : '');
const dateOnly = (value: string) => (isValidDate(value, DATE_FORMAT.DATE) ? value : '');

/**
 * 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?status=WRONG`).
 * 종류는 회원 문의와 비회원 문의가 달라 `categories` 로 받는다.
 */
export const sanitizeInquiryQuery = (
  query: InquiryQuery,
  categories: readonly string[] = INQUIRY_CATEGORIES,
): InquiryQuery => ({
  status: oneOf(INQUIRY_STATUSES, query.status),
  category: oneOf(categories, query.category),
  from: dateOnly(query.from),
  to: dateOnly(query.to),
  page: query.page,
});

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export const toRequestParams = ({ page, ...filters }: InquiryQuery) => ({
  ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
  page,
});
