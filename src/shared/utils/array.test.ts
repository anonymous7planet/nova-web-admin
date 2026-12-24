import { chunk, groupBy, range, sortBy, uniq, uniqBy } from './array';

describe('array 유틸', () => {
  const users = [
    { id: 1, gender: 'M', age: 30 },
    { id: 2, gender: 'F', age: 25 },
    { id: 3, gender: 'M', age: 20 },
    { id: 1, gender: 'M', age: 30 },
  ];

  it('groupBy', () => {
    const grouped = groupBy(users, (u) => u.gender);
    expect(grouped.M).toHaveLength(3);
    expect(grouped.F).toHaveLength(1);
  });

  it('chunk', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(() => chunk([1], 0)).toThrow();
  });

  it('uniq / uniqBy', () => {
    expect(uniq([1, 2, 2, 3])).toEqual([1, 2, 3]);
    expect(uniqBy(users, (u) => u.id).map((u) => u.id)).toEqual([1, 2, 3]);
  });

  it('sortBy: 원본을 바꾸지 않는다', () => {
    expect(sortBy(users, (u) => u.age).map((u) => u.age)).toEqual([20, 25, 30, 30]);
    expect(sortBy(users, (u) => u.age, 'desc').map((u) => u.age)).toEqual([30, 30, 25, 20]);
    expect(users[0]?.age).toBe(30);
  });

  it('range', () => {
    expect(range(0, 5)).toEqual([0, 1, 2, 3, 4]);
    expect(range(1, 10, 3)).toEqual([1, 4, 7]);
  });
});
