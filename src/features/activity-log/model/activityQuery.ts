/** 활동 기록 조건. 주소에 담는다 (새로고침·뒤로 가기 유지) */
import { DATE_FORMAT, isValidDate } from '@/shared/utils/date';

/** 한 페이지의 기록 수 */
export const ACTIVITY_PAGE_SIZE = 20;
/** 검색어 최대 길이 (서버와 같음) */
export const LOGIN_ID_MAX = 20;
export const TARGET_MAX = 40;

/** 한 일 코드 (nova-api `docs/api-client-guide.md`). 서버에 새 코드가 생기면 번역과 함께 추가한다 */
export const ACTIVITY_ACTIONS = [
  'ADMIN_LOGIN',
  'INITIAL_PASSWORD_CHANGE',
  'LOGOUT',
  'LOGOUT_ALL',
  'PASSWORD_CHANGE',
  'ADMIN_WITHDRAW',
  'MEMBER_STATISTICS_VIEW',
  'SIGNUP_STATISTICS_VIEW',
  'MATCHING_STATISTICS_VIEW',
  'MATCHING_DAILY_STATISTICS_VIEW',
  'MATCHING_WEIGHT_STATISTICS_VIEW',
  'SURVEY_STATISTICS_VIEW',
  'TODO_VIEW',
  'MEMBER_LIST',
  'MEMBER_SEARCH',
  'MEMBER_VIEW',
  'MEMBER_MEMO_LIST',
  'MEMBER_MEMO_CREATE',
  'MEMBER_MEMO_DELETE',
  'MANUAL_MATCHING_CANDIDATES',
  'MANUAL_MATCHING_CREATE',
  'MANUAL_MATCHING_LIST',
  'MEMBER_SUSPEND',
  'MEMBER_RESUME',
  'MEMBER_APPROVE',
  'MEMBER_REJECT',
  'REPORT_LIST',
  'REPORT_VIEW',
  'REPORT_FILE_VIEW',
  'REPORT_CHAT_VIEW',
  'REPORT_CHAT_IMAGE_VIEW',
  'REPORT_HANDLE',
  'REPORT_CONFIRM',
  'SANCTION_LIST',
  'SANCTION_CANCEL',
  'SANCTION_PERMANENT',
  'INQUIRY_LIST',
  'INQUIRY_VIEW',
  'INQUIRY_FILE_VIEW',
  'INQUIRY_ANSWER',
  'GUEST_INQUIRY_LIST',
  'GUEST_INQUIRY_VIEW',
  'GUEST_INQUIRY_ANSWER',
  'SURVEY_QUESTION_LIST',
  'SURVEY_QUESTION_VIEW',
  'SURVEY_QUESTION_CREATE',
  'SURVEY_QUESTION_UPDATE',
  'SURVEY_QUESTION_ORDER_CHANGE',
  'SURVEY_QUESTION_MATCHING_CHANGE',
  'SURVEY_QUESTION_VISIBILITY_CHANGE',
  'SESSION_LIST',
  'SESSION_LOGOUT',
  'SESSION_LOGOUT_ALL',
  'SIGNUP_LIMIT_VIEW',
  'SIGNUP_LIMIT_CHANGE',
  'MATCHING_WEIGHT_VIEW',
  'MATCHING_WEIGHT_CHANGE',
  'SIGNUP_APPROVAL_SETTING_VIEW',
  'SIGNUP_APPROVAL_SETTING_CHANGE',
  'CODE_LIST',
  'CODE_CREATE',
  'CODE_UPDATE',
  'CODE_VISIBILITY_CHANGE',
  'NOTICE_LIST',
  'NOTICE_VIEW',
  'NOTICE_CREATE',
  'NOTICE_UPDATE',
  'NOTICE_VISIBILITY_CHANGE',
  'NOTICE_DELETE',
  'FAQ_LIST',
  'FAQ_VIEW',
  'FAQ_CREATE',
  'FAQ_UPDATE',
  'FAQ_VISIBILITY_CHANGE',
  'FAQ_DELETE',
  'DISPLAY_LIST',
  'DISPLAY_VIEW',
  'DISPLAY_CREATE',
  'DISPLAY_UPDATE',
  'DISPLAY_VISIBILITY_CHANGE',
  'ADMIN_LIST',
  'ADMIN_CREATE',
  'ADMIN_PASSWORD_RESET',
  'ADMIN_ROLE_CHANGE',
  'ADMIN_SUSPEND',
  'ADMIN_RESUME',
  'ADMIN_DELETE',
  'ADMIN_LIMIT_VIEW',
  'ADMIN_LIMIT_CHANGE',
  'ACTIVITY_LOG_VIEW',
  'ACTIVITY_LOG_EXPORT',
] as const;

export interface ActivityFilters {
  loginId: string;
  action: string;
  target: string;
  /** `YYYY-MM-DD`, 그날 포함 */
  from: string;
  to: string;
  /** 대상 회원의 닉네임 */
  nickname: string;
  /** 전체가 정확히 같아야 찾는다. 개인정보라 주소에 담지 않고 화면 상태로만 둔다 */
  name?: string;
}

export interface ActivityQuery extends ActivityFilters {
  /** 0부터 */
  page: number;
  /** 한 쪽 건수. 없으면 20 */
  size?: number;
}

/** 주소에 아무것도 없을 때의 조건 */
export const ACTIVITY_QUERY_DEFAULTS: ActivityQuery = {
  loginId: '',
  action: '',
  target: '',
  from: '',
  to: '',
  nickname: '',
  page: 0,
};

const dateOnly = (value: string) => (isValidDate(value, DATE_FORMAT.DATE) ? value : '');

/** 주소에 잘못된 값이 있으면 그 조건을 뺀다 (예: `?action=WRONG`) */
export function sanitizeActivityQuery(query: ActivityQuery): ActivityQuery {
  return {
    loginId: query.loginId.trim().slice(0, LOGIN_ID_MAX),
    action: ACTIVITY_ACTIONS.some((code) => code === query.action) ? query.action : '',
    target: query.target.trim().slice(0, TARGET_MAX),
    from: dateOnly(query.from),
    to: dateOnly(query.to),
    nickname: query.nickname.trim(),
    page: query.page,
  };
}

/** 서버로 보낼 조건. 빈 조건은 뺀다 */
export function toFilterParams(filters: ActivityFilters) {
  const { loginId, action, target, from, to, nickname, name = '' } = filters;
  return Object.fromEntries(
    Object.entries({ loginId, action, target, from, to, nickname, name }).filter(
      ([, value]) => value !== '',
    ),
  );
}
