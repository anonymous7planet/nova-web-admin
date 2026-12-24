import {
  capitalize,
  defaultIfBlank,
  formatPhone,
  isBlank,
  isNotBlank,
  maskEmail,
  maskName,
  maskPhone,
  truncate,
} from './string';

describe('string 유틸', () => {
  it.each([
    [null, true],
    [undefined, true],
    ['', true],
    ['   ', true],
    ['a', false],
  ])('isBlank(%j) → %s', (value, expected) => {
    expect(isBlank(value)).toBe(expected);
    expect(isNotBlank(value)).toBe(!expected);
  });

  it('defaultIfBlank: 비어 있으면 기본값', () => {
    expect(defaultIfBlank(' ', '-')).toBe('-');
    expect(defaultIfBlank('abc', '-')).toBe('abc');
  });

  it('truncate: 최대 길이를 넘으면 말줄임표', () => {
    expect(truncate('안녕하세요 반갑습니다', 6)).toBe('안녕하세요…');
    expect(truncate('짧음', 10)).toBe('짧음');
  });

  it('maskEmail: 아이디 앞 2글자만 보인다', () => {
    expect(maskEmail('honggildong@nova.com')).toBe('ho*********@nova.com');
    expect(maskEmail('invalid')).toBe('invalid');
  });

  it.each([
    ['홍길동', '홍*동'],
    ['남궁민수', '남**수'],
    ['이산', '이*'],
    ['김', '김'],
  ])('maskName(%s) → %s', (name, expected) => {
    expect(maskName(name)).toBe(expected);
  });

  it('formatPhone / maskPhone', () => {
    expect(formatPhone('01012345678')).toBe('010-1234-5678');
    expect(formatPhone('0212345678')).toBe('02-1234-5678');
    expect(maskPhone('01012345678')).toBe('010-****-5678');
  });

  it('capitalize', () => {
    expect(capitalize('nova')).toBe('Nova');
  });
});
