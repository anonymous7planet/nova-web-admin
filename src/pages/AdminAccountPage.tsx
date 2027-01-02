/**
 * 관리자 계정 화면 (`/admin-accounts`, 최고관리자 전용)
 *
 * 관리자 목록을 보여 주고 계정 추가·비밀번호 초기화·권한 변경·사용 중지·삭제를 한다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AccountTable,
  ChangeRoleForm,
  CreateAccountForm,
  InitialPasswordModal,
  useAdminAccounts,
  type InitialPassword,
  type ManagedAccount,
} from '@/features/admin-account';
import { useAuthStore } from '@/features/auth';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Modal } from '@/shared/ui/Modal';
import { SortNote } from '@/shared/ui/SortNote';

export default function AdminAccountPage() {
  const { t } = useTranslation('adminAccount');
  const myLoginId = useAuthStore((s) => s.user?.loginId);
  const { data, error, refetch } = useAdminAccounts();
  const [creating, setCreating] = useState(false);
  const [changing, setChanging] = useState<ManagedAccount | null>(null);
  // 초기 비밀번호는 창을 닫으면 사라지도록 이 화면의 상태로만 갖고 있는다
  const [issued, setIssued] = useState<InitialPassword | null>(null);

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="page-header flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('description')}</p>
        </div>
        <Button onClick={() => setCreating(true)}>{t('action.create')}</Button>
      </div>
      {error && !data ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          {data && (
            <>
              <p className="text-sm text-muted-foreground">{t('total', { value: data.length })}</p>
              <SortNote order="oldest" />
            </>
          )}
          <AccountTable
            rows={data}
            myLoginId={myLoginId}
            onPasswordReset={setIssued}
            onChangeRole={setChanging}
          />
        </>
      )}
      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        closeOnBackdrop={false}
        title={t('action.create')}
        fullOnPhone
      >
        <CreateAccountForm
          onCancel={() => setCreating(false)}
          onCreated={(created) => {
            setCreating(false);
            setIssued(created);
          }}
        />
      </Modal>
      <Modal
        open={changing !== null}
        onClose={() => setChanging(null)}
        title={t('action.changeRole')}
      >
        {changing && (
          <ChangeRoleForm
            account={changing}
            onChanged={() => setChanging(null)}
            onCancel={() => setChanging(null)}
          />
        )}
      </Modal>
      <InitialPasswordModal issued={issued} onClose={() => setIssued(null)} />
    </div>
  );
}
