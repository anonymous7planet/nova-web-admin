/**
 * 제재 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <SanctionFilterForm filters={filters} onSubmit={list.set} onReset={list.reset} />
 */
import { NAME_MAX, NICKNAME_KEYWORD_MAX } from '@/shared/utils/memberName';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { SANCTION_TYPES } from '@/shared/api/moderation';
import { FilterForm } from '@/shared/ui/FilterForm';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { UUID_MAX, type SanctionFilters } from '../model/sanctionQuery';

export interface SanctionFilterFormProps {
  /** 지금 적용된 조건 */
  filters: SanctionFilters;
  onSubmit: (filters: SanctionFilters) => void;
  onReset: () => void;
}

export function SanctionFilterForm({ filters, onSubmit, onReset }: SanctionFilterFormProps) {
  const { t } = useTranslation('sanction');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof SanctionFilters) => String(form.get(name) ?? '').trim();
    onSubmit({
      type: value('type'),
      userUuid: value('userUuid'),
      nickname: value('nickname'),
      name: value('name'),
    });
  };

  return (
    <FilterForm onSubmit={handleSubmit} onReset={onReset}>
      <FormField label={t('field.type')} htmlFor="type">
        <Select
          id="type"
          name="type"
          placeholder={t('all')}
          options={SANCTION_TYPES.map((value) => ({ value, label: t(`type.${value}`) }))}
          defaultValue={filters.type}
        />
      </FormField>
      <FormField label={t('field.userUuid')} htmlFor="userUuid">
        <Input
          id="userUuid"
          name="userUuid"
          autoComplete="off"
          spellCheck={false}
          maxLength={UUID_MAX}
          defaultValue={filters.userUuid}
        />
      </FormField>
      <FormField label={t('search.nickname')} htmlFor="nickname">
        <Input
          id="nickname"
          name="nickname"
          autoComplete="off"
          maxLength={NICKNAME_KEYWORD_MAX}
          defaultValue={filters.nickname}
        />
      </FormField>
      <FormField label={t('search.name')} htmlFor="name">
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
