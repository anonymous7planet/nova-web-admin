/**
 * 회원·비회원 문의의 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example
 * <InquiryFilterForm categories={options} filters={filters} onSubmit={list.set} onReset={list.reset} />
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select, type SelectOption } from '@/shared/ui/Select';
import type { InquiryFilters } from '../model/inquiryQuery';
import { INQUIRY_STATUSES } from '../model/types';

export interface InquiryFilterFormProps {
  /** 종류 목록. 회원 문의와 비회원 문의가 다르다 */
  categories: readonly SelectOption[];
  /** 지금 적용된 조건 */
  filters: InquiryFilters;
  onSubmit: (filters: InquiryFilters) => void;
  onReset: () => void;
}

export function InquiryFilterForm({
  categories,
  filters,
  onSubmit,
  onReset,
}: InquiryFilterFormProps) {
  const { t } = useTranslation('inquiry');
  const [dateError, setDateError] = useState(false);
  const selects = [
    {
      name: 'status',
      options: INQUIRY_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
    },
    { name: 'category', options: categories },
  ] as const;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof InquiryFilters) => String(form.get(name) ?? '');
    const next = {
      status: value('status'),
      category: value('category'),
      from: value('from'),
      to: value('to'),
    };
    const wrongOrder = next.from !== '' && next.to !== '' && next.from > next.to;
    setDateError(wrongOrder);
    if (!wrongOrder) onSubmit(next);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
    >
      {selects.map(({ name, options }) => (
        <FormField key={name} label={t(`field.${name}`)} htmlFor={name}>
          <Select
            id={name}
            name={name}
            placeholder={t('all')}
            options={options}
            defaultValue={filters[name]}
          />
        </FormField>
      ))}
      {(['from', 'to'] as const).map((name) => (
        <FormField
          key={name}
          label={t(`field.${name}`)}
          htmlFor={name}
          error={dateError && name === 'from' ? t('filter.dateOrder') : undefined}
        >
          <Input
            id={name}
            name={name}
            type="date"
            max="9999-12-31"
            invalid={dateError}
            defaultValue={filters[name]}
          />
        </FormField>
      ))}
      <div className="flex justify-end gap-2 sm:col-span-full xl:col-span-1 xl:mt-7">
        <Button variant="outline" onClick={onReset}>
          {t('filter.reset')}
        </Button>
        <Button type="submit">{t('filter.submit')}</Button>
      </div>
    </form>
  );
}
