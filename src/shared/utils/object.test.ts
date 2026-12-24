import { compact, deepClone, isEmpty, omit, pick, typedKeys } from './object';

describe('object 유틸', () => {
  it.each([
    [null, true],
    [undefined, true],
    ['', true],
    [[], true],
    [{}, true],
    [new Map(), true],
    [[0], false],
    [{ a: 1 }, false],
    [0, false],
  ])('isEmpty(%j) → %s', (value, expected) => {
    expect(isEmpty(value)).toBe(expected);
  });

  it('pick / omit', () => {
    const obj = { a: 1, b: 2, c: 3 };
    expect(pick(obj, ['a', 'c'])).toEqual({ a: 1, c: 3 });
    expect(omit(obj, ['b'])).toEqual({ a: 1, c: 3 });
    expect(obj).toEqual({ a: 1, b: 2, c: 3 }); // 원본은 그대로
  });

  it('compact: 빈 값 키를 뺀다 (0 과 false 는 남긴다)', () => {
    expect(compact({ a: 'x', b: undefined, c: null, d: '', e: 0, f: false })).toEqual({
      a: 'x',
      e: 0,
      f: false,
    });
  });

  it('deepClone: 중첩 객체·Date 도 복사', () => {
    const src = { d: new Date(2026, 0, 1), n: { v: 1 } };
    const copy = deepClone(src);
    copy.n.v = 2;
    expect(src.n.v).toBe(1);
    expect(copy.d).toEqual(src.d);
    expect(copy.d).not.toBe(src.d);
  });

  it('typedKeys', () => {
    expect(typedKeys({ a: 1, b: 2 })).toEqual(['a', 'b']);
  });
});
