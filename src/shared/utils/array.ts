/**
 * 배열 유틸
 */

/**
 * 기준 값으로 묶는다.
 *
 * @example groupBy(users, (u) => u.gender) // { M: [...], F: [...] }
 */
export function groupBy<T, K extends PropertyKey>(
  items: readonly T[],
  getKey: (item: T) => K,
): Record<K, T[]> {
  const result = {} as Record<K, T[]>;
  for (const item of items) {
    const key = getKey(item);
    (result[key] ??= []).push(item);
  }
  return result;
}

/**
 * 정해진 크기로 나눈다.
 *
 * @example chunk([1, 2, 3, 4, 5], 2) // [[1, 2], [3, 4], [5]]
 */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (size <= 0) throw new Error('size 는 1 이상이어야 합니다.');
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

/**
 * 중복을 뺀다.
 *
 * @example uniq([1, 2, 2, 3]) // [1, 2, 3]
 */
export function uniq<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}

/**
 * 기준 값이 같은 항목은 처음 것만 남긴다.
 *
 * @example uniqBy(users, (u) => u.id)
 */
export function uniqBy<T, K>(items: readonly T[], getKey: (item: T) => K): T[] {
  const seen = new Set<K>();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * 기준 값으로 정렬한 새 배열을 만든다 (원본은 그대로).
 *
 * @example sortBy(users, (u) => u.age)          // 나이 오름차순
 * @example sortBy(users, (u) => u.age, 'desc')  // 나이 내림차순
 */
export function sortBy<T>(
  items: readonly T[],
  getKey: (item: T) => number | string,
  order: 'asc' | 'desc' = 'asc',
): T[] {
  const direction = order === 'asc' ? 1 : -1;
  return items.toSorted((a, b) => {
    const ka = getKey(a);
    const kb = getKey(b);
    if (ka < kb) return -1 * direction;
    if (ka > kb) return 1 * direction;
    return 0;
  });
}

/**
 * start 부터 end 전까지의 숫자 배열을 만든다.
 *
 * @example range(0, 5)     // [0, 1, 2, 3, 4]
 * @example range(1, 10, 3) // [1, 4, 7]
 */
export function range(start: number, end: number, step = 1): number[] {
  if (step <= 0) throw new Error('step 은 1 이상이어야 합니다.');
  const result: number[] = [];
  for (let i = start; i < end; i += step) result.push(i);
  return result;
}
