import { ELLIPSIS, getPageItems, paginate } from './pagination';

const E = ELLIPSIS;

describe('getPageItems (0부터 센 페이지 번호)', () => {
  it.each([
    [0, 0, []],
    [0, 1, [0]],
    [1, 3, [0, 1, 2]],
    [3, 7, [0, 1, 2, 3, 4, 5, 6]],
  ])('page %i / 전체 %i → 모두 보여 준다', (page, total, expected) => {
    expect(getPageItems(page, total)).toEqual(expected);
  });

  it.each([
    [0, [0, 1, 2, 3, 4, E, 19]],
    [3, [0, 1, 2, 3, 4, E, 19]],
    [4, [0, E, 3, 4, 5, E, 19]],
    [10, [0, E, 9, 10, 11, E, 19]],
    [15, [0, E, 14, 15, 16, E, 19]],
    [16, [0, E, 15, 16, 17, 18, 19]],
    [19, [0, E, 15, 16, 17, 18, 19]],
  ])('page %i / 전체 20 → 첫·끝은 늘 보이고 개수는 7개로 같다', (page, expected) => {
    expect(getPageItems(page, 20)).toEqual(expected);
  });

  it('siblings 로 양옆 개수를 바꾼다', () => {
    expect(getPageItems(10, 30, 2)).toEqual([0, E, 8, 9, 10, 11, 12, E, 29]);
  });
});

describe('paginate (배열 → 페이지 응답)', () => {
  const items = Array.from({ length: 23 }, (_, i) => i + 1);

  it('첫 페이지', () => {
    expect(paginate(items, 0, 10)).toEqual({
      content: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      page: 0,
      size: 10,
      numberOfElements: 10,
      totalElements: 23,
      totalPages: 3,
      first: true,
      last: false,
      hasNext: true,
      hasPrevious: false,
    });
  });

  it('마지막 페이지는 남은 개수만', () => {
    const last = paginate(items, 2, 10);
    expect(last.content).toEqual([21, 22, 23]);
    expect(last.numberOfElements).toBe(3);
    expect([last.last, last.hasNext, last.hasPrevious]).toEqual([true, false, true]);
  });

  it('빈 목록·범위를 넘은 페이지는 빈 content', () => {
    expect(paginate([], 0, 10)).toMatchObject({ content: [], totalPages: 0, totalElements: 0 });
    expect(paginate(items, 9, 10).content).toEqual([]);
  });
});
