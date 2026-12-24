/**
 * 초기 비밀번호를 새 비밀번호로 바꾸면서 로그인하는 폼
 *
 * 로그인 API 가 `PASSWORD_CHANGE_REQUIRED` 를 주면 로그인 폼 대신 보여 준다.
 *
 * @example
 * <NewPasswordForm credentials={initial} onSuccess={goHome} onBack={() => setInitial(null)} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ErrorCode } from '@/shared/api/errorCodes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { rules } from '@/shared/utils/validation';
import { useChangePasswordAndLogin } from '../hooks/useAuth';
import type { AdminLoginRequest } from '../model/types';

const schemaOf = (currentPassword: string) =>
  z
    .object({
      newPassword: rules
        .password()
        .refine((value) => value !== currentPassword, 'auth:newPassword.sameAsCurrent'),
      newPasswordConfirm: z.string().min(1, 'validation.required'),
    })
    .refine((v) => v.newPassword === v.newPasswordConfirm, {
      path: ['newPasswordConfirm'],
      message: 'auth:newPassword.mismatch',
      // 새 비밀번호 형식이 틀려도 확인 칸을 함께 검사한다
      when: ({ value }) => !!(value as { newPasswordConfirm?: string }).newPasswordConfirm,
    });

export interface NewPasswordFormProps {
  /** 방금 로그인에 쓴 아이디와 초기 비밀번호 */
  credentials: AdminLoginRequest;
  /** 변경과 로그인 성공 */
  onSuccess: () => void;
  /** 로그인 폼으로 돌아가기 */
  onBack: () => void;
}

export function NewPasswordForm({ credentials, onSuccess, onBack }: NewPasswordFormProps) {
  const { t } = useTranslation('auth');
  const change = useChangePasswordAndLogin();
  // 초기 비밀번호가 다시 초기화됐거나 계정이 잠긴 경우 (서버 문구)
  const [failure, setFailure] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schemaOf(credentials.password)),
    defaultValues: { newPassword: '', newPasswordConfirm: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      await change.mutateAsync({
        loginId: credentials.loginId,
        currentPassword: credentials.password,
        ...values,
      });
    } catch (error) {
      const code = isNovaApiError(error) ? error.code : null;
      if (isNovaApiError(error) && code === ErrorCode.SAME_AS_OLD_PASSWORD) {
        setError('newPassword', { type: 'server', message: error.message }, { shouldFocus: true });
      } else if (
        isNovaApiError(error) &&
        (code === ErrorCode.LOGIN_FAILED || code === ErrorCode.ACCOUNT_LOCKED)
      ) {
        setFailure(error.message);
      } else if (
        !applyServerViolations(error, setError, {
          mapField: (field) => (field === 'passwordMatch' ? 'newPasswordConfirm' : field),
        })
      ) {
        handleApiError(error);
      }
      return;
    }
    onSuccess();
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{t('newPassword.description')}</p>
      {/* 비밀번호 관리자가 어느 아이디의 비밀번호인지 알 수 있게 한다 */}
      <input type="text" autoComplete="username" value={credentials.loginId} readOnly hidden />
      <FormField
        label={t('newPassword.password')}
        htmlFor="newPassword"
        error={errors.newPassword?.message}
        required
      >
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          aria-describedby="newPassword-hint"
          invalid={!!errors.newPassword}
          {...register('newPassword')}
        />
        <p id="newPassword-hint" className="text-sm text-muted-foreground">
          {t('newPassword.hint')}
        </p>
      </FormField>
      <FormField
        label={t('newPassword.confirm')}
        htmlFor="newPasswordConfirm"
        error={errors.newPasswordConfirm?.message}
        required
      >
        <PasswordInput
          id="newPasswordConfirm"
          autoComplete="new-password"
          invalid={!!errors.newPasswordConfirm}
          {...register('newPasswordConfirm')}
        />
      </FormField>
      {failure && (
        <p role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">
          {failure}
        </p>
      )}
      <Button type="submit" fullWidth loading={change.isPending}>
        {t('newPassword.submit')}
      </Button>
      <Button variant="ghost" fullWidth disabled={change.isPending} onClick={onBack}>
        {t('newPassword.back')}
      </Button>
    </form>
  );
}
