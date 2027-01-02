/** 팝업·배너 목록 조건 (주소에 담긴다) */
import { SITES } from '@/shared/utils/siteContent';
import { DISPLAY_CONTENT_TYPES, DISPLAY_SHAPES, DISPLAY_STATUSES } from './types';

export interface DisplayFilters {
  site: string;
  shape: string;
  status: string;
  contentType: string;
}

export interface DisplayQuery extends DisplayFilters {
  /** 0부터 */
  page: number;
}

/** 주소에 아무것도 없을 때의 조건 */
export const DISPLAY_QUERY_DEFAULTS: DisplayQuery = {
  site: '',
  shape: '',
  status: '',
  contentType: '',
  page: 0,
};

const oneOf = (values: readonly string[], value: string) => (values.includes(value) ? value : '');

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?status=WRONG`) */
export const sanitizeDisplayQuery = (query: DisplayQuery): DisplayQuery => ({
  site: oneOf(SITES, query.site),
  shape: oneOf(DISPLAY_SHAPES, query.shape),
  status: oneOf(DISPLAY_STATUSES, query.status),
  contentType: oneOf(DISPLAY_CONTENT_TYPES, query.contentType),
  page: query.page,
});

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export const toRequestParams = ({ page, ...filters }: DisplayQuery) => ({
  ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
  page,
});
