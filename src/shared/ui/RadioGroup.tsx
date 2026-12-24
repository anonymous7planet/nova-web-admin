/**
 * 라디오 버튼 묶음 (여러 개 중 하나 고르기). 항목이 2~4개일 때 선택 상자보다 한눈에 보기 좋다.
 *
 * - react-hook-form 의 `register()` 결과를 그대로 넘길 수 있다 (`name`, `onChange`, `onBlur`, `ref`).
 * - 묶음 전체에 `role="radiogroup"` 과 이름(`label`)이 붙어 화면 낭독기도 읽을 수 있다.
 *
 * @example
 * <RadioGroup
 *   label={t('signup.gender')}
 *   options={GenderCode.options(t)}
 *   invalid={!!errors.gender}
 *   {...register('gender')}
 * />
 */
import type { ChangeEventHandler, FocusEventHandler, Ref } from 'react';
import { cn } from '@/shared/utils/cn';
import type { SelectOption } from './Select';

export interface RadioGroupProps {
  /** 묶음(div)의 id */
  id?: string;
  /** 묶음 이름 (화면 낭독기용, 화면에는 FormField 라벨을 쓴다) */
  label: string;
  /** 같은 묶음을 구분하는 input name */
  name: string;
  options: readonly SelectOption[];
  /** 직접 값을 다룰 때 (register 를 쓰면 생략) */
  value?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLInputElement>;
  /** 오류 상태 (빨간 글자) */
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  /** 모든 라디오에 연결된다 (react-hook-form 이 고른 값을 읽고, 오류 때 포커스하려면 필요) */
  ref?: Ref<HTMLInputElement>;
}

export function RadioGroup({
  id,
  label,
  name,
  options,
  value,
  onChange,
  onBlur,
  invalid,
  disabled,
  className,
  ref,
}: RadioGroupProps) {
  return (
    <div
      id={id}
      role="radiogroup"
      aria-label={label}
      aria-invalid={invalid || undefined}
      className={cn('flex flex-wrap gap-x-4 gap-y-1', invalid && 'text-danger', className)}
    >
      {options.map((option) => (
        <label key={option.value} className="flex min-h-10 cursor-pointer items-center gap-2">
          <input
            type="radio"
            name={name}
            value={option.value}
            // value 를 주면 직접 다루는 방식, 안 주면 register 가 다룬다
            {...(value === undefined ? {} : { checked: value === option.value })}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            ref={ref}
            className="size-5 cursor-pointer accent-primary"
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
