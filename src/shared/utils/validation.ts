/**
 * 값 검사 유틸
 *
 * - 단순 true/false 검사 함수와, 폼에서 쓰는 zod 규칙(`rules`)을 함께 둔다.
 * - nova-api 의 Bean Validation(`@Email`, `@NotBlank`) 과 같은 규칙을 프론트에서도 미리 검사한다.
 *   (최종 검사는 항상 서버가 한다)
 */
import { z } from 'zod';

/** 이메일 형식 (HTML 표준 input[type=email] 과 같은 규칙) */
export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

/** 한국 휴대폰 번호 (010-1234-5678, 01012345678) */
export const MOBILE_PHONE_REGEX = /^01[016789]-?\d{3,4}-?\d{4}$/;

/**
 * 비밀번호: 8~25자, 영문 소문자·대문자·숫자·특수문자(!@#$%^&*)를 각 1개 이상
 * nova-api `nova-core` 의 `RegexUtils.PASSWORD_REGEX` 와 같다 (서버와 다르면 가입이 400 으로 실패한다).
 */
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,25}$/;

/** 관리자 아이디: 영문으로 시작, 영문·숫자 4~20자 (nova-api `RegexUtils.ADMIN_ID_REGEX`) */
export const ADMIN_ID_REGEX = /^[a-zA-Z][a-zA-Z0-9]{3,19}$/;

/** @example isEmail('user@nova.com') // true */
export function isEmail(value: string): boolean {
  return EMAIL_REGEX.test(value);
}

/** @example isMobilePhone('010-1234-5678') // true */
export function isMobilePhone(value: string): boolean {
  return MOBILE_PHONE_REGEX.test(value);
}

/** @example isStrongPassword('Abc12345!') // true */
export function isStrongPassword(value: string): boolean {
  return PASSWORD_REGEX.test(value);
}

/** @example isUrl('https://nova.com') // true */
export function isUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * 폼 검사에 쓰는 zod 규칙 모음.
 * 오류 메시지에는 문장 대신 **번역 키**를 넣는다. 화면에서 `t(message)` 로 번역한다.
 *
 * @example
 * const schema = z.object({ email: rules.email(), password: rules.required() });
 */
/** 이메일 인증번호: 숫자 6자리 (nova-api `@Pattern(regexp = "[0-9]{6}")`) */
export const VERIFICATION_CODE_REGEX = /^\d{6}$/;

export const rules = {
  /** 필수 입력 (공백만 있으면 안 된다) */
  required: (message = 'validation.required') => z.string().trim().min(1, message),
  /** 필수 + 이메일 형식 */
  email: (message = 'validation.email') =>
    z.string().trim().min(1, 'validation.required').regex(EMAIL_REGEX, message),
  /** 필수 + 비밀번호 규칙 */
  password: (message = 'validation.password') =>
    z.string().min(1, 'validation.required').regex(PASSWORD_REGEX, message),
  /** 필수 + 휴대폰 번호 */
  mobilePhone: (message = 'validation.mobilePhone') =>
    z.string().trim().min(1, 'validation.required').regex(MOBILE_PHONE_REGEX, message),
  /** 필수 + 이메일 인증번호 (숫자 6자리) */
  verificationCode: (message = 'validation.verificationCode') =>
    z.string().trim().min(1, 'validation.required').regex(VERIFICATION_CODE_REGEX, message),
};

/**
 * 이메일 인증번호 규칙 (nova-api 이메일 인증: 가입 인증·비밀번호 찾기 공통)
 *
 * @example
 * const validity = useCountdown(VERIFICATION_CODE_RULE.VALID_SECONDS);
 * const resend = useCountdown(VERIFICATION_CODE_RULE.RESEND_COOLDOWN_SECONDS);
 */
export const VERIFICATION_CODE_RULE = {
  /** 자릿수 */
  LENGTH: 6,
  /** 유효 시간 (초). 서버 5분 */
  VALID_SECONDS: 300,
  /** 다시 받기까지 기다리는 시간 (초). 서버 60초 */
  RESEND_COOLDOWN_SECONDS: 60,
} as const;
