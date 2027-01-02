/**
 * 회원 목록 조건과 정렬 폼. "검색"을 눌러야 반영된다.
 * 회원 구분이 정해진 목록에서는 가입 승인과 이용 서비스 칸을 숨긴다.
 *
 * @example <MemberFilters scope={scope} query={query} onSubmit={list.set} onReset={list.reset} />
 */
import { NAME_MAX } from '@/shared/utils/memberName';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { FilterForm } from '@/shared/ui/FilterForm';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { KOREA_CITIES } from '@/shared/utils/koreaCity';
import {
  DORMANT_VALUES,
  INACTIVE_DAYS,
  isAge,
  MEMBER_SORTS,
  NICKNAME_MAX,
  REPORTED_VALUES,
  serviceModesFor,
  type MemberListScope,
  type MemberQuery,
} from '../model/memberQuery';
import { GENDERS, MEMBER_STATUSES, SIGNUP_APPROVALS } from '../model/types';

type Filters = Omit<MemberQuery, 'page'>;
type FilterErrors = Partial<Record<keyof Filters, string>>;

export interface MemberFiltersProps {
  /** 회원 구분과 맞선 회원 조회 권한 */
  scope: MemberListScope;
  /** 지금 적용된 조건 */
  query: MemberQuery;
  onSubmit: (filters: Filters) => void;
  onReset: () => void;
}

const isReversed = (from: string, to: string) => from !== '' && to !== '' && from > to;

export function MemberFilters({ scope, query, onSubmit, onReset }: MemberFiltersProps) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const [errors, setErrors] = useState<FilterErrors>({});

  /** 잘못 입력한 칸 → 안내 문구 */
  const validate = ({ minAge, maxAge, ...filters }: Filters): FilterErrors => {
    const found: FilterErrors = {};
    if (isReversed(filters.joinedFrom, filters.joinedTo)) {
      found.joinedFrom = t('filter.dateOrder');
    }
    if (isReversed(filters.lastLoginFrom, filters.lastLoginTo)) {
      found.lastLoginFrom = t('filter.dateOrder');
    }
    if (minAge !== '' && !isAge(minAge)) found.minAge = t('filter.ageRange');
    if (maxAge !== '' && !isAge(maxAge)) found.maxAge = t('filter.ageRange');
    if (isAge(minAge) && isAge(maxAge) && Number(minAge) > Number(maxAge)) {
      found.minAge = t('filter.ageOrder');
    }
    return found;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof Filters) => String(form.get(name) ?? '').trim();
    const filters: Filters = {
      nickname: value('nickname'),
      name: value('name'),
      status: value('status'),
      gender: value('gender'),
      serviceMode: value('serviceMode'),
      approval: value('approval'),
      joinedFrom: value('joinedFrom'),
      joinedTo: value('joinedTo'),
      minAge: value('minAge'),
      maxAge: value('maxAge'),
      city: value('city'),
      reported: value('reported'),
      lastLoginFrom: value('lastLoginFrom'),
      lastLoginTo: value('lastLoginTo'),
      inactiveDays: value('inactiveDays'),
      dormant: value('dormant'),
      sort: value('sort'),
    };
    const found = validate(filters);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(filters);
  };

  const select = (
    name: keyof Filters,
    options: { value: string; label: string }[],
    placeholder = t('all'),
  ) => (
    <FormField label={t(`field.${name}`)} htmlFor={name}>
      <Select
        id={name}
        name={name}
        placeholder={placeholder}
        options={options}
        defaultValue={query[name]}
      />
    </FormField>
  );
  const date = (name: 'joinedFrom' | 'joinedTo' | 'lastLoginFrom' | 'lastLoginTo') => (
    <FormField label={t(`field.${name}`)} htmlFor={name} error={errors[name]}>
      <Input
        id={name}
        name={name}
        type="date"
        max="9999-12-31"
        invalid={!!errors[name]}
        defaultValue={query[name]}
      />
    </FormField>
  );
  const age = (name: 'minAge' | 'maxAge') => (
    <FormField label={t(`field.${name}`)} htmlFor={name} error={errors[name]}>
      <Input
        id={name}
        name={name}
        inputMode="numeric"
        autoComplete="off"
        maxLength={3}
        invalid={!!errors[name]}
        defaultValue={query[name]}
      />
    </FormField>
  );

  return (
    <FilterForm onSubmit={handleSubmit} onReset={onReset}>
      <FormField label={t('field.nickname')} htmlFor="nickname">
        <Input
          id="nickname"
          name="nickname"
          autoComplete="off"
          maxLength={NICKNAME_MAX}
          defaultValue={query.nickname}
        />
      </FormField>
      <FormField label={t('field.name')} htmlFor="name">
        <Input
          id="name"
          name="name"
          autoComplete="off"
          maxLength={NAME_MAX}
          defaultValue={query.name}
        />
      </FormField>
      {select(
        'status',
        MEMBER_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
      )}
      {!scope.type &&
        select(
          'approval',
          SIGNUP_APPROVALS.map((value) => ({ value, label: t(`approval.${value}`) })),
        )}
      {!scope.type &&
        select(
          'serviceMode',
          serviceModesFor(scope.canViewMatch).map((value) => ({
            value,
            label: t(`serviceMode.${value}`),
          })),
        )}
      {select(
        'gender',
        GENDERS.map((value) => ({ value, label: tc(`code.gender.${value}`) })),
      )}
      {age('minAge')}
      {age('maxAge')}
      {select(
        'city',
        KOREA_CITIES.map((value) => ({ value, label: value })),
      )}
      {select(
        'reported',
        REPORTED_VALUES.map((value) => ({ value, label: t(`reported.${value}`) })),
      )}
      {select(
        'inactiveDays',
        INACTIVE_DAYS.map((value) => ({ value, label: t('inactive.option', { value }) })),
      )}
      {select(
        'dormant',
        DORMANT_VALUES.map((value) => ({ value, label: t(`dormant.${value}`) })),
      )}
      {select(
        'sort',
        MEMBER_SORTS.map((value) => ({ value, label: t(`sort.${value}`) })),
        t('sort.JOINED'),
      )}
      {date('joinedFrom')}
      {date('joinedTo')}
      {date('lastLoginFrom')}
      {date('lastLoginTo')}
    </FilterForm>
  );
}
