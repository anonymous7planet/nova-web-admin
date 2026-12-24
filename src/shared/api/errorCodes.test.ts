import { ErrorCode, getStatusFromCode, isSessionEndedCode } from './errorCodes';

describe('errorCodes', () => {
  it.each([
    ['GATEWAY-401-02', true],
    ['GATEWAY-401-03', true],
    ['AUTH-401-03', true],
    ['AUTH-401-06', true],
    ['AUTH-403-04', true],
    [ErrorCode.TOKEN_EXPIRED, false], // 만료는 재발급으로 처리
    ['AUTH-400-03', false],
    [null, false],
  ])('isSessionEndedCode(%s) → %s', (code, expected) => {
    expect(isSessionEndedCode(code)).toBe(expected);
  });

  it('getStatusFromCode', () => {
    expect(getStatusFromCode('AUTH-400-03')).toBe(400);
    expect(getStatusFromCode('WRONG')).toBeNull();
  });
});
