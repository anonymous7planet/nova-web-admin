/**
 * 날짜와 시각을 따로 고르는 두 칸. 값은 `YYYY-MM-DDTHH:mm` 한 글자로 합친다.
 *
 * @example <DateTimeFields id="startAt" label="노출 시작" value={value} onChange={onChange} />
 */
import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';

/** 30분 간격과 하루의 마지막 시각 */
const TIMES = [
  ...Array.from({ length: 48 }, (_, i) => {
    const hour = String(Math.floor(i / 2)).padStart(2, '0');
    return `${hour}:${i % 2 ? '30' : '00'}`;
  }),
  '23:59',
];

export interface DateTimeFieldsProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  error?: string;
  hint?: string;
}

export function DateTimeFields({
  id,
  label,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  hint,
}: DateTimeFieldsProps) {
  const { t } = useTranslation('display');
  const [date = '', time = ''] = value.split('T');
  const join = (nextDate: string, nextTime: string) =>
    onChange(nextDate || nextTime ? `${nextDate}T${nextTime}` : '');
  // 예전에 저장한 시각이 목록에 없어도 그대로 보이게 한다
  const times = !time || TIMES.includes(time) ? TIMES : [...TIMES, time].sort();

  return (
    <div className="grid grid-cols-[3fr_2fr] items-start gap-2">
      <FormField label={t('field.dateOf', { name: label })} htmlFor={id} error={error} required>
        <Input
          ref={inputRef}
          id={id}
          type="date"
          max="9999-12-31"
          value={date}
          onBlur={onBlur}
          aria-describedby={hint ? `${id}-hint` : undefined}
          invalid={!!error}
          onChange={(event) => join(event.target.value, time)}
        />
        {hint && (
          <p id={`${id}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )}
      </FormField>
      <FormField label={t('field.timeOf', { name: label })} htmlFor={`${id}-time`} required>
        <Select
          id={`${id}-time`}
          placeholder={t('form.selectTime')}
          options={times.map((each) => ({ value: each, label: each }))}
          value={time}
          onBlur={onBlur}
          invalid={!!error}
          onChange={(event) => join(date, event.target.value)}
        />
      </FormField>
    </div>
  );
}
