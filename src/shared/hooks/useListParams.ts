/**
 * 목록 화면의 검색·필터·정렬·페이지 값을 **주소(URL 쿼리)** 에 담아 관리한다
 *
 * 주소에 담으면 새로고침·뒤로 가기·링크 공유를 해도 같은 목록이 보인다 (예: `/posts?page=2&keyword=공지`).
 *
 * - 기본값과 같은 값은 주소에 쓰지 않는다 (주소가 짧게 유지됨).
 * - 기본값이 숫자인 값은 숫자로 읽는다. 잘못된 값(`?page=abc`, 음수)은 기본값으로 바꾼다.
 * - `page` 가 아닌 값을 바꾸면 `page` 는 기본값(첫 페이지)으로 돌아간다 (검색어를 바꿨는데 5페이지에 머물지 않게).
 * - `defaults` 는 컴포넌트 밖 상수로 둔다 (매번 새 객체를 만들면 값을 계속 다시 계산한다).
 *
 * @example
 * const DEFAULTS = { page: 0, size: 10, keyword: '', sort: 'createdAt,desc' };
 *
 * const list = useListParams(DEFAULTS);
 * useQuery({ queryKey: ['posts', list.params], queryFn: () => fetchPosts(list.params) });
 * list.set({ keyword: '공지' }, { replace: true }); // page 는 0으로
 * list.setPage(2);
 * list.reset();                                    // 모든 조건 지우기
 */
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

/** 주소에 담을 수 있는 값 */
export type ListParamValue = string | number;
/** 기본값 객체 모양: 모든 값이 글자 또는 숫자 (interface 도 그대로 쓸 수 있음) */
export type ListParamDefaults<T> = { [K in keyof T]: ListParamValue };

/** 주소 쿼리를 기본값 모양으로 읽는다 */
export function parseListParams<T extends ListParamDefaults<T>>(
  search: URLSearchParams,
  defaults: T,
): T {
  const result: Record<string, ListParamValue> = { ...defaults };
  for (const [key, fallback] of Object.entries<ListParamValue>(defaults)) {
    const raw = search.get(key);
    if (raw === null) continue;
    if (typeof fallback === 'number') {
      const value = Number(raw);
      result[key] = Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
    } else {
      result[key] = raw;
    }
  }
  return result as unknown as T;
}

/** 값을 주소 쿼리에 쓴다. 기본값과 같으면 지운다. `defaults` 에 없는 쿼리는 그대로 둔다 */
export function writeListParams<T extends ListParamDefaults<T>>(
  search: URLSearchParams,
  values: T,
  defaults: T,
): URLSearchParams {
  const next = new URLSearchParams(search);
  for (const key of Object.keys(defaults) as (keyof T & string)[]) {
    const value = values[key];
    if (value === undefined || value === defaults[key] || value === '') next.delete(key);
    else next.set(key, String(value));
  }
  return next;
}

export interface ListParamsSetOptions {
  /** 방문 기록을 새로 쌓지 않고 바꾼다 (검색어 입력처럼 자주 바뀔 때) */
  replace?: boolean;
}

export function useListParams<T extends ListParamDefaults<T>>(defaults: T) {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => parseListParams(searchParams, defaults), [searchParams, defaults]);

  /** 값 바꾸기. `page` 를 함께 주지 않으면 page 는 기본값으로 */
  const set = useCallback(
    (changes: Partial<T>, options?: ListParamsSetOptions) => {
      setSearchParams(
        (prev) => {
          const current = parseListParams(prev, defaults);
          const resetPage =
            'page' in defaults && !('page' in changes) ? { page: defaults.page } : {};
          return writeListParams(prev, { ...current, ...resetPage, ...changes }, defaults);
        },
        { replace: options?.replace },
      );
    },
    [defaults, setSearchParams],
  );

  /** 페이지만 바꾸기 (0부터) */
  const setPage = useCallback(
    (page: number, options?: ListParamsSetOptions) =>
      set({ page } as unknown as Partial<T>, options),
    [set],
  );

  /** 모든 조건을 기본값으로 */
  const reset = useCallback(
    () => setSearchParams((prev) => writeListParams(prev, defaults, defaults)),
    [defaults, setSearchParams],
  );

  /** 기본값과 다른 조건이 있는지 (page 는 빼고 본다) */
  const isFiltered = (Object.keys(defaults) as (keyof T & string)[]).some(
    (key) => key !== 'page' && params[key] !== defaults[key],
  );

  return { params, set, setPage, reset, isFiltered };
}
