/**
 * CSS 클래스 이름 합치기 (Tailwind 전용)
 *
 * - 조건에 따라 클래스를 넣고 뺄 수 있다 (clsx).
 * - Tailwind 클래스가 겹치면 뒤에 온 값만 남긴다 (tailwind-merge).
 *   예: `p-2` 와 `p-4` 가 함께 오면 `p-4` 만 남는다.
 *
 * @example
 * cn('px-2 py-1', isActive && 'bg-blue-500', className)
 * cn('p-2', 'p-4') // 'p-4'
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
