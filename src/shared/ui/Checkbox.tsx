/**
 * 체크박스 + 글자. 글자를 눌러도 체크된다. react-hook-form 의 `register()` 결과를 그대로 넘길 수 있다.
 *
 * @example
 * <Checkbox label={t('signup.terms.service')} invalid={!!errors.termsAgreed} {...register('termsAgreed')} />
 */
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/shared/utils/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** 체크박스 옆에 보여 줄 글자 */
  label: ReactNode;
  /** 오류 상태 (빨간 테두리) */
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Checkbox({ label, invalid, className, ...props }: CheckboxProps) {
  return (
    <label className={cn('flex min-h-10 cursor-pointer items-center gap-2 text-base', className)}>
      <input
        type="checkbox"
        aria-invalid={invalid || undefined}
        className={cn(
          'size-5 shrink-0 cursor-pointer rounded border-input accent-primary',
          invalid && 'outline outline-2 outline-red-500',
        )}
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
