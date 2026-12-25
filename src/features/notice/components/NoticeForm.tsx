/**
 * 공지사항 등록·수정 폼
 *
 * `notice` 를 주면 수정이다. 수정은 공개 여부만 빼고 모든 값을 통째로 보낸다.
 *
 * @example <NoticeForm onDone={(saved) => navigate(`/notices/${saved.noticeId}`)} onCancel={back} />
 * @example <NoticeForm notice={notice} onDone={back} onCancel={back} />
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
import { Checkbox } from '@/shared/ui/Checkbox';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { Textarea } from '@/shared/ui/Textarea';
import { LANGUAGES, SITES, type Language } from '@/shared/utils/siteContent';
import { useCreateNotice, useUpdateNotice } from '../hooks/useNotices';
import {
  CONTENT_MAX,
  EMPTY_FORM,
  noticeSchema,
  TITLE_MAX,
  toFormValues,
  toSaveRequest,
  type NoticeFormValues,
} from '../model/noticeForm';
import type { NoticeResponse } from '../model/types';

export interface NoticeFormProps {
  /** 수정할 공지사항. 없으면 등록 */
  notice?: NoticeResponse;
  onDone: (saved: NoticeResponse) => void;
  onCancel: () => void;
}

export function NoticeForm({ notice, onDone, onCancel }: NoticeFormProps) {
  const { t } = useTranslation('notice');
  const { t: tc } = useTranslation();
  const create = useCreateNotice();
  const update = useUpdateNotice();
  const defaultValues = notice ? toFormValues(notice) : EMPTY_FORM;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<NoticeFormValues>({ resolver: zodResolver(noticeSchema), defaultValues });
  const allowLeave = useUnsavedChanges(isDirty);

  const sites: { value: string; label: string }[] = SITES.map((value) => ({
    value,
    label: tc(`site.${value}`),
  }));
  // 화면이 아직 모르는 사이트여도 수정할 때 바뀌지 않게 한다
  if (notice && !sites.some(({ value }) => value === notice.site)) {
    sites.push({ value: notice.site, label: notice.siteName });
  }

  const onSubmit = handleSubmit(async (values) => {
    const request = toSaveRequest(values);
    try {
      const saved = notice
        ? await update.mutateAsync({ noticeId: notice.noticeId, request })
        : await create.mutateAsync(request);
      toast.success(t(notice ? 'form.updated' : 'form.created'));
      allowLeave();
      onDone(saved);
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  /** 언어별 입력칸 이름 (예: "영어 제목"). 화면 낭독기가 칸을 구분할 수 있게 한다 */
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
            label={t('field.publishAt')}
            htmlFor="publishAt"
            error={errors.publishAt?.message}
            required
          >
            <Input
              id="publishAt"
              type="datetime-local"
              max="9999-12-31T23:59"
              aria-describedby="publishAt-hint"
              invalid={!!errors.publishAt}
              {...register('publishAt')}
            />
            <p id="publishAt-hint" className="text-sm text-muted-foreground">
              {t('form.publishHint')}
            </p>
          </FormField>
          <Checkbox
            label={t('form.pinnedLabel')}
            className="sm:mt-7"
            invalid={!!errors.pinned}
            {...register('pinned')}
          />
        </div>
      </Card>

      <Card as="section" title={t('field.titleText')} description={t('form.fallbackHint')}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {LANGUAGES.map(({ code, suffix, main }) => {
            const name = `title${suffix}` as const;
            return (
              <FormField
                key={name}
                label={labelOf(code, t('field.titleText'))}
                htmlFor={name}
                error={errors[name]?.message}
                required={main}
              >
                <Input
                  id={name}
                  autoComplete="off"
                  maxLength={TITLE_MAX}
                  invalid={!!errors[name]}
                  {...register(name)}
                />
              </FormField>
            );
          })}
        </div>
      </Card>

      <Card as="section" title={t('field.content')} description={t('form.contentsHint')}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {LANGUAGES.map(({ code, suffix, main }) => {
            const name = `content${suffix}` as const;
            return (
              <FormField
                key={name}
                label={labelOf(code, t('field.content'))}
                htmlFor={name}
                error={errors[name]?.message}
                required={main}
              >
                <Textarea
                  id={name}
                  rows={8}
                  maxLength={CONTENT_MAX}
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
          disabled={!!notice && !isDirty}
          loading={create.isPending || update.isPending}
        >
          {notice ? tc('button.save') : t('form.create')}
        </Button>
      </div>
    </form>
  );
}
