/**
 * 사유를 꼭 적어야 하는 작업의 폼 (팝업 안에서 쓴다. 회원 정지, 가입 반려, 강제 로그아웃, 제재 취소, 수동 매칭)
 *
 * `onSubmit` 이 실패하면 서버 문구를 보여 주고 입력값을 남긴다. 성공 처리는 `onSubmit` 이 한다.
 *
 * @example
 * <ReasonForm
 *   description="모든 기기에서 로그아웃됩니다."
 *   label="정지 사유"
 *   submitText="회원 정지"
 *   onSubmit={async (reason) => { await suspend.mutateAsync({ userUuid, reason }); close(); }}
 *   onCancel={close}
 * />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from './Button';
import { FormField } from './FormField';
import { Textarea } from './Textarea';

/** 사유 최대 길이의 기본값 (서버와 같음) */
const REASON_MAX = 200;
const reasonSchema = (maxLength: number) =>
  z.object({
    reason: z.string().trim().min(1, 'validation.required').max(maxLength, 'validation.tooLong'),
  });

export interface ReasonFormProps {
  /** 무슨 일이 일어나는지 */
  description: string;
  /** 사유 입력칸 이름 */
  label: string;
  /** 입력칸 아래 안내. 없으면 "회원에게는 보이지 않는다"는 안내 */
  hint?: string;
  /** 사유 최대 길이 (기본 200) */
  maxLength?: number;
  submitText: string;
  /** 보내기 버튼 모양. 되돌리기 어려운 제한이면 danger(기본) */
  submitVariant?: 'danger' | 'primary';
  onSubmit: (reason: string) => Promise<void>;
  onCancel: () => void;
}

export function ReasonForm({
  description,
  label,
  hint,
  maxLength = REASON_MAX,
  submitText,
  submitVariant = 'danger',
  onSubmit,
  onCancel,
}: ReasonFormProps) {
  const { t: tc } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(reasonSchema(maxLength)), defaultValues: { reason: '' } });

  const submit = handleSubmit(async ({ reason }) => {
    try {
      await onSubmit(reason);
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
      <p className="break-words">{description}</p>
      <FormField label={label} htmlFor="reason" error={errors.reason?.message} required>
        <Textarea
          id="reason"
          rows={4}
          maxLength={maxLength}
          invalid={!!errors.reason}
          {...register('reason')}
        />
        <p className="text-sm text-muted-foreground">{hint ?? tc('reasonHint')}</p>
      </FormField>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" variant={submitVariant} loading={isSubmitting}>
          {submitText}
        </Button>
      </div>
    </form>
  );
}
