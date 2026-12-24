import { z } from 'zod';
import { isEmail, isMobilePhone, isStrongPassword, isUrl, rules } from './validation';

describe('validation 유틸', () => {
  it('isEmail', () => {
    expect(isEmail('user@nova.com')).toBe(true);
    expect(isEmail('user@nova')).toBe(false);
    expect(isEmail('user.nova.com')).toBe(false);
  });

  it('isMobilePhone', () => {
    expect(isMobilePhone('010-1234-5678')).toBe(true);
    expect(isMobilePhone('01012345678')).toBe(true);
    expect(isMobilePhone('02-123-4567')).toBe(false);
  });

  it('isStrongPassword: nova-api 규칙 (8~25자, 소문자·대문자·숫자·특수문자 각 1개)', () => {
    expect(isStrongPassword('Abc12345!')).toBe(true);
    expect(isStrongPassword('abc12345!')).toBe(false); // 대문자 없음
    expect(isStrongPassword('Abcdefgh!')).toBe(false); // 숫자 없음
    expect(isStrongPassword('Abc123456')).toBe(false); // 특수문자 없음
    expect(isStrongPassword('Abc1234~')).toBe(false); // 허용하지 않는 특수문자
    expect(isStrongPassword('A1!a')).toBe(false); // 8자 미만
    expect(isStrongPassword(`Aa1!${'a'.repeat(22)}`)).toBe(false); // 25자 초과
  });

  it('isUrl: http·https 만 허용', () => {
    expect(isUrl('https://nova.com')).toBe(true);
    expect(isUrl('javascript:alert(1)')).toBe(false);
    expect(isUrl('nova')).toBe(false);
  });

  it('rules: 오류 메시지로 번역 키를 돌려준다', () => {
    const schema = z.object({ email: rules.email(), name: rules.required() });
    const result = schema.safeParse({ email: 'wrong', name: '  ' });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((i) => `${i.path.join('.')}:${i.message}`);
    expect(messages).toEqual(['email:validation.email', 'name:validation.required']);
  });
});

describe('rules.verificationCode (이메일 인증번호)', () => {
  const schema = z.object({ code: rules.verificationCode() });
  const messageOf = (code: string) => schema.safeParse({ code }).error?.issues[0]?.message;

  it('숫자 6자리만 통과 (앞뒤 공백은 지움)', () => {
    expect(schema.safeParse({ code: '123456' }).success).toBe(true);
    expect(schema.safeParse({ code: ' 123456 ' }).data?.code).toBe('123456');
  });

  it('비었으면 필수, 형식이 틀리면 인증번호 오류', () => {
    expect(messageOf('')).toBe('validation.required');
    expect(messageOf('12345')).toBe('validation.verificationCode');
    expect(messageOf('12a456')).toBe('validation.verificationCode');
    expect(messageOf('1234567')).toBe('validation.verificationCode');
  });
});
