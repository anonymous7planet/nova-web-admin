/**
 * FAQ 등록·수정 폼
 *
 * `faq` 를 주면 수정이다. 수정은 공개 여부만 빼고 모든 값을 통째로 보낸다.
 *
 * @example <FaqForm onDone={(saved) => navigate(`/faqs/${saved.faqId}`)} onCancel={back} />
 * @example <FaqForm faq={faq} onDone={back} onCancel={back} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Textarea } from '@/shared/ui/Textarea';
import { LANGUAGES, SITES, type Language } from '@/shared/utils/siteContent';
import { useCreateFaq, useUpdateFaq } from '../hooks/useFaqs';
import {
  ANSWER_MAX,
  EMPTY_FORM,
  faqSchema,
  QUESTION_MAX,
  toFormValues,
  toSaveRequest,
  type FaqFormValues,
} from '../model/faqForm';
import { FAQ_CATEGORIES, type FaqResponse } from '../model/types';

export interface FaqFormProps {
  /** 수정할 FAQ. 없으면 등록 */
  faq?: FaqResponse;
  onDone: (saved: FaqResponse) => void;
  onCancel: () => void;
}

export function FaqForm({ faq, onDone, onCancel }: FaqFormProps) {
  const { t } = useTranslation('faq');
  const { t: tc } = useTranslation();
  const create = useCreateFaq();
  const update = useUpdateFaq();
  const defaultValues = faq ? toFormValues(faq) : EMPTY_FORM;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FaqFormValues>({ resolver: zodResolver(faqSchema), defaultValues });
  const allowLeave = useUnsavedChanges(isDirty);

  const sites: { value: string; label: string }[] = SITES.map((value) => ({
    value,
    label: tc(`site.${value}`),
  }));
  // 화면이 아직 모르는 사이트여도 수정할 때 바뀌지 않게 한다
  if (faq && !sites.some(({ value }) => value === faq.site)) {
    sites.push({ value: faq.site, label: faq.siteName });
  }

  const onSubmit = handleSubmit(async (values) => {
    const request = toSaveRequest(values);
    try {
      const saved = faq
        ? await update.mutateAsync({ faqId: faq.faqId, request })
        : await create.mutateAsync(request);
      toast.success(t(faq ? 'form.updated' : 'form.created'));
      allowLeave();
      onDone(saved);
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  /** 언어별 입력칸 이름 (예: "영어 질문"). 화면 낭독기가 칸을 구분할 수 있게 한다 */
  const labelOf = (code: Language['code'], field: string) => `${tc(`language.${code}`)} ${field}`;

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      <Card as="section" title={t('detail.settings')}>
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label={t('field.site')} htmlFor="site" error={errors.site?.message} required>
            <Select
              id="site"
              placeholder={tc('selectSite')}
              options={sites}
              invalid={!!errors.site}
              {...register('site')}
            />
          </FormField>
          <FormField
            label={t('field.category')}
            htmlFor="category"
            error={errors.category?.message}
            required
          >
            <Select
              id="category"
              placeholder={t('form.selectCategory')}
              options={FAQ_CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))}
              invalid={!!errors.category}
              {...register('category')}
            />
          </FormField>
          <FormField
            label={t('field.sortOrder')}
            htmlFor="sortOrder"
            error={errors.sortOrder?.message}
            required
          >
            <Input
              id="sortOrder"
              inputMode="numeric"
              autoComplete="off"
              aria-describedby="sortOrder-hint"
              invalid={!!errors.sortOrder}
              {...register('sortOrder')}
            />
            <p id="sortOrder-hint" className="text-sm text-muted-foreground">
              {t('form.sortHint')}
            </p>
          </FormField>
        </div>
      </Card>

      <Card as="section" title={t('field.question')} description={t('form.fallbackHint')}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {LANGUAGES.map(({ code, suffix, main }) => {
            const name = `question${suffix}` as const;
            return (
              <FormField
                key={name}
                label={labelOf(code, t('field.question'))}
                htmlFor={name}
                error={errors[name]?.message}
                required={main}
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
        </div>
      </Card>

      <Card as="section" title={t('field.answer')} description={t('form.answersHint')}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {LANGUAGES.map(({ code, suffix, main }) => {
            const name = `answer${suffix}` as const;
            return (
              <FormField
                key={name}
                label={labelOf(code, t('field.answer'))}
                htmlFor={name}
                error={errors[name]?.message}
                required={main}
              >
                <Textarea
                  id={name}
                  rows={8}
                  maxLength={ANSWER_MAX}
                  // 처음 글자 수를 세는 데 쓴다
                  defaultValue={defaultValues[name]}
                  invalid={!!errors[name]}
                  {...register(name)}
                />
              </FormField>
            );
          })}
        </div>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button
          type="submit"
          disabled={!!faq && !isDirty}
          loading={create.isPending || update.isPending}
        >
          {faq ? tc('button.save') : t('form.create')}
        </Button>
      </div>
    </form>
  );
}
