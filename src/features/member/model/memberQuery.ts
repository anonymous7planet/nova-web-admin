/**
 * 회원 목록 조건
 *
 * 조건은 주소에 담는다 (새로고침·뒤로 가기 유지). 이메일·휴대폰은 개인정보라 주소에 담지 않고
 * 따로 찾는다 (`memberApi.search`).
 */
import { DATE_FORMAT, isValidDate } from '@/shared/utils/date';
import { KOREA_CITIES } from '@/shared/utils/koreaCity';
import {
  GENDERS,
  MEMBER_STATUSES,
  SERVICE_MODES,
  SIGNUP_APPROVALS,
  type MemberType,
  type ServiceMode,
} from './types';

/** 한 페이지의 회원 수 */
export const MEMBER_PAGE_SIZE = 20;
/** 닉네임 검색어 최대 길이 (서버와 같음) */
export const NICKNAME_MAX = 20;

/** 나이 조건의 최댓값 (서버와 같음) */
export const AGE_MAX = 120;
/** 신고받은 적: 있음, 없음 (기각된 신고도 센다) */
export const REPORTED_VALUES = ['true', 'false'] as const;
/** 이 날수 이상 접속하지 않은 회원 */
export const INACTIVE_DAYS = ['5', '7', '23', '30'] as const;
/** 휴면: 휴면만, 휴면 아닌 회원만 */
export const DORMANT_VALUES = ['true', 'false'] as const;
/** `MemberSortCode`. 빈 값이면 최근 가입 순 */
export const MEMBER_SORTS = ['LAST_LOGIN', 'REPORT_COUNT'] as const;

export interface MemberQuery {
  nickname: string;
  status: string;
  gender: string;
  serviceMode: string;
  approval: string;
  /** `YYYY-MM-DD`, 그날 포함 */
  joinedFrom: string;
  joinedTo: string;
  /** 만 나이, 그 나이 포함 */
  minAge: string;
  maxAge: string;
  /** 사는 시/도 */
  city: string;
  reported: string;
  /** 직접 로그인한 날짜, 그날 포함. 로그인한 적 없는 회원은 빠진다 */
  lastLoginFrom: string;
  lastLoginTo: string;
  inactiveDays: string;
  dormant: string;
  sort: string;
  /** 전체가 정확히 같아야 찾는다. 개인정보라 주소에 담지 않고 화면 상태로만 둔다 */
  name?: string;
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
  minAge: '',
  maxAge: '',
  city: '',
  reported: '',
  lastLoginFrom: '',
  lastLoginTo: '',
  inactiveDays: '',
  dormant: '',
  sort: '',
  page: 0,
};

const oneOf = (allowed: readonly string[], value: string) => (allowed.includes(value) ? value : '');
const dateOnly = (value: string) => (isValidDate(value, DATE_FORMAT.DATE) ? value : '');

/** 나이로 쓸 수 있는 글자인지 (0~120 정수) */
export const isAge = (value: string) => /^\d{1,3}$/.test(value) && Number(value) <= AGE_MAX;
const ageOnly = (value: string) => (isAge(value) ? value : '');

/** 고를 수 있는 이용 서비스. 맞선 회원을 볼 수 없는 매니저가 맞선으로 조회하면 서버가 403 을 준다 */
export const serviceModesFor = (canViewMatch: boolean): readonly ServiceMode[] =>
  canViewMatch ? SERVICE_MODES : SERVICE_MODES.filter((mode) => mode !== 'MATCH');

export interface MemberListScope {
  /** 회원 구분. 없으면 전체 회원 */
  type?: MemberType;
  /** 맞선 회원을 볼 수 있는지 */
  canViewMatch: boolean;
}

/**
 * 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?status=WRONG`).
 * 회원 구분이 정해진 목록에서는 이용 서비스와 가입 승인이 이미 정해져 있어 그 조건도 뺀다
 */
export function sanitizeMemberQuery(
  query: MemberQuery,
  { type, canViewMatch }: MemberListScope,
): MemberQuery {
  return {
    nickname: query.nickname.trim().slice(0, NICKNAME_MAX),
    status: oneOf(MEMBER_STATUSES, query.status),
    gender: oneOf(GENDERS, query.gender),
    serviceMode: type ? '' : oneOf(serviceModesFor(canViewMatch), query.serviceMode),
    approval: type ? '' : oneOf(SIGNUP_APPROVALS, query.approval),
    joinedFrom: dateOnly(query.joinedFrom),
    joinedTo: dateOnly(query.joinedTo),
    minAge: ageOnly(query.minAge),
    maxAge: ageOnly(query.maxAge),
    city: oneOf(KOREA_CITIES, query.city),
    reported: oneOf(REPORTED_VALUES, query.reported),
    lastLoginFrom: dateOnly(query.lastLoginFrom),
    lastLoginTo: dateOnly(query.lastLoginTo),
    inactiveDays: oneOf(INACTIVE_DAYS, query.inactiveDays),
    dormant: oneOf(DORMANT_VALUES, query.dormant),
    sort: oneOf(MEMBER_SORTS, query.sort),
    page: query.page,
  };
}

/** 서버로 보낼 값. 빈 조건은 보내지 않는다 (빈 글자를 보내면 코드 변환 오류가 난다) */
export function toRequestParams(
  query: MemberQuery,
  memberType?: MemberType,
): Record<string, string | number> {
  const filled = Object.entries(query).filter(([, value]) => value !== '');
  return {
    size: MEMBER_PAGE_SIZE,
    ...Object.fromEntries(filled),
    ...(memberType && { memberType }),
  };
}
