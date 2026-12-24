/**
 * 회원 정지 폼 (팝업 안에서 쓴다). 사유를 꼭 적어야 한다.
 *
 * @example <SuspendMemberForm member={summary} onDone={close} onCancel={close} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Textarea } from '@/shared/ui/Textarea';
import { useSuspendMember } from '../hooks/useMembers';
import type { MemberSummary } from '../model/types';

/** 정지 사유 최대 길이 (서버와 같음) */
const REASON_MAX = 200;
const suspendSchema = z.object({
  reason: z.string().trim().min(1, 'validation.required').max(REASON_MAX, 'validation.tooLong'),
});

export interface SuspendMemberFormProps {
  member: MemberSummary;
  onDone: () => void;
  onCancel: () => void;
}

export function SuspendMemberForm({ member, onDone, onCancel }: SuspendMemberFormProps) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const suspend = useSuspendMember();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(suspendSchema), defaultValues: { reason: '' } });

  const onSubmit = handleSubmit(async ({ reason }) => {
    try {
      await suspend.mutateAsync({ userUuid: member.userUuid, reason });
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
      return;
    }
    toast.success(t('suspend.done'));
    onDone();
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      <p>{t('suspend.description', { nickname: member.nickname })}</p>
      <FormField
        label={t('suspend.reason')}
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
        <p className="text-sm text-muted-foreground">{t('suspend.reasonHint')}</p>
      </FormField>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" variant="danger" loading={suspend.isPending}>
          {t('suspend.action')}
        </Button>
      </div>
    </form>
  );
}
