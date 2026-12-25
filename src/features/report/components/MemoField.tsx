/**
 * 신고 검토 메모 입력칸 (필수, 1,000자)
 *
 * @example <MemoField label="판단 근거" error={errors.memo?.message} {...register('memo')} />
 */
import { useTranslation } from 'react-i18next';
import { FormField } from '@/shared/ui/FormField';
import { Textarea, type TextareaProps } from '@/shared/ui/Textarea';
import { MEMO_MAX } from '../model/reviewForm';

export interface MemoFieldProps extends TextareaProps {
  label: string;
  error: string | undefined;
}

export function MemoField({ label, error, ...props }: MemoFieldProps) {
  const { t } = useTranslation('report');
  return (
    <FormField label={label} htmlFor="memo" error={error} required>
      <Textarea id="memo" rows={5} maxLength={MEMO_MAX} invalid={!!error} {...props} />
      <p className="text-sm text-muted-foreground">{t('memoHint')}</p>
    </FormField>
  );
}
