/**
 * 문자열 유틸
 *
 * Java의 `StringUtils`(Apache Commons) 와 비슷한 함수 모음이다.
 */

/**
 * null·undefined·빈 문자열·공백만 있는 문자열이면 true.
 *
 * @example isBlank('  ') // true
 * @example isBlank('a')  // false
 */
export function isBlank(value: string | null | undefined): value is null | undefined | '' {
  return value == null || value.trim().length === 0;
}

/**
 * isBlank 의 반대.
 *
 * @example isNotBlank(' a ') // true
 */
export function isNotBlank(value: string | null | undefined): value is string {
  return !isBlank(value);
}

/**
 * 값이 비어 있으면 기본값을 돌려준다.
 *
 * @example defaultIfBlank('', '-')    // '-'
 * @example defaultIfBlank('abc', '-') // 'abc'
 */
export function defaultIfBlank(value: string | null | undefined, defaultValue: string): string {
  return isBlank(value) ? defaultValue : value;
}

/**
 * 최대 길이를 넘으면 자르고 말줄임표를 붙인다.
 *
 * @param maxLength 말줄임표를 포함한 최대 길이
 * @example truncate('안녕하세요 반갑습니다', 6) // '안녕하세요…'
 */
export function truncate(value: string, maxLength: number, ellipsis = '…'): string {
  if (value.length <= maxLength) return value;
  return value.slice(0, Math.max(0, maxLength - ellipsis.length)) + ellipsis;
}

/**
 * 이메일 아이디 부분을 가린다. 앞 2글자만 보여 준다.
 *
 * @example maskEmail('honggildong@nova.com') // 'ho*********@nova.com'
 */
export function maskEmail(email: string): string {
  const [id, domain] = email.split('@');
  if (!id || domain === undefined) return email;
  const visible = id.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(0, id.length - visible.length))}@${domain}`;
}

/**
 * 이름 가운데를 가린다.
 *
 * @example maskName('홍길동')   // '홍*동'
 * @example maskName('남궁민수') // '남**수'
 * @example maskName('이산')     // '이*'
 */
export function maskName(name: string): string {
  if (name.length <= 1) return name;
  if (name.length === 2) return `${name[0]}*`;
  return `${name[0]}${'*'.repeat(name.length - 2)}${name.at(-1)}`;
}

/**
 * 휴대폰 번호 가운데 자리를 가린다. 하이픈이 없어도 된다.
 *
 * @example maskPhone('010-1234-5678') // '010-****-5678'
 * @example maskPhone('01012345678')   // '010-****-5678'
 */
export function maskPhone(phone: string): string {
  const formatted = formatPhone(phone);
  return formatted.replace(
    /^(\d{2,3})-(\d{3,4})-(\d{4})$/,
    (_, a: string, b: string, c: string) => {
      return `${a}-${'*'.repeat(b.length)}-${c}`;
    },
  );
}

/**
 * 숫자만 있는 전화번호에 하이픈을 넣는다. 형식을 모르면 그대로 돌려준다.
 *
 * @example formatPhone('01012345678') // '010-1234-5678'
 * @example formatPhone('0212345678')  // '02-1234-5678'
 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('02')) {
    return digits.replace(/^(02)(\d{3,4})(\d{4})$/, '$1-$2-$3');
  }
  return digits.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');
}

/**
 * 첫 글자를 대문자로 바꾼다.
 *
 * @example capitalize('nova') // 'Nova'
 */
export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
