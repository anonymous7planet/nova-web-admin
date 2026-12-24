/** 회원 통계 타입 (nova-api auth 서비스 `MemberStatisticsDto` 와 1:1) */

/** `CountResponse`: 항목별 회원 수. 값을 정하지 않은 회원이 있을 때만 끝에 `UNKNOWN` 이 붙는다 */
export interface CountResponse {
  code: string;
  count: number;
}

/** `MembersResponse`: 일반 회원만 센다. 가입자 수가 아닌 숫자는 탈퇴한 회원을 뺀다 */
export interface MembersResponse {
  /** 가입 후 탈퇴한 사람도 포함 */
  todaySignups: number;
  yesterdaySignups: number;
  /** 정지 포함 */
  totalMembers: number;
  suspendedMembers: number;
  /** 최근 7일 안에 직접 로그인한 회원. 자동 로그인은 빠지므로 "활성 회원" 이 아니다 */
  recentLoginMembers: number;
  genders: CountResponse[];
  ageGroups: CountResponse[];
  serviceModes: CountResponse[];
}

/** `DailySignupResponse`: 하루 가입자 수 */
export interface DailySignupResponse {
  /** `YYYY-MM-DD` (한국 시간) */
  date: string;
  count: number;
}
