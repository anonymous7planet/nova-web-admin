/**
 * 켜기/끄기 상태 (모달 열기, 펼치기 등)
 *
 * @example
 * const [open, { on, off, toggle }] = useToggle();
 */
import { useCallback, useMemo, useState } from 'react';

export function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const on = useCallback(() => setValue(true), []);
  const off = useCallback(() => setValue(false), []);
  const toggle = useCallback(() => setValue((v) => !v), []);
  const actions = useMemo(() => ({ on, off, toggle, set: setValue }), [on, off, toggle]);
  return [value, actions] as const;
}
