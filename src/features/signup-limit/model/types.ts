/**
 * 가입 인원 제한 타입 (nova-api auth 서비스 `SignupLimitDto` 와 1:1)
 *
 * 제한 값의 null 은 "제한 없음", 0 은 "가입을 받지 않음"이다.
 */
export const LIMIT_FIELDS = ['maxMale', 'maxFemale', 'maxOther', 'maxDaily'] as const;
export type LimitField = (typeof LIMIT_FIELDS)[number];

/** `SignupLimitDto.UpdateRequest`: 네 항목을 통째로 바꾼다. 빠뜨린 항목은 제한이 없어지므로 모두 보낸다 */
export type UpdateRequest = Record<LimitField, number | null>;

/** `SignupLimitDto.LimitResponse` */
export interface LimitResponse extends UpdateRequest {
  /** 지금 회원 수 (탈퇴 제외, 정지 포함) */
  currentMale: number;
  currentFemale: number;
  currentOther: number;
  /** 오늘(한국 시간 0시부터) 가입한 회원 수. 탈퇴한 사람도 포함 */
  todayCount: number;
}

/** 가입 승인제 설정 (`SignupApprovalDto.SettingResponse`, `SettingRequest`) */
export interface SignupApprovalSetting {
  /** false 면 가입하면 바로 정상 회원이 된다 */
  required: boolean;
}
