/**
 * 라벨 + 입력칸 + 오류 문구 묶음
 *
 * - `error` 에는 번역 키(예: 'validation.required') 또는 서버가 보낸 문구를 넣는다.
 *   번역 키면 번역하고, 아니면 그대로 보여 준다.
 *
 * @example
 * <FormField label={t('login.email')} htmlFor="email" error={errors.email?.message}>
 *   <Input id="email" {...register('email')} />
 * </FormField>
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';

export interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  const { t, i18n } = useTranslation();
  const message = error && i18n.exists(error) ? t(error) : error;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-0.5 text-danger">*</span>}
      </label>
      {children}
      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
