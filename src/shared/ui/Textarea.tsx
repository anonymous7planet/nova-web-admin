/**
 * 여러 줄 입력칸. `maxLength` 를 주면 오른쪽 아래에 글자 수(예: 12/1000)를 보여 준다.
 * react-hook-form 의 `register()` 결과를 그대로 넘길 수 있다.
 *
 * @example
 * <Textarea rows={5} maxLength={1000} invalid={!!errors.content} {...register('content')} />
 */
import { useState, type ChangeEvent, type Ref, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** 오류 상태 (빨간 테두리) */
  invalid?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({ className, invalid, maxLength, onChange, id, ...props }: TextareaProps) {
  // 글자 수는 입력할 때마다 센다 (register 는 값을 직접 넘기지 않으므로)
  const [length, setLength] = useState(
    () => String(props.defaultValue ?? props.value ?? '').length,
  );
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setLength(event.target.value.length);
    onChange?.(event);
  };

  return (
    <div className="flex flex-col gap-1">
      <textarea
        id={id}
        aria-invalid={invalid || undefined}
        maxLength={maxLength}
        aria-describedby={maxLength && id ? `${id}-count` : undefined}
        className={cn(
          'min-h-24 w-full rounded-md border border-input bg-card px-3 py-2 text-base outline-none',
          'focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-muted',
          invalid && 'border-danger focus:border-danger focus:ring-danger/20',
          className,
        )}
        onChange={handleChange}
        {...props}
      />
      {maxLength !== undefined && (
        <p id={id ? `${id}-count` : undefined} className="text-right text-xs text-muted-foreground">
          {length}/{maxLength}
        </p>
      )}
    </div>
  );
}
