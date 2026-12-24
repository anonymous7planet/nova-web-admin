/**
 * 팝업·배너 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <DisplayFilterForm filters={filters} onSubmit={list.set} onReset={list.reset} />
 */
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Select } from '@/shared/ui/Select';
import { SITES } from '@/shared/utils/siteContent';
import type { DisplayFilters } from '../model/displayQuery';
import { DISPLAY_SHAPES, DISPLAY_STATUSES } from '../model/types';

export interface DisplayFilterFormProps {
  /** 지금 적용된 조건 */
  filters: DisplayFilters;
  onSubmit: (filters: DisplayFilters) => void;
  onReset: () => void;
}

export function DisplayFilterForm({ filters, onSubmit, onReset }: DisplayFilterFormProps) {
  const { t } = useTranslation('display');
  const { t: tc } = useTranslation();
  const fields = [
    {
      name: 'status',
      options: DISPLAY_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
    },
    {
      name: 'shape',
      options: DISPLAY_SHAPES.map((value) => ({ value, label: t(`shape.${value}`) })),
    },
    {
      name: 'site',
      options: SITES.map((value) => ({ value, label: tc(`site.${value}`) })),
    },
  ] as const;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof DisplayFilters) => String(form.get(name) ?? '');
    onSubmit({ site: value('site'), shape: value('shape'), status: value('status') });
  };

  return (
    <form onSubmit={handleSubmit} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map(({ name, options }) => (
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
      <div className="flex gap-2">
        <Button type="submit">{t('filter.submit')}</Button>
        <Button variant="outline" onClick={onReset}>
          {t('filter.reset')}
        </Button>
      </div>
    </form>
  );
}
