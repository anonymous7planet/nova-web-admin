/**
 * 회원 목록 조건
 *
 * 조건은 주소에 담는다 (새로고침·뒤로 가기 유지). 이메일·휴대폰은 개인정보라 주소에 담지 않고
 * 따로 찾는다 (`memberApi.search`).
 */
import { DATE_FORMAT, isValidDate } from '@/shared/utils/date';
import { GENDERS, MEMBER_STATUSES, SERVICE_MODES, SIGNUP_APPROVALS } from './types';

/** 한 페이지의 회원 수 */
export const MEMBER_PAGE_SIZE = 20;
/** 닉네임 검색어 최대 길이 (서버와 같음) */
export const NICKNAME_MAX = 20;

export interface MemberQuery {
  nickname: string;
  status: string;
  gender: string;
  serviceMode: string;
  approval: string;
  /** `YYYY-MM-DD`, 그날 포함 */
  joinedFrom: string;
  joinedTo: string;
  /** 0부터 */
  page: number;
}

/** 주소에 아무것도 없을 때의 조건 */
export const MEMBER_QUERY_DEFAULTS: MemberQuery = {
  nickname: '',
  status: '',
  gender: '',
  serviceMode: '',
  approval: '',
  joinedFrom: '',
  joinedTo: '',
  page: 0,
};

const oneOf = (allowed: readonly string[], value: string) => (allowed.includes(value) ? value : '');
const dateOnly = (value: string) => (isValidDate(value, DATE_FORMAT.DATE) ? value : '');

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?status=WRONG`) */
export function sanitizeMemberQuery(query: MemberQuery): MemberQuery {
  return {
    nickname: query.nickname.trim().slice(0, NICKNAME_MAX),
    status: oneOf(MEMBER_STATUSES, query.status),
    gender: oneOf(GENDERS, query.gender),
    serviceMode: oneOf(SERVICE_MODES, query.serviceMode),
    approval: oneOf(SIGNUP_APPROVALS, query.approval),
    joinedFrom: dateOnly(query.joinedFrom),
    joinedTo: dateOnly(query.joinedTo),
    page: query.page,
  };
}

/** 서버로 보낼 값. 빈 조건은 보내지 않는다 (빈 글자를 보내면 코드 변환 오류가 난다) */
export function toRequestParams(query: MemberQuery): Record<string, string | number> {
  const filled = Object.entries(query).filter(([, value]) => value !== '');
  return { ...Object.fromEntries(filled), size: MEMBER_PAGE_SIZE };
}
