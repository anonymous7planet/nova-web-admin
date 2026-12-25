/**
 * 회원 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <MemberFilters query={query} onSubmit={list.set} onReset={list.reset} />
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { NICKNAME_MAX, type MemberQuery } from '../model/memberQuery';
import { GENDERS, MEMBER_STATUSES, SERVICE_MODES, SIGNUP_APPROVALS } from '../model/types';

type Filters = Omit<MemberQuery, 'page'>;

export interface MemberFiltersProps {
  /** 지금 적용된 조건 */
  query: MemberQuery;
  onSubmit: (filters: Filters) => void;
  onReset: () => void;
}

export function MemberFilters({ query, onSubmit, onReset }: MemberFiltersProps) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const [dateError, setDateError] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof Filters) => String(form.get(name) ?? '').trim();
    const filters: Filters = {
      nickname: value('nickname'),
      status: value('status'),
      gender: value('gender'),
      serviceMode: value('serviceMode'),
      approval: value('approval'),
      joinedFrom: value('joinedFrom'),
      joinedTo: value('joinedTo'),
    };
    const wrongOrder =
      filters.joinedFrom !== '' && filters.joinedTo !== '' && filters.joinedFrom > filters.joinedTo;
    setDateError(wrongOrder);
    if (!wrongOrder) onSubmit(filters);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7"
    >
      <FormField label={t('field.nickname')} htmlFor="nickname">
        <Input
          id="nickname"
          name="nickname"
          autoComplete="off"
          maxLength={NICKNAME_MAX}
          defaultValue={query.nickname}
        />
      </FormField>
      <FormField label={t('field.status')} htmlFor="status">
        <Select
          id="status"
          name="status"
          placeholder={t('all')}
          options={MEMBER_STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))}
          defaultValue={query.status}
        />
      </FormField>
      <FormField label={t('field.approval')} htmlFor="approval">
        <Select
          id="approval"
          name="approval"
          placeholder={t('all')}
          options={SIGNUP_APPROVALS.map((value) => ({ value, label: t(`approval.${value}`) }))}
          defaultValue={query.approval}
        />
      </FormField>
      <FormField label={t('field.serviceMode')} htmlFor="serviceMode">
        <Select
          id="serviceMode"
          name="serviceMode"
          placeholder={t('all')}
          options={SERVICE_MODES.map((value) => ({ value, label: t(`serviceMode.${value}`) }))}
          defaultValue={query.serviceMode}
        />
      </FormField>
      <FormField label={t('field.gender')} htmlFor="gender">
        <Select
          id="gender"
          name="gender"
          placeholder={t('all')}
          options={GENDERS.map((value) => ({ value, label: tc(`code.gender.${value}`) }))}
          defaultValue={query.gender}
        />
      </FormField>
      <FormField
        label={t('field.joinedFrom')}
        htmlFor="joinedFrom"
        error={dateError ? t('filter.dateOrder') : undefined}
      >
        <Input
          id="joinedFrom"
          name="joinedFrom"
          type="date"
          max="9999-12-31"
          invalid={dateError}
          defaultValue={query.joinedFrom}
        />
      </FormField>
      <FormField label={t('field.joinedTo')} htmlFor="joinedTo">
        <Input
          id="joinedTo"
          name="joinedTo"
          type="date"
          max="9999-12-31"
          invalid={dateError}
          defaultValue={query.joinedTo}
        />
      </FormField>
      <div className="flex justify-end gap-2 self-end lg:col-span-2 xl:col-span-1 2xl:col-span-full">
        <Button variant="outline" onClick={onReset}>
          {t('filter.reset')}
        </Button>
        <Button type="submit">{t('filter.submit')}</Button>
      </div>
    </form>
  );
}
