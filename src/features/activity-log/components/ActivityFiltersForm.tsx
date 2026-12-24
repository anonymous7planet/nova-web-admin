/**
 * 활동 기록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <ActivityFiltersForm filters={query} onSubmit={list.set} onReset={list.reset} />
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import {
  ACTIVITY_ACTIONS,
  LOGIN_ID_MAX,
  TARGET_MAX,
  type ActivityFilters,
} from '../model/activityQuery';

export interface ActivityFiltersFormProps {
  /** 지금 적용된 조건 */
  filters: ActivityFilters;
  onSubmit: (filters: ActivityFilters) => void;
  onReset: () => void;
}

export function ActivityFiltersForm({ filters, onSubmit, onReset }: ActivityFiltersFormProps) {
  const { t } = useTranslation('activityLog');
  const [dateError, setDateError] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof ActivityFilters) => String(form.get(name) ?? '').trim();
    const next: ActivityFilters = {
      loginId: value('loginId'),
      action: value('action'),
      target: value('target'),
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
      className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
    >
      <FormField
        label={t('filter.from')}
        htmlFor="from"
        error={dateError ? t('filter.dateOrder') : undefined}
      >
        <Input
          id="from"
          name="from"
          type="date"
          max="9999-12-31"
          invalid={dateError}
          defaultValue={filters.from}
        />
      </FormField>
      <FormField label={t('filter.to')} htmlFor="to">
        <Input
          id="to"
          name="to"
          type="date"
          max="9999-12-31"
          invalid={dateError}
          defaultValue={filters.to}
        />
      </FormField>
      <FormField label={t('filter.loginId')} htmlFor="loginId">
        <Input
          id="loginId"
          name="loginId"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={LOGIN_ID_MAX}
          defaultValue={filters.loginId}
        />
      </FormField>
      <FormField label={t('filter.action')} htmlFor="action">
        <Select
          id="action"
          name="action"
          placeholder={t('filter.all')}
          options={ACTIVITY_ACTIONS.map((code) => ({ value: code, label: t(`action.${code}`) }))}
          defaultValue={filters.action}
        />
      </FormField>
      <FormField label={t('filter.target')} htmlFor="target">
        <Input
          id="target"
          name="target"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={t('filter.targetPlaceholder')}
          maxLength={TARGET_MAX}
          defaultValue={filters.target}
        />
      </FormField>
      <div className="flex justify-end gap-2 sm:col-span-full">
        <Button variant="outline" onClick={onReset}>
          {t('filter.reset')}
        </Button>
        <Button type="submit">{t('filter.submit')}</Button>
      </div>
    </form>
  );
}
