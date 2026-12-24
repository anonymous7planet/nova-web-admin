/**
 * localStorage 와 연결된 상태. 새로고침해도 값이 남는다.
 * (내부적으로 `localStore` 를 써서 키 앞에 `nova:` 가 붙는다)
 *
 * @example
 * const [viewMode, setViewMode] = useLocalStorage<'list' | 'grid'>('viewMode', 'list');
 */
import { useCallback, useState } from 'react';
import { localStore } from '@/shared/utils/storage';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => localStore.get<T>(key) ?? initialValue);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        localStore.set(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  const remove = useCallback(() => {
    localStore.remove(key);
    setValue(initialValue);
  }, [key, initialValue]);

  return [value, update, remove] as const;
}
