/**
 * 목록의 한 쪽 건수. 주소의 `?size=` 에 두어 상세에서 돌아와도 남는다.
 *
 * @example const size = usePageSize();
 */
import { useSearchParams } from 'react-router';

export const PAGE_SIZES = [20, 50, 100] as const;

export function usePageSize(): number {
  const [params] = useSearchParams();
  const size = Number(params.get('size'));
  return PAGE_SIZES.find((value) => value === size) ?? PAGE_SIZES[0];
}

/** 목록 조건에 건수를 붙인다. 기본(20건)은 서버 기본값과 같아 보내지 않는다 */
export const withPageSize = <T extends object>(query: T, size: number): T & { size?: number } =>
  size === PAGE_SIZES[0] ? query : { ...query, size };
