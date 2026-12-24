/**
 * 가입 인원 제한 폼: 성별 정원 3개 + 하루 가입자 수
 *
 * - 항목마다 지금 인원을 보여 주고, 제한에 닿았으면 "마감" 배지를 붙인다
 * - 저장하면 바로 적용되므로, 바뀌는 값을 확인창으로 한 번 보여 준다
 *
 * @example <SignupLimitForm limit={data} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { formatNumber } from '@/shared/utils/number';
import { useUpdateSignupLimit } from '../hooks/useSignupLimit';
import {
  countOf,
  isFull,
  limitSchema,
  toFormValues,
  toUpdateRequest,
  type LimitFormValues,
} from '../model/limitForm';
import { LIMIT_FIELDS, type LimitResponse, type UpdateRequest } from '../model/types';

export function SignupLimitForm({ limit }: { limit: LimitResponse }) {
  const { t } = useTranslation('signupLimit');
  const { t: tc } = useTranslation();
  const update = useUpdateSignupLimit();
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
  const form = useWatch({ control });

  const display = (max: number | null) =>
    max === null ? t('unlimited') : `${formatNumber(max)}${t('unit')}`;

  /** 확인창 문구: 바뀌는 항목과, 저장하면 가입이 막히는 항목 */
  const describeChanges = (request: UpdateRequest) => {
    const changed = LIMIT_FIELDS.filter((field) => request[field] !== limit[field]);
    const blocked = changed.filter((field) => isFull(request[field], countOf(limit, field)));
    return [
      ...changed.map((field) =>
        t('confirm.change', {
          field: t(`field.${field}`),
          before: display(limit[field]),
          after: display(request[field]),
        }),
      ),
      ...(blocked.length > 0
        ? [t('confirm.blocked', { fields: blocked.map((field) => t(`field.${field}`)).join(', ') })]
        : []),
    ];
  };

  const onSubmit = handleSubmit(async (values) => {
    const request = toUpdateRequest(values);
    const changes = describeChanges(request);
    // '050' → '50' 처럼 글자만 다르고 값이 같으면 보내지 않는다
    if (changes.length === 0) {
      reset(toFormValues(limit));
      return;
    }
    const confirmed = await dialog.confirm({
      title: t('confirm.title'),
      message: changes.join('\n'),
      confirmText: tc('button.save'),
    });
    if (!confirmed) return;

    try {
      reset(toFormValues(await update.mutateAsync(request)));
      toast.success(t('saved'));
    } catch (error) {
      if (!applyServerViolations(error, setError, { mapField: (field) => `${field}.value` })) {
        handleApiError(error);
      }
    }
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        {LIMIT_FIELDS.map((field) => {
          const label = t(`field.${field}`);
          const error = errors[field]?.value;
          const count = countOf(limit, field);
          return (
            <FormField key={field} label={label} htmlFor={field} error={error?.message}>
              <p className="flex min-h-6 items-center gap-2 text-sm text-muted-foreground">
                {t(field === 'maxDaily' ? 'today' : 'current', { value: formatNumber(count) })}
                {isFull(limit[field], count) && <Badge variant="danger">{t('full')}</Badge>}
              </p>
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
                  <span className="shrink-0 text-sm">{t('unit')}</span>
                </div>
              )}
              <Checkbox
                label={t('unlimited')}
                aria-label={t('unlimitedOf', { field: label })}
                {...register(`${field}.unlimited`)}
              />
            </FormField>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">{t('zeroHint')}</p>
      <Button type="submit" disabled={!isDirty} loading={isSubmitting} className="sm:self-end">
        {tc('button.save')}
      </Button>
    </form>
  );
}
