/**
 * 값이 바뀐 뒤 `delay` ms 동안 더 바뀌지 않으면 그 값을 돌려준다.
 * 검색어 입력이 끝났을 때만 API 를 부를 때 쓴다.
 *
 * @example
 * const [keyword, setKeyword] = useState('');
 * const debouncedKeyword = useDebounce(keyword, 300);
 * useQuery({ queryKey: ['search', debouncedKeyword], queryFn: ... });
 */
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
