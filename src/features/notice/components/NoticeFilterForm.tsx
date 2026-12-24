/**
 * 공지사항 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <NoticeFilterForm filters={filters} onSubmit={list.set} onReset={list.reset} />
 */
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Select } from '@/shared/ui/Select';
import { SITES } from '@/shared/utils/siteContent';
import type { NoticeFilters } from '../model/noticeQuery';
import { NOTICE_STATUSES } from '../model/types';

export interface NoticeFilterFormProps {
  /** 지금 적용된 조건 */
  filters: NoticeFilters;
  onSubmit: (filters: NoticeFilters) => void;
  onReset: () => void;
}

export function NoticeFilterForm({ filters, onSubmit, onReset }: NoticeFilterFormProps) {
  const { t } = useTranslation('notice');
  const { t: tc } = useTranslation();
  const fields = [
    {
      name: 'status',
      options: NOTICE_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
    },
    { name: 'site', options: SITES.map((value) => ({ value, label: tc(`site.${value}`) })) },
  ] as const;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof NoticeFilters) => String(form.get(name) ?? '');
    onSubmit({ site: value('site'), status: value('status') });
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
