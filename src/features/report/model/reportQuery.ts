/** 신고 목록 조건 (주소에 담긴다) */
import { REPORT_SOURCES, VIOLATION_CODES } from '@/shared/api/moderation';
import { REPORT_STATUSES } from './types';

export interface ReportFilters {
  status: string;
  reasonCode: string;
  reportedUserUuid: string;
  source: string;
  nickname: string;
  /** 전체가 정확히 같아야 찾는다. 개인정보라 주소에 담지 않고 화면 상태로만 둔다 */
  name?: string;
}

export interface ReportQuery extends ReportFilters {
  /** 0부터 */
  page: number;
}

/** 회원 uuid 최대 길이 (서버와 같음) */
export const UUID_MAX = 40;

/** 주소에 아무것도 없을 때의 조건 */
export const REPORT_QUERY_DEFAULTS: ReportQuery = {
  status: '',
  reasonCode: '',
  reportedUserUuid: '',
  source: '',
  nickname: '',
  page: 0,
};

const oneOf = (values: readonly string[], value: string) => (values.includes(value) ? value : '');

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?status=WRONG`) */
export const sanitizeReportQuery = (query: ReportQuery): ReportQuery => ({
  status: oneOf(REPORT_STATUSES, query.status),
  reasonCode: oneOf(VIOLATION_CODES, query.reasonCode),
  reportedUserUuid: query.reportedUserUuid.trim().slice(0, UUID_MAX),
  source: oneOf(REPORT_SOURCES, query.source),
  nickname: query.nickname.trim(),
  page: query.page,
});

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export const toRequestParams = ({ page, ...filters }: ReportQuery) => ({
  ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
  page,
});
