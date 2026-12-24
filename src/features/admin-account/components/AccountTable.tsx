/**
 * 관리자 목록 표와 계정별 관리 버튼 (비밀번호 초기화, 사용 중지·다시 사용)
 *
 * 본인 계정은 서버가 막으므로 버튼 대신 "본인"을 보여 준다.
 *
 * @example <AccountTable rows={data} myLoginId={user?.loginId} onPasswordReset={setIssued} />
 */
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import {
  useResetAccountPassword,
  useResumeAccount,
  useSuspendAccount,
} from '../hooks/useAdminAccounts';
import type { AccountResponse, InitialPassword } from '../model/types';

export interface AccountTableProps {
  /** 받는 중이면 undefined */
  rows: AccountResponse[] | undefined;
  /** 로그인한 관리자의 아이디 */
  myLoginId: string | undefined;
  /** 비밀번호를 초기화했을 때. 새 초기 비밀번호는 여기서 한 번만 받는다 */
  onPasswordReset: (issued: InitialPassword) => void;
}

type Action = 'resetPassword' | 'suspend' | 'resume';

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'adminAccount'>,
  f: ReturnType<typeof useFormatter>,
  renderActions: (row: AccountResponse) => ReactNode,
): DataTableColumn<AccountResponse>[] {
  return [
    {
      key: 'loginId',
      header: t('field.loginId'),
      cell: ({ loginId }) =>
        loginId ?? <span className="text-muted-foreground">{t('noLoginId')}</span>,
    },
    { key: 'name', header: t('field.name'), cell: ({ name }) => name ?? '-' },
    { key: 'role', header: t('field.role'), cell: ({ role }) => t(`role.${role}`) },
    {
      key: 'status',
      header: t('field.status'),
      cell: ({ status, passwordChangeRequired }) => (
        <span className="flex gap-1">
          <Badge variant={status === 'SUSPENDED' ? 'danger' : 'success'}>
            {t(`status.${status}`)}
          </Badge>
          {passwordChangeRequired && <Badge variant="warning">{t('passwordChangeRequired')}</Badge>}
        </span>
      ),
    },
    {
      key: 'lastLoginAt',
      header: t('field.lastLoginAt'),
      cell: ({ lastLoginAt }) => (lastLoginAt ? f.dateTime(lastLoginAt) : t('neverLoggedIn')),
    },
    { key: 'createdAt', header: t('field.createdAt'), cell: ({ createdAt }) => f.date(createdAt) },
    { key: 'actions', header: t('field.actions'), align: 'right', cell: renderActions },
  ];
}

export function AccountTable({ rows, myLoginId, onPasswordReset }: AccountTableProps) {
  const { t } = useTranslation('adminAccount');
  const f = useFormatter();
  const reset = useResetAccountPassword();
  const suspend = useSuspendAccount();
  const resume = useResumeAccount();
  const busy = reset.isPending || suspend.isPending || resume.isPending;

  const run = async (action: Action, name: string, loginId: string) => {
    const confirmed = await dialog.confirm({
      title: t(`confirm.${action}.title`),
      message: t(`confirm.${action}.message`, { name, loginId }),
      confirmText: t(`action.${action}`),
    });
    if (!confirmed) return;
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    if (action === 'resetPassword') reset.mutate(loginId, { onSuccess: onPasswordReset });
    if (action === 'suspend') {
      suspend.mutate(loginId, { onSuccess: () => toast.success(t('suspended')) });
    }
    if (action === 'resume') {
      resume.mutate(loginId, { onSuccess: () => toast.success(t('resumed')) });
    }
  };

  const renderActions = ({ loginId, status, ...row }: AccountResponse) => {
    if (!loginId) return null; // 아이디로 부르는 API 라서 할 수 없다
    const name = row.name ?? loginId;
    if (loginId.toLowerCase() === myLoginId?.toLowerCase()) {
      return <span className="text-muted-foreground">{t('me')}</span>;
    }
    const actions: Action[] = ['resetPassword', status === 'SUSPENDED' ? 'resume' : 'suspend'];
    return (
      <div className="flex justify-end gap-2">
        {actions.map((action) => (
          <Button
            key={action}
            variant="outline"
            size="sm"
            className="max-md:h-10"
            disabled={busy}
            aria-label={t('action.of', { name, action: t(`action.${action}`) })}
            onClick={() => void run(action, name, loginId)}
          >
            {t(`action.${action}`)}
          </Button>
        ))}
      </div>
    );
  };

  return (
    <DataTable
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, f, renderActions).map((column) => ({
        ...column,
        className: 'whitespace-nowrap',
      }))}
      rows={rows}
      rowKey={({ userUuid }) => userUuid}
    />
  );
}
