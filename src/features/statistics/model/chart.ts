/** 통계 기간과 그래프 눈금 계산 */

/** 서버가 받는 기간 (일) */
export const STATISTICS_DAYS = [7, 30, 90] as const;
export type StatisticsDays = (typeof STATISTICS_DAYS)[number];
export const DEFAULT_STATISTICS_DAYS: StatisticsDays = 30;

/** 주소에 잘못된 기간이 있으면 기본값으로 바꾼다 (예: `?days=15`) */
export const toStatisticsDays = (value: number): StatisticsDays =>
  STATISTICS_DAYS.find((days) => days === value) ?? DEFAULT_STATISTICS_DAYS;

/**
 * 세로축 눈금. 0부터 최댓값 이상까지 1·2·5 단위의 정수로 나눈다.
 *
 * @example axisTicks(7)  // [0, 2, 4, 6, 8]
 * @example axisTicks(0)  // [0, 1]
 */
export function axisTicks(max: number): number[] {
  const rough = Math.max(max, 1) / 4;
  const power = 10 ** Math.max(Math.floor(Math.log10(rough)), 0);
  const step = [1, 2, 5, 10].map((unit) => unit * power).find((value) => value >= rough)!;
  const count = Math.max(Math.ceil(max / step), 1);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/** 날짜 글자를 붙일 막대 번호. 휴대폰에서도 겹치지 않게 오늘(마지막)부터 1일·7일·15일 간격으로 고른다 */
export function labelIndexes(length: number): number[] {
  const gap = length <= 7 ? 1 : length <= 30 ? 7 : 15;
  return Array.from({ length }, (_, index) => index).filter(
    (index) => (length - 1 - index) % gap === 0,
  );
}
