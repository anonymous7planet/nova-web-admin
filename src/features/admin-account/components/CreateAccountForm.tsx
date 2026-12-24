/**
 * 관리자 계정 추가 폼 (팝업 안에서 쓴다)
 *
 * @example <CreateAccountForm onCreated={setIssued} onCancel={close} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ErrorCode } from '@/shared/api/errorCodes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { AdminRoleCode } from '@/shared/auth/permissions';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import { ADMIN_ID_REGEX } from '@/shared/utils/validation';
import { useCreateAccount } from '../hooks/useAdminAccounts';
import type { InitialPassword } from '../model/types';

const createSchema = z.object({
  // 비우면 서버가 만든다
  loginId: z
    .string()
    .trim()
    .refine((value) => value === '' || ADMIN_ID_REGEX.test(value), 'validation.loginId'),
  name: z.string().trim().min(1, 'validation.required').max(30, 'validation.tooLong'),
  role: z.enum(AdminRoleCode),
});
type CreateFormValues = z.infer<typeof createSchema>;

export interface CreateAccountFormProps {
  /** 추가 성공. 초기 비밀번호는 여기서 한 번만 받는다 */
  onCreated: (issued: InitialPassword) => void;
  onCancel: () => void;
}

export function CreateAccountForm({ onCreated, onCancel }: CreateAccountFormProps) {
  const { t } = useTranslation('adminAccount');
  const { t: tc } = useTranslation();
  const create = useCreateAccount();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { loginId: '', name: '', role: AdminRoleCode.MANAGER },
  });

  const onSubmit = handleSubmit(async ({ loginId, ...rest }) => {
    try {
      const { loginId: createdId, initialPassword } = await create.mutateAsync({
        ...rest,
        loginId: loginId || undefined,
      });
      onCreated({ loginId: createdId, initialPassword });
    } catch (error) {
      if (isNovaApiError(error) && error.code === ErrorCode.DUPLICATE_LOGIN_ID) {
        setError('loginId', { type: 'server', message: error.message }, { shouldFocus: true });
      } else if (
        !applyServerViolations(error, setError, {
          mapField: (field) => (field === 'adminRole' ? 'role' : field),
        })
      ) {
        handleApiError(error);
      }
    }
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4">
      <FormField label={t('field.name')} htmlFor="name" error={errors.name?.message} required>
        <Input id="name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
      </FormField>
      <FormField label={t('field.loginId')} htmlFor="loginId" error={errors.loginId?.message}>
        <Input
          id="loginId"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby="loginId-hint"
          invalid={!!errors.loginId}
          {...register('loginId')}
        />
        <p id="loginId-hint" className="text-sm text-muted-foreground">
          {t('create.loginIdHint')}
        </p>
      </FormField>
      <FormField label={t('field.role')} htmlFor="role" error={errors.role?.message} required>
        <RadioGroup
          id="role"
          label={t('field.role')}
          options={Object.values(AdminRoleCode).map((role) => ({
            value: role,
            label: t(`role.${role}`),
          }))}
          invalid={!!errors.role}
          {...register('role')}
        />
      </FormField>
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" loading={create.isPending}>
          {t('create.submit')}
        </Button>
      </div>
    </form>
  );
}
