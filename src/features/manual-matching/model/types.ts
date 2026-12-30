/** 수동 매칭 타입 (nova-api member 서비스 `ManualMatchingDto` 와 1:1) */

/** 고른 이유 최대 길이 (서버와 같음) */
export const REASON_MAX = 500;

/** 함께 답한 설문 문항이 이보다 적으면 설문 점수는 총점에 들어가지 않는다 (서버와 같음) */
export const MIN_SURVEY_COUNT = 5;

/** `CandidateResponse`: 이어 줄 수 있는 회원 */
export interface MatchingCandidate {
  userUuid: string;
  nickname: string;
  age: number | null;
  city: string | null;
  /** 관심사부터 생활 습관까지의 만점은 소개 점수 비율과 같다 */
  score: {
    total: number;
    hobby: number;
    age: number;
    region: number;
    lifestyle: number;
    /** 0~100 */
    survey: number;
    /** 함께 답한 설문 문항 수 */
    surveyCount: number;
  };
  /** 한쪽에게 이미 소개된 사이. 이어 주면 소개받지 못한 쪽에만 소개된다 */
  introduced: boolean;
}

/** `CreateRequest` */
export interface CreateRequest {
  /** 먼저 고른 회원 */
  userUuid: string;
  /** 후보 목록에서 고른 회원 */
  targetUserUuid: string;
  reason: string;
}

/** `MemberResponse`: 이어 준 회원과 반응 */
export interface MatchedMember {
  userUuid: string;
  /** 개인정보를 지운 회원이면 null */
  nickname: string | null;
  /** 이번에 상대를 소개받았는지. 예전에 이미 소개받았으면 false */
  introduced: boolean;
  /** 이번 소개로 상대의 프로필을 봤는지 */
  viewed: boolean;
  /** 상대에게 친구 요청을 보낸 적이 있는지 */
  requested: boolean;
}

/** `MatchingResponse`: 수동 매칭 기록과 지금까지의 결과 */
export interface ManualMatching {
  manualMatchingId: number;
  /** 두 회원. 먼저 고른 회원부터 */
  members: MatchedMember[];
  /** 이어 줄 때의 점수 (0~100) */
  score: number;
  /** HTML 이 아닌 글자. 둘 중 한 명의 개인정보를 지웠으면 null */
  reason: string | null;
  /** 친구가 된 적이 있는지 */
  friends: boolean;
  /** 이어 준 관리자의 아이디 */
  matchedBy: string | null;
  matchedAt: string;
}
