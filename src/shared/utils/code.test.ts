import { defineCodes, type CodeOf } from './code';

const StatusCode = defineCodes({
  ACTIVE: { code: 'A', labelKey: 'status.A' },
  SUSPENDED: { code: 'S', labelKey: 'status.S' },
});
type Status = CodeOf<typeof StatusCode>;

describe('code 유틸 (defineCodes)', () => {
  it('상수처럼 쓸 수 있다', () => {
    const status: Status = StatusCode.ACTIVE.code;
    expect(status).toBe('A');
  });

  it('fromCode: 코드로 항목을 찾는다', () => {
    expect(StatusCode.fromCode('S')?.labelKey).toBe('status.S');
    expect(StatusCode.fromCode('X')).toBeUndefined();
    expect(StatusCode.fromCode(null)).toBeUndefined();
  });

  it('isValid / codes', () => {
    expect(StatusCode.isValid('A')).toBe(true);
    expect(StatusCode.isValid('X')).toBe(false);
    expect(StatusCode.codes).toEqual(['A', 'S']);
  });

  it('options: 번역 함수로 셀렉트 옵션을 만든다', () => {
    const t = (key: string) => `[${key}]`;
    expect(StatusCode.options(t)).toEqual([
      { value: 'A', label: '[status.A]' },
      { value: 'S', label: '[status.S]' },
    ]);
  });

  it('변경할 수 없다', () => {
    expect(Object.isFrozen(StatusCode)).toBe(true);
  });
});
