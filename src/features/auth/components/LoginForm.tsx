/**
 * 관리자 로그인 폼
 *
 * - react-hook-form: 입력값·오류 상태 관리 (Spring 의 `@ModelAttribute` + `BindingResult` 같은 역할)
 * - zod: 입력 규칙 정의 (Bean Validation 같은 역할). 서버 `AdminLoginRequest` 와 같은 규칙이다
 * - 서버가 입력 오류(violations)를 보내면 해당 입력칸 아래에 보여 준다.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ErrorCode } from '@/shared/api/errorCodes';
import { applyServerViolations } from '@/shared/api/formErrors';
import { handleApiError } from '@/shared/api/errorHandler';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { ADMIN_ID_REGEX } from '@/shared/utils/validation';
import { useLogin } from '../hooks/useAuth';
import type { AdminLoginRequest } from '../model/types';

const loginSchema = z.object({
  loginId: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .regex(ADMIN_ID_REGEX, 'validation.loginId'),
  // 비밀번호는 앞뒤 공백도 값이므로 다듬지 않는다
  password: z.string().min(1, 'validation.required').max(72, 'validation.tooLong'),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

/** 로그인 칸 아래에 바로 보여 줄 오류 (확인 창 대신) */
const INLINE_ERROR_CODES = new Set<string>([
  ErrorCode.LOGIN_FAILED,
  ErrorCode.USER_WITHDRAWN,
  ErrorCode.ACCOUNT_LOCKED,
]);

export interface LoginFormProps {
  /** 로그인 성공 후 실행 (예: 원래 가려던 화면으로 이동) */
  onSuccess?: () => void;
  /** 초기 비밀번호로 로그인했을 때. 새 비밀번호를 정하는 화면으로 넘긴다 */
  onPasswordChangeRequired?: (credentials: AdminLoginRequest) => void;
}

export function LoginForm({ onSuccess, onPasswordChangeRequired }: LoginFormProps) {
  const { t } = useTranslation('auth');
  const login = useLogin();
  // 로그인 실패·탈퇴·잠김 안내 (서버 문구)
  const [loginError, setLoginError] = useState<{ code: string; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { loginId: '', password: '' },
  });

  const onSubmit = handleSubmit(async (request) => {
    setLoginError(null);
    try {
      await login.mutateAsync(request);
    } catch (error) {
      if (
        onPasswordChangeRequired &&
        isNovaApiError(error) &&
        error.code === ErrorCode.PASSWORD_CHANGE_REQUIRED
      ) {
        onPasswordChangeRequired(request);
      } else if (isNovaApiError(error) && INLINE_ERROR_CODES.has(error.code)) {
        setLoginError({ code: error.code, message: error.message });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
      return;
    }
    onSuccess?.();
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      <FormField
        label={t('login.loginId')}
        htmlFor="loginId"
        error={errors.loginId?.message}
        required
      >
        <Input
          id="loginId"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          invalid={!!errors.loginId}
          {...register('loginId')}
        />
      </FormField>
      <FormField
        label={t('login.password')}
        htmlFor="password"
        error={errors.password?.message}
        required
      >
        <PasswordInput
          id="password"
          autoComplete="current-password"
          invalid={!!errors.password}
          {...register('password')}
        />
      </FormField>
      {loginError && (
        <div role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">
          <p>{loginError.message}</p>
          {loginError.code === ErrorCode.ACCOUNT_LOCKED && (
            <p className="mt-1">{t('login.lockedHint')}</p>
          )}
        </div>
      )}
      <Button type="submit" fullWidth loading={login.isPending}>
        {login.isPending ? t('login.submitting') : t('login.submit')}
      </Button>
    </form>
  );
}
