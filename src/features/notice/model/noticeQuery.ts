/** 공지사항 목록 조건 (주소에 담긴다) */
import { SITES } from '@/shared/utils/siteContent';
import { NOTICE_STATUSES } from './types';

export interface NoticeFilters {
  site: string;
  status: string;
}

export interface NoticeQuery extends NoticeFilters {
  /** 0부터 */
  page: number;
}

/** 주소에 아무것도 없을 때의 조건 */
export const NOTICE_QUERY_DEFAULTS: NoticeQuery = { site: '', status: '', page: 0 };

const oneOf = (values: readonly string[], value: string) => (values.includes(value) ? value : '');

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?status=WRONG`) */
export const sanitizeNoticeQuery = (query: NoticeQuery): NoticeQuery => ({
  site: oneOf(SITES, query.site),
  status: oneOf(NOTICE_STATUSES, query.status),
  page: query.page,
});

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export const toRequestParams = ({ page, ...filters }: NoticeQuery) => ({
  ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
  page,
});
