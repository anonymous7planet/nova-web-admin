/**
 * 매니저가 올린 반려를 결정하는 폼 (관리자 이상)
 *
 * @example <DecisionForm onSubmit={decide} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Select } from '@/shared/ui/Select';
import { Textarea } from '@/shared/ui/Textarea';
import { DECISIONS, type Decision, type DecisionRequest } from '../model/approval';
import { REJECT_TYPES, type RejectType } from '../model/types';

const NOTE_MAX = 500;

const schema = z
  .object({
    decision: z.enum(DECISIONS),
    type: z.enum(REJECT_TYPES),
    note: z.string().trim().max(NOTE_MAX, 'validation.tooLong'),
  })
  .refine((v) => v.decision === 'UPHOLD' || v.note !== '', {
    path: ['note'],
    message: 'validation.required',
  });

export function DecisionForm({
  onSubmit,
}: {
  onSubmit: (request: Omit<DecisionRequest, 'userUuid'>) => Promise<void>;
}) {
  const { t } = useTranslation('member');
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { decision: 'UPHOLD' as Decision, type: 'RETRY' as RejectType, note: '' },
  });
  const decision = useWatch({ control, name: 'decision' });

  const submit = handleSubmit(async ({ decision, type, note }) => {
    try {
      await onSubmit({ decision, ...(decision === 'CHANGE' && { type }), ...(note && { note }) });
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
      <FormField label={t('review.decision')} htmlFor="decision">
        <Select
          id="decision"
          options={DECISIONS.map((value) => ({ value, label: t(`review.decisions.${value}`) }))}
          {...register('decision')}
        />
      </FormField>
      {decision === 'CHANGE' && (
        <FormField label={t('reject.type')} htmlFor="type">
          <Select
            id="type"
            options={REJECT_TYPES.map((value) => ({ value, label: t(`reject.types.${value}`) }))}
            {...register('type')}
          />
        </FormField>
      )}
      <FormField
        label={t('review.note')}
        htmlFor="note"
        error={errors.note?.message}
        required={decision !== 'UPHOLD'}
      >
        <Textarea
          id="note"
          rows={3}
          maxLength={NOTE_MAX}
          invalid={!!errors.note}
          {...register('note')}
        />
      </FormField>
      <Button type="submit" loading={isSubmitting} className="self-end">
        {t('review.decide')}
      </Button>
    </form>
  );
}
