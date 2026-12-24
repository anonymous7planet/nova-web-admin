/**
 * 클립보드 복사. 복사에 성공하면 `copied` 가 잠시(기본 2초) true 가 된다.
 *
 * @example
 * const { copy, copied } = useCopyToClipboard();
 * <Button onClick={() => copy(traceId)}>{copied ? '복사됨' : '복사'}</Button>
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export function useCopyToClipboard(resetMs = 2000) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), resetMs);
        return true;
      } catch {
        setCopied(false);
        return false;
      }
    },
    [resetMs],
  );

  return { copy, copied };
}
