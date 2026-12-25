/**
 * 소개 점수 비율 폼. 네 칸을 더해 100일 때만 저장할 수 있고, 저장 전에 바뀌는 값을 확인받는다.
 *
 * @example <MatchingWeightForm weight={data} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/Button';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { MATCHING_WEIGHT_FIELDS, type MatchingWeight } from '@/shared/utils/matchingWeight';
import { useUpdateMatchingWeight } from '../hooks/useMatchingWeight';
import {
  toFormValues,
  toRequest,
  totalOf,
  WEIGHT_TOTAL,
  weightSchema,
  type WeightFormValues,
} from '../model/weightForm';

export function MatchingWeightForm({ weight }: { weight: MatchingWeight }) {
  const { t } = useTranslation('matchingWeight');
  const { t: tc } = useTranslation();
  const update = useUpdateMatchingWeight();
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<WeightFormValues>({
    resolver: zodResolver(weightSchema),
    // 잘못 입력하면 저장 버튼이 꺼지므로, 이유를 입력하는 동안 보여 준다
    mode: 'onChange',
    values: toFormValues(weight),
    // 다시 받은 값이 들어와도 입력 중인 칸은 지우지 않는다
    resetOptions: { keepDirtyValues: true },
  });
  useUnsavedChanges(isDirty);
  const total = totalOf(useWatch({ control }));

  const totalHint = () => {
    if (total === null) return t('total.invalid');
    if (total < WEIGHT_TOTAL) return t('total.less', { value: WEIGHT_TOTAL - total });
    if (total > WEIGHT_TOTAL) return t('total.more', { value: total - WEIGHT_TOTAL });
    return null;
  };

  const onSubmit = handleSubmit(async (values) => {
    const request = toRequest(values);
    const changed = MATCHING_WEIGHT_FIELDS.filter((field) => request[field] !== weight[field]);
    // '040' → '40' 처럼 글자만 다르고 값이 같으면 보내지 않는다
    if (changed.length === 0) {
      reset(toFormValues(weight));
      return;
    }
    const confirmed = await dialog.confirm({
      title: t('confirm.title'),
      message: [
        ...changed.map((field) =>
          t('confirm.change', {
            field: tc(`code.matchingWeight.${field}`),
            before: weight[field],
            after: request[field],
          }),
        ),
        t('confirm.apply'),
      ].join('\n'),
      confirmText: tc('button.save'),
    });
    if (!confirmed) return;

    try {
      reset(toFormValues(await update.mutateAsync(request)));
      toast.success(t('saved'));
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  const hint = totalHint();
  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-6">
      <div className="grid grid-cols-2 items-start gap-6 xl:grid-cols-4">
        {MATCHING_WEIGHT_FIELDS.map((field) => (
          <FormField
            key={field}
            label={tc(`code.matchingWeight.${field}`)}
            htmlFor={field}
            error={errors[field]?.message}
          >
            <div className="flex items-center gap-2">
              <Input
                id={field}
                inputMode="numeric"
                autoComplete="off"
                invalid={!!errors[field]}
                className="text-right"
                {...register(field)}
              />
              <span className="shrink-0 text-sm">%</span>
            </div>
          </FormField>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm">
          <span className="text-lg font-semibold">
            {t('total.label', { value: total === null ? '-' : `${total}%` })}
          </span>
          {hint && <span className="ml-3 text-danger">{hint}</span>}
        </p>
        <Button
          type="submit"
          disabled={!isDirty || total !== WEIGHT_TOTAL}
          loading={isSubmitting}
          className="max-sm:w-full"
        >
          {tc('button.save')}
        </Button>
      </div>
    </form>
  );
}
