/**
 * 메모만 적는 신고 처리 폼 (기각, 확정, 돌려보내기). 실패하면 서버 문구를 보여 주고 입력값을 남긴다.
 *
 * @example
 * <MemoForm
 *   message="신고를 기각하고 끝냅니다."
 *   label="기각 이유"
 *   submitText="기각"
 *   onSubmit={async (memo) => { await review.mutateAsync({ reportId, request }); close(); }}
 *   onCancel={close}
 * />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { Button } from '@/shared/ui/Button';
import { memoSchema } from '../model/reviewForm';
import { MemoField } from './MemoField';

const schema = z.object({ memo: memoSchema });

export interface MemoFormProps {
  /** 무슨 일이 일어나는지 */
  message: string;
  label: string;
  submitText: string;
  /** 메모 위에 더 받을 칸 */
  children?: ReactNode;
  /** 회원에게 불이익이 가는 처리면 빨간 버튼 */
  danger?: boolean;
  onSubmit: (memo: string) => Promise<void>;
  onCancel: () => void;
}

export function MemoForm({
  message,
  label,
  submitText,
  children,
  danger,
  onSubmit,
  onCancel,
}: MemoFormProps) {
  const { t: tc } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { memo: '' } });

  const submit = handleSubmit(async ({ memo }) => {
    try {
      await onSubmit(memo);
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
      <p>{message}</p>
      {children}
      <MemoField label={label} error={errors.memo?.message} {...register('memo')} />
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" variant={danger ? 'danger' : 'primary'} loading={isSubmitting}>
          {submitText}
        </Button>
      </div>
    </form>
  );
}
