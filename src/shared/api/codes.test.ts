import { fromYesNo, toYesNo, YesNoCode } from './codes';

describe('YesNoCode', () => {
  it('서버 코드 값과 같다', () => {
    expect(YesNoCode.codes).toEqual(['Y', 'N']);
  });

  it('toYesNo: boolean → Y/N', () => {
    expect(toYesNo(true)).toBe('Y');
    expect(toYesNo(false)).toBe('N');
  });

  it.each([
    ['Y', true],
    ['N', false],
    [null, false],
    [undefined, false],
    ['y', false],
  ])('fromYesNo(%s) → %s', (value, expected) => {
    expect(fromYesNo(value)).toBe(expected);
  });
});
