/**
 * 팝업·배너 등록·수정 폼
 *
 * `display` 를 주면 수정이다. 수정은 켜짐 여부만 빼고 모든 값을 통째로 보낸다.
 *
 * @example <DisplayForm onDone={(saved) => navigate(`/displays/${saved.displayId}`)} onCancel={back} />
 * @example <DisplayForm display={display} onDone={back} onCancel={back} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ErrorCode } from '@/shared/api/errorCodes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { Textarea } from '@/shared/ui/Textarea';
import { LANGUAGES, SITES, type Language } from '@/shared/utils/siteContent';
import { useCreateDisplay, useUpdateDisplay } from '../hooks/useDisplays';
import {
  BUTTON_MAX,
  CONTENT_MAX,
  displaySchema,
  EMPTY_FORM,
  LINK_MAX,
  TITLE_MAX,
  toFormValues,
  toSaveRequest,
  type DisplayFormValues,
} from '../model/displayForm';
import { DISPLAY_AUDIENCES, DISPLAY_SHAPES, type DisplayResponse } from '../model/types';

export interface DisplayFormProps {
  /** 수정할 팝업·배너. 없으면 등록 */
  display?: DisplayResponse;
  onDone: (saved: DisplayResponse) => void;
  onCancel: () => void;
}

/** 여러 칸을 함께 봐야 아는 서버 오류 → 문구를 붙일 칸 */
const ERROR_FIELD: Record<string, keyof DisplayFormValues> = {
  [ErrorCode.INVALID_DISPLAY_PERIOD]: 'endAt',
  [ErrorCode.DISPLAY_CONTENT_REQUIRED]: 'content',
  [ErrorCode.DISPLAY_BUTTON_INCOMPLETE]: 'linkUrl',
};

export function DisplayForm({ display, onDone, onCancel }: DisplayFormProps) {
  const { t } = useTranslation('display');
  const { t: tc } = useTranslation();
  const create = useCreateDisplay();
  const update = useUpdateDisplay();
  const defaultValues = display ? toFormValues(display) : EMPTY_FORM;
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<DisplayFormValues>({ resolver: zodResolver(displaySchema), defaultValues });
  const allowLeave = useUnsavedChanges(isDirty);
  const isPopup = useWatch({ control, name: 'shape' }) !== 'TOP_BANNER';

  const sites: { value: string; label: string }[] = SITES.map((value) => ({
    value,
    label: tc(`site.${value}`),
  }));
  // 화면이 아직 모르는 사이트여도 수정할 때 바뀌지 않게 한다
  if (display && !sites.some(({ value }) => value === display.site)) {
    sites.push({ value: display.site, label: display.siteName });
  }

  const onSubmit = handleSubmit(async (values) => {
    const request = toSaveRequest(values);
    try {
      const saved = display
        ? await update.mutateAsync({ displayId: display.displayId, request })
        : await create.mutateAsync(request);
      toast.success(t(display ? 'form.updated' : 'form.created'));
      allowLeave();
      onDone(saved);
    } catch (error) {
      const field = isNovaApiError(error) ? ERROR_FIELD[error.code] : undefined;
      if (field && isNovaApiError(error)) {
        setError(field, { type: 'server', message: error.message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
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
            label={t('field.shape')}
            htmlFor="shape"
            error={errors.shape?.message}
            required
          >
            <Select
              id="shape"
              options={DISPLAY_SHAPES.map((value) => ({ value, label: t(`shape.${value}`) }))}
              invalid={!!errors.shape}
              {...register('shape')}
            />
          </FormField>
          <FormField
            label={t('field.audience')}
            htmlFor="audience"
            error={errors.audience?.message}
            required
          >
            <Select
              id="audience"
              options={DISPLAY_AUDIENCES.map((value) => ({
                value,
                label: t(`audience.${value}`),
              }))}
              invalid={!!errors.audience}
              {...register('audience')}
            />
          </FormField>
          <FormField
            label={t('field.startAt')}
            htmlFor="startAt"
            error={errors.startAt?.message}
            required
          >
            <Input
              id="startAt"
              type="datetime-local"
              max="9999-12-31T23:59"
              invalid={!!errors.startAt}
              {...register('startAt')}
            />
          </FormField>
          <FormField
            label={t('field.endAt')}
            htmlFor="endAt"
            error={errors.endAt?.message}
            required
          >
            <Input
              id="endAt"
              type="datetime-local"
              max="9999-12-31T23:59"
              aria-describedby="endAt-hint"
              invalid={!!errors.endAt}
              {...register('endAt')}
            />
            <p id="endAt-hint" className="text-sm text-muted-foreground">
              {t('form.endHint')}
            </p>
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

      <Card as="section" title={t('form.titles')} description={t('form.fallbackHint')}>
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

      <Card as="section" title={t('form.contents')} description={t('form.contentsHint')}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {LANGUAGES.map(({ code, suffix, main }) => {
            const name = `content${suffix}` as const;
            return (
              <FormField
                key={name}
                label={labelOf(code, t('field.content'))}
                htmlFor={name}
                error={errors[name]?.message}
                required={main && isPopup}
              >
                <Textarea
                  id={name}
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

      <Card as="section" title={t('form.button')} description={t('form.buttonHint')}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {LANGUAGES.map(({ code, suffix }) => {
            const name = `buttonText${suffix}` as const;
            return (
              <FormField
                key={name}
                label={labelOf(code, t('field.buttonText'))}
                htmlFor={name}
                error={errors[name]?.message}
              >
                <Input
                  id={name}
                  autoComplete="off"
                  maxLength={BUTTON_MAX}
                  invalid={!!errors[name]}
                  {...register(name)}
                />
              </FormField>
            );
          })}
          <FormField
            label={t('field.linkUrl')}
            htmlFor="linkUrl"
            error={errors.linkUrl?.message}
            className="sm:col-span-2"
          >
            <Input
              id="linkUrl"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              maxLength={LINK_MAX}
              aria-describedby="linkUrl-hint"
              invalid={!!errors.linkUrl}
              {...register('linkUrl')}
            />
            <p id="linkUrl-hint" className="text-sm text-muted-foreground">
              {t('form.linkHint')}
            </p>
          </FormField>
        </div>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button
          type="submit"
          disabled={!!display && !isDirty}
          loading={create.isPending || update.isPending}
        >
          {display ? tc('button.save') : t('form.create')}
        </Button>
      </div>
    </form>
  );
}
