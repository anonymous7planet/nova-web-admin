/**
 * 신고 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <ReportFilterForm filters={filters} onSubmit={list.set} onReset={list.reset} />
 */
import { NAME_MAX, NICKNAME_KEYWORD_MAX } from '@/shared/utils/memberName';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { REPORT_SOURCES, VIOLATION_CODES } from '@/shared/api/moderation';
import { FilterForm } from '@/shared/ui/FilterForm';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { UUID_MAX, type ReportFilters } from '../model/reportQuery';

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
      name: 'reasonCode',
      options: VIOLATION_CODES.map((value) => ({ value, label: t(`reason.${value}`) })),
    },
    {
      name: 'source',
      options: REPORT_SOURCES.map((value) => ({ value, label: t(`source.${value}`) })),
    },
  ] as const;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof ReportFilters) => String(form.get(name) ?? '').trim();
    onSubmit({
      // 상태는 목록 위의 탭에서 고른다
      status: filters.status,
      reasonCode: value('reasonCode'),
      reportedUserUuid: value('reportedUserUuid'),
      source: value('source'),
      nickname: value('nickname'),
      name: value('name'),
    });
  };

  return (
    <FilterForm onSubmit={handleSubmit} onReset={onReset}>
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
      <FormField label={t('field.reportedNickname')} htmlFor="nickname">
        <Input
          id="nickname"
          name="nickname"
          autoComplete="off"
          maxLength={NICKNAME_KEYWORD_MAX}
          defaultValue={filters.nickname}
        />
      </FormField>
      <FormField label={t('field.name')} htmlFor="name">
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
