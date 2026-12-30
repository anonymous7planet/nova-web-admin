/**
 * 프론트에서 따로 처리해야 하는 오류 코드 모음
 *
 * 출처: nova-api `docs/api-client-guide.md` 4장 "자주 처리해야 하는 오류"
 * 오류 코드 형식: `{모듈}-{HTTP 상태}-{순번}`
 */
export const ErrorCode = {
  /** 액세스 토큰 만료 → 재발급 후 원래 요청 재시도 (자동 처리) */
  TOKEN_EXPIRED: 'GATEWAY-401-04',
  /** 토큰이 잘못됨 → 로그인 화면으로 */
  TOKEN_INVALID: 'GATEWAY-401-02',
  /** 토큰이 없음 → 로그인 화면으로 */
  TOKEN_MISSING: 'GATEWAY-401-03',
  /** 이용 정지 회원 (게이트웨이) → 안내 후 로그아웃 */
  GATEWAY_USER_SUSPENDED: 'GATEWAY-403-04',
  /** 이용 정지 회원 (auth) → 안내 후 로그아웃 */
  AUTH_USER_SUSPENDED: 'AUTH-403-04',
  /** 로그인 실패 (이메일 또는 비밀번호가 틀림). 가입 여부는 알려 주지 않는다 */
  LOGIN_FAILED: 'AUTH-400-03',
  /** 새 비밀번호가 지금 비밀번호와 같음 */
  CURRENT_PASSWORD_MISMATCH: 'AUTH-400-06',
  SAME_AS_OLD_PASSWORD: 'AUTH-400-07',
  /** 초기 비밀번호를 쓰는 관리자의 로그인 → 새 비밀번호 설정으로 */
  PASSWORD_CHANGE_REQUIRED: 'AUTH-403-05',
  /** 이미 쓰는 관리자 아이디 */
  DUPLICATE_LOGIN_ID: 'AUTH-409-07',
  /** 같은 사건으로 묶을 수 없는 신고 번호 */
  INVALID_SAME_INCIDENT: 'MEMBER-400-19',
  /** 이미 있는 공통 코드 ID */
  DUPLICATE_CODE_ID: 'SYSTEM-409-01',
  /** 공통 코드의 상위 코드가 없거나 다른 그룹 */
  INVALID_PARENT_CODE: 'SYSTEM-400-02',
  /** 팝업·배너의 종료 일시가 시작 일시보다 늦지 않음 */
  INVALID_DISPLAY_PERIOD: 'SYSTEM-400-03',
  /** 팝업에 한국어·영어 본문이 없음 */
  DISPLAY_CONTENT_REQUIRED: 'SYSTEM-400-04',
  /** 팝업·배너 버튼 글자와 링크 중 일부만 있음 */
  DISPLAY_BUTTON_INCOMPLETE: 'SYSTEM-400-05',
  /** 탈퇴한 회원 (비밀번호가 맞을 때만 알려 준다) */
  USER_WITHDRAWN: 'AUTH-410-01',
  /** 로그인 시도 횟수 초과로 계정 잠김 → 비밀번호 재설정 안내 */
  ACCOUNT_LOCKED: 'AUTH-423-01',
  /** X-Nova-Secret 헤더가 없거나 다름 */
  MISSING_APP_SECRET: 'COMMON-403-00',
  /** 요청이 너무 많음 → Retry-After 초만큼 기다린 뒤 재시도 */
  TOO_MANY_REQUESTS: 'COMMON-429-00',
  /** 서비스가 잠시 끊긴 상태 → 10초쯤 뒤 다시 시도 */
  SERVICE_UNAVAILABLE: 'GATEWAY-503-02',
  /** 서비스 응답 시간 초과. 서버에서는 처리됐을 수 있으니 저장 요청은 자동 재시도 금지 */
  GATEWAY_TIMEOUT: 'COMMON-504-00',

  // ── 프론트에서 만드는 코드 (서버 응답이 없을 때) ──
  /** 네트워크 끊김, 서버에 닿지 못함 */
  NETWORK_ERROR: 'CLIENT-000-01',
  /** 요청 제한 시간 초과 (axios timeout) */
  REQUEST_TIMEOUT: 'CLIENT-000-02',
  /** 서버 응답이 NovaResponse 형식이 아님 */
  UNKNOWN_ERROR: 'CLIENT-000-99',
} as const;
export type KnownErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/** 재발급에 실패한 코드 (AUTH-401-03 ~ AUTH-401-06): 토큰을 지우고 로그인 화면으로 */
const REFRESH_FAILED_CODES = new Set(['AUTH-401-03', 'AUTH-401-04', 'AUTH-401-05', 'AUTH-401-06']);

/** 다시 로그인해야 하는 오류인지 (토큰 오류·재발급 실패·이용 정지) */
export function isSessionEndedCode(code: string | null | undefined): boolean {
  if (!code) return false;
  return (
    code === ErrorCode.TOKEN_INVALID ||
    code === ErrorCode.TOKEN_MISSING ||
    code === ErrorCode.GATEWAY_USER_SUSPENDED ||
    code === ErrorCode.AUTH_USER_SUSPENDED ||
    REFRESH_FAILED_CODES.has(code)
  );
}

/** 오류 코드에서 HTTP 상태 부분을 꺼낸다. 예: 'AUTH-400-03' → 400 */
export function getStatusFromCode(code: string): number | null {
  const status = Number(code.split('-')[1]);
  return Number.isInteger(status) && status > 0 ? status : null;
}
