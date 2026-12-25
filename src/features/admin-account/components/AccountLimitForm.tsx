/**
 * 관리자 인원 제한 폼: 권한별 최대 인원 4개
 *
 * - 권한마다 지금 인원을 보여 주고, 자리가 없으면 "마감" 배지를 붙인다
 * - 최고관리자는 1~10명이 필수라서 "제한 없음"을 고를 수 없다
 * - 저장하면 바로 적용되므로, 바뀌는 값을 확인창으로 한 번 보여 준다
 *
 * @example <AccountLimitForm limit={data} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { isFull } from '@/shared/utils/limitValue';
import { useUpdateAccountLimit } from '../hooks/useAccountLimit';
import {
  countOf,
  LIMIT_FIELDS,
  limitSchema,
  ROLE_OF,
  toFormValues,
  toUpdateRequest,
  type LimitField,
  type LimitFormValues,
  type LimitResponse,
  type LimitUpdateRequest,
} from '../model/accountLimit';

export function AccountLimitForm({ limit }: { limit: LimitResponse }) {
  const { t } = useTranslation('adminAccount');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const update = useUpdateAccountLimit();
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<LimitFormValues>({
    resolver: zodResolver(limitSchema),
    values: toFormValues(limit),
    // 다시 받은 값이 들어와도 입력 중인 칸은 지우지 않는다
    resetOptions: { keepDirtyValues: true },
  });
  useUnsavedChanges(isDirty);
  const form = useWatch({ control });

  const labelOf = (field: LimitField) => t(`role.${ROLE_OF[field]}`);
  const display = (max: number | null) =>
    max === null ? t('limit.unlimited') : t('limit.people', { value: f.number(max) });

  /** 확인창 문구: 바뀌는 항목과, 저장하면 더 늘릴 수 없는 권한 */
  const describeChanges = (request: LimitUpdateRequest) => {
    const changed = LIMIT_FIELDS.filter((field) => request[field] !== limit[field]);
    const blocked = changed.filter((field) => isFull(request[field], countOf(limit, field)));
    return [
      ...changed.map((field) =>
        t('limit.confirm.change', {
          field: labelOf(field),
          before: display(limit[field]),
          after: display(request[field]),
        }),
      ),
      ...(blocked.length > 0
        ? [t('limit.confirm.blocked', { fields: blocked.map(labelOf).join(', ') })]
        : []),
    ];
  };

  const onSubmit = handleSubmit(async (values) => {
    const request = toUpdateRequest(values);
    const changes = describeChanges(request);
    // '010' → '10' 처럼 글자만 다르고 값이 같으면 보내지 않는다
    if (changes.length === 0) {
      reset(toFormValues(limit));
      return;
    }
    const confirmed = await dialog.confirm({
      title: t('limit.confirm.title'),
      message: changes.join('\n'),
      confirmText: tc('button.save'),
    });
    if (!confirmed) return;

    try {
      reset(toFormValues(await update.mutateAsync(request)));
      toast.success(t('limit.saved'));
    } catch (error) {
      if (!applyServerViolations(error, setError, { mapField: (field) => `${field}.value` })) {
        handleApiError(error);
      }
    }
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {LIMIT_FIELDS.map((field) => {
          const label = labelOf(field);
          const error = errors[field]?.value;
          const count = countOf(limit, field);
          return (
            <FormField key={field} label={label} htmlFor={field} error={error?.message}>
              <span className="flex min-h-6 items-center gap-2 text-sm text-muted-foreground">
                {t('limit.current', { value: f.number(count) })}
                {isFull(limit[field], count) && <Badge variant="danger">{t('limit.full')}</Badge>}
              </span>
              {/* 제한이 없으면 칸을 숨긴다. 남은 숫자가 적용 중인 값처럼 보이지 않게 */}
              {!form[field]?.unlimited && (
                <div className="flex items-center gap-2">
                  <Input
                    id={field}
                    inputMode="numeric"
                    autoComplete="off"
                    invalid={!!error}
                    className="text-right"
                    {...register(`${field}.value`)}
                  />
                  <span className="shrink-0 text-sm">{t('limit.unit')}</span>
                </div>
              )}
              {field === 'maxSystem' ? (
                <p className="text-sm text-muted-foreground">{t('limit.systemHint')}</p>
              ) : (
                <Checkbox
                  label={t('limit.unlimited')}
                  aria-label={t('limit.unlimitedOf', { field: label })}
                  {...register(`${field}.unlimited`)}
                />
              )}
            </FormField>
          );
        })}
      </div>
      <Button type="submit" disabled={!isDirty} loading={isSubmitting} className="sm:self-end">
        {tc('button.save')}
      </Button>
    </form>
  );
}
