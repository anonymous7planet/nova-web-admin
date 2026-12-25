/** 제재 목록 조건 (주소에 담긴다) */
import { SANCTION_TYPES } from '@/shared/api/moderation';

export interface SanctionFilters {
  type: string;
  userUuid: string;
}

export interface SanctionQuery extends SanctionFilters {
  /** 0부터 */
  page: number;
}

/** 회원 uuid 최대 길이 (서버와 같음) */
export const UUID_MAX = 40;

/** 주소에 아무것도 없을 때의 조건 */
export const SANCTION_QUERY_DEFAULTS: SanctionQuery = { type: '', userUuid: '', page: 0 };

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?type=WRONG`) */
export const sanitizeSanctionQuery = (query: SanctionQuery): SanctionQuery => ({
  type: (SANCTION_TYPES as readonly string[]).includes(query.type) ? query.type : '',
  userUuid: query.userUuid.trim().slice(0, UUID_MAX),
  page: query.page,
});

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export const toRequestParams = ({ page, ...filters }: SanctionQuery) => ({
  ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
  page,
});
