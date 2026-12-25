/**
 * 내 비밀번호 변경 폼 (설정 화면). 바꾸면 다른 기기는 모두 로그아웃되고, 이 기기는 새 토큰으로 이어 쓴다.
 *
 * @example <ChangePasswordForm />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { ErrorCode } from '@/shared/api/errorCodes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { rules } from '@/shared/utils/validation';
import { useChangeMyPassword } from '../hooks/useAuth';
import { useAuthStore } from '../model/authStore';
import { NewPasswordFields } from './NewPasswordFields';

const schema = z
  .object({
    currentPassword: z.string().min(1, 'validation.required').max(100, 'validation.tooLong'),
    newPassword: rules.password(),
    newPasswordConfirm: z.string().min(1, 'validation.required'),
  })
  .superRefine((values, context) => {
    if (values.newPassword && values.newPassword === values.currentPassword) {
      context.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: 'auth:changePassword.sameAsCurrent',
      });
    }
    if (values.newPasswordConfirm && values.newPassword !== values.newPasswordConfirm) {
      context.addIssue({
        code: 'custom',
        path: ['newPasswordConfirm'],
        message: 'auth:newPassword.mismatch',
      });
    }
  });
const EMPTY = { currentPassword: '', newPassword: '', newPasswordConfirm: '' };

export function ChangePasswordForm() {
  const { t } = useTranslation('auth');
  const loginId = useAuthStore((s) => s.user?.loginId);
  const change = useChangeMyPassword();
  // 여러 번 틀려 잠긴 경우 (서버 문구)
  const [locked, setLocked] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY });

  const onSubmit = handleSubmit(async (values) => {
    setLocked(null);
    try {
      await change.mutateAsync(values);
      reset(EMPTY);
      toast.success(t('changePassword.done'));
    } catch (error) {
      const code = isNovaApiError(error) ? error.code : null;
      const message = isNovaApiError(error) ? error.message : '';
      if (code === ErrorCode.CURRENT_PASSWORD_MISMATCH) {
        setError('currentPassword', { type: 'server', message }, { shouldFocus: true });
      } else if (code === ErrorCode.SAME_AS_OLD_PASSWORD) {
        setError('newPassword', { type: 'server', message }, { shouldFocus: true });
      } else if (code === ErrorCode.ACCOUNT_LOCKED) {
        setLocked(message);
      } else if (
        !applyServerViolations(error, setError, {
          mapField: (field) => (field === 'passwordMatch' ? 'newPasswordConfirm' : field),
        })
      ) {
        handleApiError(error);
      }
    }
  });

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      noValidate
      className="flex max-w-sm flex-col gap-4 max-sm:max-w-none"
    >
      {/* 비밀번호 관리자가 어느 아이디의 비밀번호인지 알 수 있게 한다 */}
      <input type="text" autoComplete="username" value={loginId ?? ''} readOnly hidden />
      <FormField
        label={t('changePassword.current')}
        htmlFor="currentPassword"
        error={errors.currentPassword?.message}
        required
      >
        <PasswordInput
          id="currentPassword"
          autoComplete="current-password"
          invalid={!!errors.currentPassword}
          {...register('currentPassword')}
        />
      </FormField>
      <NewPasswordFields
        password={register('newPassword')}
        confirm={register('newPasswordConfirm')}
        passwordError={errors.newPassword?.message}
        confirmError={errors.newPasswordConfirm?.message}
      />
      {locked && (
        <div role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">
          <p>{locked}</p>
          <p className="mt-1">{t('login.lockedHint')}</p>
        </div>
      )}
      <Button type="submit" loading={change.isPending} className="sm:self-start">
        {t('changePassword.submit')}
      </Button>
    </form>
  );
}
