/**
 * 객체 유틸
 */

/**
 * 비어 있는지 확인한다. null·undefined·빈 문자열·빈 배열·빈 객체·빈 Map/Set 이면 true.
 *
 * @example isEmpty({})  // true
 * @example isEmpty([0]) // false
 */
export function isEmpty(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === 'string' || Array.isArray(value)) return value.length === 0;
  if (value instanceof Map || value instanceof Set) return value.size === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * 원하는 키만 골라 새 객체를 만든다.
 *
 * @example pick({ a: 1, b: 2, c: 3 }, ['a', 'c']) // { a: 1, c: 3 }
 */
export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) result[key] = obj[key];
  }
  return result;
}

/**
 * 원하는 키를 뺀 새 객체를 만든다.
 *
 * @example omit({ a: 1, b: 2, c: 3 }, ['b']) // { a: 1, c: 3 }
 */
export function omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) delete result[key];
  return result;
}

/**
 * null·undefined·빈 문자열 값을 가진 키를 뺀다. 검색 조건을 쿼리로 보낼 때 유용하다.
 *
 * @example compact({ name: 'nova', age: undefined, keyword: '' }) // { name: 'nova' }
 */
export function compact<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v != null && v !== ''),
  ) as Partial<T>;
}

/**
 * 깊은 복사. 브라우저 표준 `structuredClone` 을 쓴다 (Date, Map, Set 도 복사된다).
 *
 * @example const copy = deepClone(form);
 */
export function deepClone<T>(value: T): T {
  return structuredClone(value);
}

/**
 * 객체 키 목록을 타입을 유지한 채 가져온다. (`Object.keys` 는 string[] 을 돌려준다)
 *
 * @example typedKeys({ a: 1, b: 2 }) // ('a' | 'b')[]
 */
export function typedKeys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}
