/**
 * 설문 문항 목록 조건 폼. "검색"을 눌러야 반영된다.
 *
 * @example <QuestionFilterForm filters={filters} onSubmit={list.set} onReset={list.reset} />
 */
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Select } from '@/shared/ui/Select';
import { VISIBLE_VALUES, type SurveyQuestionFilters } from '../model/surveyQuestionQuery';
import { SURVEY_CATEGORIES } from '../model/types';

export interface QuestionFilterFormProps {
  /** 지금 적용된 조건 */
  filters: SurveyQuestionFilters;
  onSubmit: (filters: SurveyQuestionFilters) => void;
  onReset: () => void;
}

export function QuestionFilterForm({ filters, onSubmit, onReset }: QuestionFilterFormProps) {
  const { t } = useTranslation('surveyQuestion');
  const fields = [
    {
      name: 'category',
      options: SURVEY_CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) })),
    },
    {
      name: 'visible',
      options: VISIBLE_VALUES.map((value) => ({ value, label: t(`visible.${value}`) })),
    },
  ] as const;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: keyof SurveyQuestionFilters) => String(form.get(name) ?? '');
    onSubmit({ category: value('category'), visible: value('visible') });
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
