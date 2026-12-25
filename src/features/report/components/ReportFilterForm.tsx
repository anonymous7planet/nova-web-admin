/**
 * 신고 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <ReportFilterForm filters={filters} onSubmit={list.set} onReset={list.reset} />
 */
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { VIOLATION_CODES } from '@/shared/api/moderation';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { UUID_MAX, type ReportFilters } from '../model/reportQuery';
import { REPORT_STATUSES } from '../model/types';

export interface ReportFilterFormProps {
  /** 지금 적용된 조건 */
  filters: ReportFilters;
  onSubmit: (filters: ReportFilters) => void;
  onReset: () => void;
}

export function ReportFilterForm({ filters, onSubmit, onReset }: ReportFilterFormProps) {
  const { t } = useTranslation('report');
  const selects = [
    {
      name: 'status',
      options: REPORT_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
    },
    {
      name: 'reasonCode',
      options: VIOLATION_CODES.map((value) => ({ value, label: t(`reason.${value}`) })),
    },
  ] as const;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof ReportFilters) => String(form.get(name) ?? '').trim();
    onSubmit({
      status: value('status'),
      reasonCode: value('reasonCode'),
      reportedUserUuid: value('reportedUserUuid'),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
      <FormField label={t('field.reportedUserUuid')} htmlFor="reportedUserUuid">
        <Input
          id="reportedUserUuid"
          name="reportedUserUuid"
          autoComplete="off"
          spellCheck={false}
          maxLength={UUID_MAX}
          defaultValue={filters.reportedUserUuid}
        />
      </FormField>
      <div className="flex gap-2">
        <Button type="submit">{t('filter.submit')}</Button>
        <Button variant="outline" onClick={onReset}>
          {t('filter.reset')}
        </Button>
      </div>
    </form>
  );
}
