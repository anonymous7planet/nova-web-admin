/**
 * 설문 문항 등록·수정 폼
 *
 * `question` 을 주면 수정이다. 수정은 순서, 공개 여부, 매칭 설정만 빼고 모든 값을 통째로 보낸다.
 *
 * @example <QuestionForm onDone={(saved) => navigate(`/survey-questions/${saved.questionId}`)} onCancel={back} />
 * @example <QuestionForm question={question} onDone={back} onCancel={back} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { LANGUAGES } from '@/shared/utils/siteContent';
import { useCreateSurveyQuestion, useUpdateSurveyQuestion } from '../hooks/useSurveyQuestions';
import {
  CHOICE_MAX,
  CHOICES_MAX,
  CHOICES_MIN,
  CONTENT_MAX,
  EMPTY_CHOICE,
  EMPTY_FORM,
  QUESTION_MAX,
  surveyQuestionSchema,
  toFormValues,
  toSaveRequest,
  type SurveyQuestionFormValues,
} from '../model/surveyQuestionForm';
import { SURVEY_CATEGORIES, SURVEY_TYPES, type SurveyQuestion } from '../model/types';

export interface QuestionFormProps {
  /** 수정할 문항. 없으면 등록 */
  question?: SurveyQuestion;
  onDone: (saved: SurveyQuestion) => void;
  onCancel: () => void;
}

export function QuestionForm({ question, onDone, onCancel }: QuestionFormProps) {
  const { t } = useTranslation('surveyQuestion');
  const { t: tc } = useTranslation();
  const create = useCreateSurveyQuestion();
  const update = useUpdateSurveyQuestion();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<SurveyQuestionFormValues>({
    resolver: zodResolver(surveyQuestionSchema),
    defaultValues: question ? toFormValues(question) : EMPTY_FORM,
  });
  const { fields: choices, append, remove } = useFieldArray({ control, name: 'choices' });
  const allowLeave = useUnsavedChanges(isDirty);
  const isText = useWatch({ control, name: 'type' }) === 'TEXT';

  const onSubmit = handleSubmit(async (values) => {
    const request = toSaveRequest(values);
    try {
      const saved = question
        ? await update.mutateAsync({ questionId: question.questionId, request })
        : await create.mutateAsync(request);
      toast.success(t(question ? 'form.updated' : 'form.created'));
      allowLeave();
      onDone(saved);
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      <Card as="section" title={t('field.question')} description={t('form.languageHint')}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FormField
            label={t('field.category')}
            htmlFor="category"
            error={errors.category?.message}
            required
          >
            <Select
              id="category"
              placeholder={t('form.selectCategory')}
              options={SURVEY_CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))}
              invalid={!!errors.category}
              {...register('category')}
            />
          </FormField>
          <FormField label={t('field.type')} htmlFor="type" required>
            <Select
              id="type"
              options={SURVEY_TYPES.map((value) => ({ value, label: t(`type.${value}`) }))}
              {...register('type')}
            />
          </FormField>
          {LANGUAGES.map(({ code, suffix }) => {
            const name = `question${suffix}` as const;
            return (
              <FormField
                key={name}
                label={`${tc(`language.${code}`)} ${t('field.question')}`}
                htmlFor={name}
                error={errors[name]?.message}
                required
              >
                <Input
                  id={name}
                  autoComplete="off"
                  maxLength={QUESTION_MAX}
                  invalid={!!errors[name]}
                  {...register(name)}
                />
              </FormField>
            );
          })}
          {LANGUAGES.map(({ code, suffix }) => {
            const name = `content${suffix}` as const;
            return (
              <FormField
                key={name}
                label={`${tc(`language.${code}`)} ${t('field.content')}`}
                htmlFor={name}
                error={errors[name]?.message}
              >
                <Input
                  id={name}
                  autoComplete="off"
                  maxLength={CONTENT_MAX}
                  invalid={!!errors[name]}
                  {...register(name)}
                />
              </FormField>
            );
          })}
        </div>
      </Card>

      {isText ? (
        <Card>
          <p className="text-sm text-muted-foreground">{t('form.textAnswerHint')}</p>
        </Card>
      ) : (
        <Card as="section" title={t('form.choices')} description={t('form.choicesHint')}>
          <div className="flex flex-col gap-4">
            {choices.map(({ id }, index) => {
              const title = t('field.choice', { no: index + 1 });
              return (
                <fieldset key={id} className="min-w-0 rounded-md border border-border p-4">
                  <legend className="sr-only">{title}</legend>
                  <div className="mb-3 flex min-h-10 items-center justify-between gap-2">
                    <span aria-hidden className="font-medium">
                      {title}
                    </span>
                    {choices.length > CHOICES_MIN && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="max-md:h-10"
                        aria-label={t('form.removeChoice', { no: index + 1 })}
                        onClick={() => remove(index)}
                      >
                        {tc('button.delete')}
                      </Button>
                    )}
                  </div>
                  <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {LANGUAGES.map(({ code, suffix }) => {
                      const field = `text${suffix}` as const;
                      const name = `choices.${index}.${field}` as const;
                      const error = errors.choices?.[index]?.[field];
                      return (
                        <FormField
                          key={field}
                          label={`${tc(`language.${code}`)} ${title}`}
                          htmlFor={name}
                          error={error?.message}
                          required
                        >
                          <Input
                            id={name}
                            autoComplete="off"
                            maxLength={CHOICE_MAX}
                            invalid={!!error}
                            {...register(name)}
                          />
                        </FormField>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
            {choices.length < CHOICES_MAX && (
              <Button variant="outline" className="self-start" onClick={() => append(EMPTY_CHOICE)}>
                {t('form.addChoice')}
              </Button>
            )}
          </div>
        </Card>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button
          type="submit"
          disabled={!!question && !isDirty}
          loading={create.isPending || update.isPending}
        >
          {question ? tc('button.save') : t('form.create')}
        </Button>
      </div>
    </form>
  );
}
