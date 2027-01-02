/**
 * 활동 기록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <ActivityFiltersForm filters={query} onSubmit={list.set} onReset={list.reset} />
 */
import { NAME_MAX, NICKNAME_KEYWORD_MAX } from '@/shared/utils/memberName';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { FilterForm } from '@/shared/ui/FilterForm';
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
      nickname: value('nickname'),
      name: value('name'),
    };
    const wrongOrder = next.from !== '' && next.to !== '' && next.from > next.to;
    setDateError(wrongOrder);
    if (!wrongOrder) onSubmit(next);
  };

  return (
    <FilterForm onSubmit={handleSubmit} onReset={onReset}>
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
      <FormField label={t('filter.nickname')} htmlFor="nickname">
        <Input
          id="nickname"
          name="nickname"
          autoComplete="off"
          maxLength={NICKNAME_KEYWORD_MAX}
          defaultValue={filters.nickname}
        />
      </FormField>
      <FormField label={t('filter.name')} htmlFor="name">
        <Input
          id="name"
          name="name"
          autoComplete="off"
          maxLength={NAME_MAX}
          defaultValue={filters.name}
        />
      </FormField>
    </FilterForm>
  );
}
