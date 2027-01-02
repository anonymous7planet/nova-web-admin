/**
 * 가입 반려 폼 (팝업 안). 종류와 사유를 받는다.
 * 30일·영구 반려는 관리자 이상이 정하고, 매니저가 고르면 의견을 적어 관리자에게 올린다.
 *
 * @example <RejectForm nickname="별빛" onSubmit={reject} onCancel={close} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Select } from '@/shared/ui/Select';
import { Textarea } from '@/shared/ui/Textarea';
import type { ReviewStage } from '../model/approval';
import { REJECT_REASONS, rejectTypeOf } from '../model/rejectReasons';
import { REJECT_TYPES, type RejectRequest, type RejectType } from '../model/types';

const REASON_MAX = 200;
const OPINION_MAX = 500;

const schema = (canDecide: boolean, priorRejections: number) =>
  z
    .object({
      category: z.string().min(1, 'validation.required'),
      type: z.enum(REJECT_TYPES),
      reason: z.string().trim().min(1, 'validation.required').max(REASON_MAX, 'validation.tooLong'),
      opinion: z.string().trim().max(OPINION_MAX, 'validation.tooLong'),
    })
    .refine(
      (v) =>
        canDecide ||
        rejectTypeOf(v.category, priorRejections, v.type) === 'RETRY' ||
        v.opinion !== '',
      {
        path: ['opinion'],
        message: 'validation.required',
      },
    );

export interface RejectFormProps {
  nickname: string | null;
  stage?: ReviewStage;
  /** 이 단계에서 전에 반려된 횟수 */
  priorRejections?: number;
  /** `escalated` 는 반려하지 않고 관리자에게 올린 경우 */
  onSubmit: (request: Omit<RejectRequest, 'userUuid'>, escalated: boolean) => Promise<void>;
  onCancel: () => void;
}

export function RejectForm({
  nickname,
  stage = 'signup',
  priorRejections = 0,
  onSubmit,
  onCancel,
}: RejectFormProps) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const canDecide = usePermission('member:rejectFinal');
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema(canDecide, priorRejections)),
    defaultValues: { category: '', type: 'RETRY' as RejectType, reason: '', opinion: '' },
  });
  const category = useWatch({ control, name: 'category' });
  const chosen = useWatch({ control, name: 'type' });
  const type = rejectTypeOf(category, priorRejections, chosen);
  const escalating = !canDecide && category !== '' && type !== 'RETRY';
  const typeOptions = REJECT_TYPES.map((value) => ({ value, label: t(`reject.types.${value}`) }));

  const submit = handleSubmit(async ({ category: code, reason, opinion }) => {
    const chosenReason = REJECT_REASONS.find((r) => r.code === code);
    try {
      await onSubmit(
        { type, reason, category: chosenReason?.category, ...(escalating && { opinion }) },
        escalating,
      );
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
      <FormField
        label={t('reject.reason')}
        htmlFor="category"
        error={errors.category?.message}
        required
      >
        <Select
          id="category"
          placeholder={t('reject.choose')}
          invalid={!!errors.category}
          options={REJECT_REASONS.filter((r) => r.stages.includes(stage)).map(({ code }) => ({
            value: code,
            label: t(`reject.reasons.${code}`),
          }))}
          {...register('category')}
        />
      </FormField>
      <FormField label={t('reject.type')} htmlFor="type">
        {category === 'OTHER' && priorRejections < 2 ? (
          <Select id="type" options={typeOptions} {...register('type')} />
        ) : category === 'OTHER' ? (
          // 3번째부터는 바로 재신청을 고를 수 없다
          <Select id="type" options={typeOptions.slice(1)} {...register('type')} />
        ) : (
          <Select
            key="auto"
            id="type"
            disabled
            value={category ? type : ''}
            placeholder={t('reject.autoType')}
            options={typeOptions}
            onChange={() => {}}
          />
        )}
      </FormField>
      {category && (
        <p className="break-words">
          {t(`reject.${stage === 'signup' ? 'typeGuide' : `${stage}Guide`}.${type}`, { nickname })}
          {priorRejections >= 2 && ` ${t('reject.third')}`}
        </p>
      )}
      <FormField
        label={t('reject.description')}
        htmlFor="reason"
        error={errors.reason?.message}
        required
      >
        <Textarea
          id="reason"
          rows={4}
          maxLength={REASON_MAX}
          invalid={!!errors.reason}
          {...register('reason')}
        />
        <p className="text-sm text-muted-foreground">{t('reject.hint')}</p>
      </FormField>
      {escalating && (
        <FormField
          label={t('reject.opinion')}
          htmlFor="opinion"
          error={errors.opinion?.message}
          required
        >
          <Textarea
            id="opinion"
            rows={3}
            maxLength={OPINION_MAX}
            invalid={!!errors.opinion}
            {...register('opinion')}
          />
          <p className="text-sm text-muted-foreground">{t('reject.opinionHint')}</p>
        </FormField>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" variant="danger" loading={isSubmitting}>
          {t(
            escalating
              ? 'reject.escalate'
              : stage === 'signup'
                ? 'reject.action'
                : `reject.${stage}Action`,
          )}
        </Button>
      </div>
    </form>
  );
}
