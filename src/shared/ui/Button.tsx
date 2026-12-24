/**
 * 버튼 (shadcn/ui 방식: cva 로 모양 변형을 정의한다)
 *
 * @example
 * <Button>저장</Button>
 * <Button variant="outline" size="sm">취소</Button>
 * <Button loading>저장 중</Button>
 */
import type { VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes, Ref } from 'react';
import { cn } from '@/shared/utils/cn';
import { buttonVariants } from './buttonVariants';
import { Spinner } from './Spinner';

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** true 면 스피너를 보여 주고 버튼을 막는다 */
  loading?: boolean;
  /** 버튼 요소 (예: 폼 오류 때 이 버튼으로 이동시키기) */
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  className,
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
