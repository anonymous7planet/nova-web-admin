/**
 * 선택 상자 (브라우저 기본 `<select>`). react-hook-form 의 `register()` 결과를 그대로 넘길 수 있다.
 *
 * - `options` 는 코드 유틸의 `XxxCode.options(t)` 결과를 그대로 넣으면 된다.
 * - `placeholder` 를 주면 맨 위에 "선택하세요" 같은 빈 값(`''`) 항목이 생긴다.
 * - 모바일에서는 휴대폰 기본 선택 화면이 열려 쓰기 편하다.
 *
 * @example
 * <Select
 *   id="mbti"
 *   placeholder={t('common:select.placeholder')}
 *   options={GenderCode.options(t)}
 *   invalid={!!errors.mbti}
 *   {...register('mbti')}
 * />
 */
import type { Ref, SelectHTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

/** 선택 항목 하나 */
export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** 선택 항목 목록 */
  options: readonly SelectOption[];
  /** 맨 위 빈 항목의 문구 (주면 값 `''` 항목이 추가된다) */
  placeholder?: string;
  /** 오류 상태 (빨간 테두리) */
  invalid?: boolean;
  ref?: Ref<HTMLSelectElement>;
}

export function Select({ className, options, placeholder, invalid, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(
        'h-10 w-full rounded-md border border-input bg-card px-3 text-base outline-none',
        'focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-muted',
        invalid && 'border-danger focus:border-danger focus:ring-danger/20',
        className,
      )}
      {...props}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
