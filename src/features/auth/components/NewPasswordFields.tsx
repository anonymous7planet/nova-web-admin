/**
 * 새 비밀번호와 확인 입력칸. 초기 비밀번호 변경과 내 비밀번호 변경이 함께 쓴다.
 *
 * @example
 * <NewPasswordFields
 *   password={register('newPassword')}
 *   confirm={register('newPasswordConfirm')}
 *   passwordError={errors.newPassword?.message}
 *   confirmError={errors.newPasswordConfirm?.message}
 * />
 */
import type { UseFormRegisterReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';

export interface NewPasswordFieldsProps {
  password: UseFormRegisterReturn;
  confirm: UseFormRegisterReturn;
  passwordError?: string;
  confirmError?: string;
}

export function NewPasswordFields({
  password,
  confirm,
  passwordError,
  confirmError,
}: NewPasswordFieldsProps) {
  const { t } = useTranslation('auth');
  return (
    <>
      <FormField
        label={t('newPassword.password')}
        htmlFor="newPassword"
        error={passwordError}
        required
      >
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          aria-describedby="newPassword-hint"
          invalid={!!passwordError}
          {...password}
        />
        <p id="newPassword-hint" className="text-sm text-muted-foreground">
          {t('newPassword.hint')}
        </p>
      </FormField>
      <FormField
        label={t('newPassword.confirm')}
        htmlFor="newPasswordConfirm"
        error={confirmError}
        required
      >
        <PasswordInput
          id="newPasswordConfirm"
          autoComplete="new-password"
          invalid={!!confirmError}
          {...confirm}
        />
      </FormField>
    </>
  );
}
