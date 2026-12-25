/**
 * 회원·비회원 문의의 답변 폼 (매니저 이상). 답변 전인 문의에만 그린다.
 *
 * 한 번만 보낼 수 있고 고칠 수 없어서 보내기 전에 확인을 받는다.
 * 다른 관리자가 먼저 답변했으면(409) 알린 뒤, 다시 받은 상세가 그 답변을 보여 준다.
 *
 * @example
 * <AnswerForm
 *   key={inquiryId}
 *   guide={t('answer.guide')}
 *   onSend={(answer) => send.mutateAsync({ inquiryId, answer })}
 * />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { FormField } from '@/shared/ui/FormField';
import { Textarea } from '@/shared/ui/Textarea';

/** 답변 최대 길이 (서버와 같음) */
const ANSWER_MAX = 2000;
const answerSchema = z.object({
  answer: z.string().trim().min(1, 'validation.required').max(ANSWER_MAX, 'validation.tooLong'),
});

export interface AnswerFormProps {
  /** 답변이 문의한 사람에게 어떻게 전해지는지 */
  guide: string;
  /** 답변 보내기. 실패하면 서버 문구를 보여 주고 입력값을 남긴다 */
  onSend: (answer: string) => Promise<unknown>;
}

export function AnswerForm({ guide, onSend }: AnswerFormProps) {
  const { t } = useTranslation('inquiry');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({ resolver: zodResolver(answerSchema), defaultValues: { answer: '' } });
  useUnsavedChanges(isDirty);

  const submit = handleSubmit(async ({ answer }) => {
    const confirmed = await dialog.confirm({
      title: t('answer.confirmTitle'),
      message: t('answer.confirmMessage'),
      confirmText: t('answer.submit'),
    });
    if (!confirmed) return;
    try {
      await onSend(answer);
      toast.success(t('answer.done'));
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <Card as="section" title={t('answer.title')} description={guide}>
      <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
        <FormField
          label={t('field.answer')}
          htmlFor="answer"
          error={errors.answer?.message}
          required
        >
          <Textarea
            id="answer"
            rows={8}
            maxLength={ANSWER_MAX}
            invalid={!!errors.answer}
            {...register('answer')}
          />
        </FormField>
        <Button type="submit" className="self-end" loading={isSubmitting}>
          {t('answer.submit')}
        </Button>
      </form>
    </Card>
  );
}
