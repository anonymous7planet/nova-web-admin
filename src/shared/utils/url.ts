/**
 * URL·쿼리 문자열 유틸 (브라우저 표준 URLSearchParams 기반)
 */

type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>;

/**
 * 객체를 쿼리 문자열로 바꾼다. 값이 null·undefined·빈 문자열이면 뺀다.
 * 배열은 같은 키를 반복한다 (Spring `@RequestParam List<String>` 이 받는 형식).
 *
 * @example buildQueryString({ page: 1, keyword: '', tags: ['a', 'b'] }) // 'page=1&tags=a&tags=b'
 */
export function buildQueryString(params: QueryParams): string {
  const search = new URLSearchParams();
  for (const [key, raw] of Object.entries(params)) {
    const values = Array.isArray(raw) ? raw : [raw];
    for (const value of values) {
      if (value == null || value === '') continue;
      search.append(key, String(value));
    }
  }
  return search.toString();
}

/**
 * 쿼리 문자열을 객체로 바꾼다. 같은 키가 여러 번 나오면 배열이 된다.
 *
 * @example parseQueryString('?page=1&tags=a&tags=b') // { page: '1', tags: ['a', 'b'] }
 */
export function parseQueryString(query: string): Record<string, string | string[]> {
  const result: Record<string, string | string[]> = {};
  new URLSearchParams(query).forEach((value, key) => {
    const prev = result[key];
    if (prev === undefined) result[key] = value;
    else result[key] = Array.isArray(prev) ? [...prev, value] : [prev, value];
  });
  return result;
}

/**
 * 경로 조각을 `/` 하나로 이어 붙인다.
 *
 * @example joinPath('/api/', '/auth', 'v1/login') // '/api/auth/v1/login'
 */
export function joinPath(...parts: string[]): string {
  const joined = parts
    .filter((p) => p !== '')
    .map((p, i) => (i === 0 ? p.replace(/\/+$/, '') : p.replace(/^\/+|\/+$/g, '')))
    .join('/');
  return joined || '/';
}
