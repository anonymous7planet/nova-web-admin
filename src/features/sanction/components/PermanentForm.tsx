/**
 * 영구 정지 결정 폼 (최고관리자). 잘못 누르지 않게 처음에는 아무것도 고르지 않은 상태다.
 *
 * @example <PermanentForm sanction={sanction} onClose={close} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { useNickname } from '@/shared/hooks/useNickname';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import type { SanctionResponse } from '@/shared/api/moderation';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import { Textarea } from '@/shared/ui/Textarea';
import { useDecidePermanent } from '../hooks/useSanctions';

/** 이유 최대 길이 (서버와 같음) */
const REASON_MAX = 200;
const schema = z.object({
  permanent: z
    .string()
    .nullish()
    .refine((value) => value === 'yes' || value === 'no', 'validation.select'),
  reason: z.string().trim().min(1, 'validation.required').max(REASON_MAX, 'validation.tooLong'),
});

export interface PermanentFormProps {
  sanction: SanctionResponse;
  onClose: () => void;
}

export function PermanentForm({ sanction, onClose }: PermanentFormProps) {
  const { t } = useTranslation('sanction');
  const nicknameOf = useNickname();
  const { t: tc } = useTranslation();
  const decide = useDecidePermanent();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { permanent: '', reason: '' } });

  const submit = handleSubmit(async (values) => {
    const permanent = values.permanent === 'yes';
    try {
      await decide.mutateAsync({
        sanctionId: sanction.sanctionId,
        permanent,
        reason: values.reason,
      });
      toast.success(t(permanent ? 'permanent.done' : 'permanent.kept'));
      onClose();
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
      <p className="break-words">
        {t('permanent.message', {
          nickname: nicknameOf(sanction.nickname),
          total: sanction.totalPoints,
        })}
      </p>
      <FormField
        label={t('permanent.decision')}
        htmlFor="permanent"
        error={errors.permanent?.message}
        required
      >
        <RadioGroup
          id="permanent"
          label={t('permanent.decision')}
          options={[
            { value: 'yes', label: t('permanent.yes') },
            { value: 'no', label: t('permanent.no') },
          ]}
          invalid={!!errors.permanent}
          {...register('permanent')}
        />
      </FormField>
      <FormField
        label={t('permanent.reason')}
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
        <p className="text-sm text-muted-foreground">{tc('reasonHint')}</p>
      </FormField>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" variant="danger" loading={decide.isPending}>
          {t('permanent.submit')}
        </Button>
      </div>
    </form>
  );
}
