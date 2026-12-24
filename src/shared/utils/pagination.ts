/**
 * 페이지 번호 계산 (페이지 번호 컴포넌트 `Pagination` 이 쓴다)
 *
 * 페이지 번호는 nova-api `NovaPagingResponse` 와 같이 0부터 센다.
 */

import type { NovaPagingResponse } from '@/shared/api/types';

/** 번호 사이 생략 자리 */
export const ELLIPSIS = 'ellipsis' as const;
export type PageItem = number | typeof ELLIPSIS;

/**
 * 보여 줄 페이지 번호 목록을 만든다 (0부터). 첫·끝 페이지는 항상 보이고, 멀리 떨어진 번호는 생략한다.
 *
 * @example
 * getPageItems(5, 20) // [0, 'ellipsis', 4, 5, 6, 'ellipsis', 19]
 * getPageItems(0, 3)  // [0, 1, 2]
 */
export function getPageItems(page: number, totalPages: number, siblings = 1): PageItem[] {
  if (totalPages <= 0) return [];
  // 첫·끝 + 현재 + 양옆 + 생략 2칸 이하면 전부 보여 준다
  if (totalPages <= siblings * 2 + 5) return Array.from({ length: totalPages }, (_, i) => i);

  // 개수가 늘 같게(첫·끝 + 생략 2칸 + 현재와 양옆) 가운데 구간을 정한다
  const last = totalPages - 1;
  const start = Math.max(Math.min(page - siblings, last - 2 - siblings * 2), 2);
  const end = Math.min(Math.max(page + siblings, 2 + siblings * 2), last - 2);
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return [
    0,
    // 생략이 한 칸뿐이면 그 번호를 그대로 보여 준다
    start > 2 ? ELLIPSIS : 1,
    ...middle,
    end < last - 2 ? ELLIPSIS : last - 1,
    last,
  ];
}

/**
 * 배열을 nova-api 페이지 응답(`NovaPagingResponse`) 모양으로 자른다.
 * 가짜 API·테스트 데이터를 만들 때 쓴다. 페이지 번호는 0부터.
 *
 * @example
 * paginate(items, 0, 10); // { content: items.slice(0, 10), page: 0, totalPages: ..., ... }
 */
export function paginate<T>(
  items: readonly T[],
  page: number,
  size: number,
): NovaPagingResponse<T> {
  const safeSize = Math.max(1, Math.floor(size));
  const totalElements = items.length;
  const totalPages = Math.ceil(totalElements / safeSize);
  const safePage = Math.max(0, Math.floor(page));
  const content = items.slice(safePage * safeSize, (safePage + 1) * safeSize);
  return {
    content,
    page: safePage,
    size: safeSize,
    numberOfElements: content.length,
    totalElements,
    totalPages,
    first: safePage === 0,
    last: safePage >= totalPages - 1,
    hasNext: safePage < totalPages - 1,
    hasPrevious: safePage > 0,
  };
}
