import { axisTicks, labelIndexes, toStatisticsDays } from './chart';

it.each([
  [0, [0, 1]],
  [1, [0, 1]],
  [4, [0, 1, 2, 3, 4]],
  [5, [0, 2, 4, 6]],
  [7, [0, 2, 4, 6, 8]],
  [40, [0, 10, 20, 30, 40]],
  [41, [0, 20, 40, 60]],
  [1234, [0, 500, 1000, 1500]],
])('최댓값 %d 의 눈금은 %j', (max, ticks) => {
  expect(axisTicks(max)).toEqual(ticks);
});

it.each([7, 30, 90])('%d일이면 날짜 글자는 최대 7개이고 오늘을 포함한다', (length) => {
  const indexes = labelIndexes(length);
  expect(indexes.length).toBeGreaterThanOrEqual(5);
  expect(indexes.length).toBeLessThanOrEqual(7);
  expect(indexes.at(-1)).toBe(length - 1);
});

it.each([
  [7, 7],
  [90, 90],
  [15, 30],
  [0, 30],
])('주소의 기간 %d 은(는) %d일로 읽는다', (value, days) => {
  expect(toStatisticsDays(value)).toBe(days);
});
