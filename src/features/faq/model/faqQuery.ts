/** FAQ 목록 조건 (주소에 담긴다) */
import { SITES } from '@/shared/utils/siteContent';
import { FAQ_CATEGORIES } from './types';

/** 공개 여부 조건의 값 */
export const VISIBLE_VALUES = ['true', 'false'] as const;

export interface FaqFilters {
  site: string;
  category: string;
  /** 공개 여부: 'true', 'false' */
  visible: string;
}

export interface FaqQuery extends FaqFilters {
  /** 0부터 */
  page: number;
}

/** 주소에 아무것도 없을 때의 조건 */
export const FAQ_QUERY_DEFAULTS: FaqQuery = { site: '', category: '', visible: '', page: 0 };

const oneOf = (values: readonly string[], value: string) => (values.includes(value) ? value : '');

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?category=WRONG`) */
export const sanitizeFaqQuery = (query: FaqQuery): FaqQuery => ({
  site: oneOf(SITES, query.site),
  category: oneOf(FAQ_CATEGORIES, query.category),
  visible: oneOf(VISIBLE_VALUES, query.visible),
  page: query.page,
});

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export const toRequestParams = ({ page, ...filters }: FaqQuery) => ({
  ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
  page,
});
