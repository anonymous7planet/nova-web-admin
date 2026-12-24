/**
 * 관리자 권한 변경 폼 (팝업 안에서 쓴다). 지금 권한과 같으면 저장할 수 없다.
 *
 * @example <ChangeRoleForm account={account} onChanged={close} onCancel={close} />
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { AdminRoleCode } from '@/shared/auth/permissions';
import { Button } from '@/shared/ui/Button';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import { useChangeAccountRole } from '../hooks/useAdminAccounts';
import type { ManagedAccount } from '../model/types';

export interface ChangeRoleFormProps {
  account: ManagedAccount;
  onChanged: () => void;
  onCancel: () => void;
}

export function ChangeRoleForm({ account, onChanged, onCancel }: ChangeRoleFormProps) {
  const { t } = useTranslation('adminAccount');
  const { t: tc } = useTranslation();
  const changeRole = useChangeAccountRole();
  const [role, setRole] = useState<AdminRoleCode>(account.role);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // 실패하면(인원 초과 등) 공통 오류 처리기가 서버 문구를 보여 준다
    changeRole.mutate(
      { loginId: account.loginId, role },
      {
        onSuccess: () => {
          toast.success(t('changeRole.done'));
          onChanged();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p>{t('changeRole.message', { name: account.name, loginId: account.loginId })}</p>
      <RadioGroup
        name="role"
        label={t('field.role')}
        options={Object.values(AdminRoleCode).map((code) => ({
          value: code,
          label: t(`role.${code}`),
        }))}
        value={role}
        onChange={(event) => setRole(event.target.value as AdminRoleCode)}
      />
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" disabled={role === account.role} loading={changeRole.isPending}>
          {t('action.changeRole')}
        </Button>
      </div>
    </form>
  );
}
