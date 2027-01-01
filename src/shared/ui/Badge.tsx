/**
 * 작은 표시 딱지 (상태·분류·개수)
 *
 * 색은 `variant` 로 고른다. 색만으로 뜻을 전하지 말고 글자도 함께 쓴다 (색맹 사용자 고려).
 *
 * @example
 * <Badge>대표</Badge>
 * <Badge variant="success">승인</Badge>
 * <Badge variant="danger">정지</Badge>
 */
import type { VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';
import { badgeVariants } from './badgeVariants';

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ variant, className, ...props }: BadgeProps) {
  return <span data-badge className={cn(badgeVariants({ variant }), className)} {...props} />;
}
