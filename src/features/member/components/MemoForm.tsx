/**
 * 회원 메모 쓰기 폼 (매니저 이상). 쓴 뒤에는 고칠 수 없다.
 * 저장하면 `onSaved` 에서 `key` 를 바꿔 빈 폼으로 다시 그린다.
 *
 * @example <MemoForm key={formKey} userUuid={userUuid} onSaved={() => setFormKey(formKey + 1)} />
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
import { FormField } from '@/shared/ui/FormField';
import { Textarea } from '@/shared/ui/Textarea';
import { useCreateMemo } from '../hooks/useMembers';

/** 메모 최대 길이 (서버와 같음) */
const CONTENT_MAX = 500;
const memoSchema = z.object({
  content: z.string().trim().min(1, 'validation.required').max(CONTENT_MAX, 'validation.tooLong'),
});

export interface MemoFormProps {
  userUuid: string;
  onSaved: () => void;
}

export function MemoForm({ userUuid, onSaved }: MemoFormProps) {
  const { t } = useTranslation('member');
  const create = useCreateMemo();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(memoSchema), defaultValues: { content: '' } });
  useUnsavedChanges(isDirty);

  const submit = handleSubmit(async ({ content }) => {
    try {
      await create.mutateAsync({ userUuid, content });
      toast.success(t('memo.created'));
      onSaved();
    } catch (error) {
      if (!applyServerViolations(error, setError)) handleApiError(error);
    }
  });

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-2">
      <FormField
        label={t('memo.content')}
        htmlFor="content"
        error={errors.content?.message}
        required
      >
        <Textarea
          id="content"
          rows={3}
          maxLength={CONTENT_MAX}
          invalid={!!errors.content}
          {...register('content')}
        />
      </FormField>
      <Button type="submit" className="self-end" loading={create.isPending}>
        {t('memo.create')}
      </Button>
    </form>
  );
}
