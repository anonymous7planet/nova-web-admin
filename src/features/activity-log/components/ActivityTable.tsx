/**
 * 활동 기록 표. 대상이 회원이면 회원 상세로 이어 준다.
 *
 * @example <ActivityTable rows={page?.content} empty={<EmptyState />} />
 */
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { AdminRoleCode } from '@/shared/auth/permissions';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import type { ActivityResponse } from '../model/types';

export interface ActivityTableProps {
  /** 받는 중이면 undefined */
  rows: ActivityResponse[] | undefined;
  /** 빈 목록 안내 */
  empty: ReactNode;
  className?: string;
}

/** 대상이 회원인 기록 (그 밖의 대상은 관리자 아이디, 공통 코드 ID, 팝업·배너·공지사항·신고·제재 번호) */
const isMemberAction = (action: string) => /^(MEMBER|SESSION)_/.test(action);

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'activityLog'>,
  tAccount: TFunction<'adminAccount'>,
  f: ReturnType<typeof useFormatter>,
): DataTableColumn<ActivityResponse>[] {
  const none = t('none');
  /** 권한 변경은 코드로 기록되므로 이름으로 바꿔 보여 준다 */
  const valueOf = (value: string | null) => {
    const role = Object.values(AdminRoleCode).find((code) => code === value);
    return role ? tAccount(`role.${role}`) : (value ?? none);
  };
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'occurredAt',
      header: t('field.occurredAt'),
      className: nowrap,
      cell: ({ occurredAt }) => f.dateTime(occurredAt),
    },
    {
      key: 'admin',
      header: t('field.admin'),
      className: nowrap,
      cell: ({ loginId, role }) => (
        <>
          {loginId ?? none}
          {role && (
            <span className="block text-xs text-muted-foreground">{tAccount(`role.${role}`)}</span>
          )}
        </>
      ),
    },
    {
      key: 'action',
      header: t('field.action'),
      className: nowrap,
      cell: ({ actionName }) => actionName,
    },
    {
      key: 'target',
      header: t('field.target'),
      className: 'min-w-40 break-all',
      cell: ({ action, target }) => {
        if (!target) return none;
        if (!isMemberAction(action)) return target;
        return (
          <Link
            to={`/members/${encodeURIComponent(target)}`}
            className="text-primary underline-offset-2 hover:underline"
          >
            {target}
          </Link>
        );
      },
    },
    {
      key: 'detail',
      header: t('field.detail'),
      className: 'w-full min-w-56 break-words',
      cell: ({ changes, reason }) =>
        changes.length === 0 && !reason ? (
          none
        ) : (
          <>
            {changes.map(({ field, before, after }) => (
              <p key={field}>
                {t('change', { field, before: valueOf(before), after: valueOf(after) })}
              </p>
            ))}
            {reason && (
              <p className="whitespace-pre-line text-muted-foreground">
                {t('reason', { value: reason })}
              </p>
            )}
          </>
        ),
    },
    {
      key: 'result',
      header: t('field.result'),
      className: nowrap,
      cell: ({ success, httpStatus, errorCode }) => (
        <>
          <Badge variant={success ? 'success' : 'danger'}>
            {success ? t('success') : t('failed', { status: httpStatus })}
          </Badge>
          {errorCode && (
            <span className="mt-1 block text-xs text-muted-foreground">{errorCode}</span>
          )}
        </>
      ),
    },
    {
      key: 'ipAddress',
      header: t('field.ipAddress'),
      className: nowrap,
      cell: ({ ipAddress }) => ipAddress ?? none,
    },
  ];
}

export function ActivityTable({ rows, empty, className }: ActivityTableProps) {
  const { t } = useTranslation('activityLog');
  const { t: tAccount } = useTranslation('adminAccount');
  const f = useFormatter();

  return (
    <DataTable
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, tAccount, f)}
      rows={rows}
      rowKey={({ id }) => id}
      empty={empty}
      className={className}
    />
  );
}
