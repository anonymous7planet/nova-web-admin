/**
 * 회원 목록 표. 닉네임을 누르면 상세로 간다.
 *
 * 지금 목록의 조건을 함께 넘겨, 상세에서 "목록으로"를 누르면 같은 조건으로 돌아온다.
 *
 * @example <MemberTable rows={page?.content} empty={<EmptyState />} />
 */
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { getAge } from '@/shared/utils/date';
import type { MemberSummary } from '../model/types';
import { MemberStatusBadge } from './MemberStatusBadge';
import { ServiceModeText } from './ServiceModeText';

export interface MemberTableProps {
  /** 받는 중이면 undefined */
  rows: MemberSummary[] | undefined;
  /** 빈 목록 안내 */
  empty: ReactNode;
  className?: string;
}

type Formatter = ReturnType<typeof useFormatter>;

/** 열 정의 (화면 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'member'>,
  tc: TFunction,
  f: Formatter,
  nicknameOf: ReturnType<typeof useNickname>,
  listSearch: string,
): DataTableColumn<MemberSummary>[] {
  const none = t('none');
  return [
    {
      key: 'nickname',
      header: t('field.nickname'),
      cell: ({ userUuid, nickname }) => (
        <Link
          to={`/members/${userUuid}`}
          state={{ listSearch }}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {nicknameOf(nickname)}
        </Link>
      ),
    },
    { key: 'name', header: t('field.name'), cell: ({ name }) => name ?? none },
    {
      key: 'status',
      header: t('field.status'),
      cell: ({ status, approval }) => <MemberStatusBadge status={status} approval={approval} />,
    },
    {
      key: 'serviceMode',
      header: t('field.serviceMode'),
      cell: (member) => <ServiceModeText member={member} />,
    },
    {
      key: 'gender',
      header: t('field.gender'),
      cell: ({ gender }) => (gender ? tc(`code.gender.${gender}`) : none),
    },
    {
      key: 'age',
      header: t('field.age'),
      align: 'right',
      cell: ({ birthDate }) => (birthDate ? t('age', { value: getAge(birthDate) }) : none),
    },
    {
      key: 'reportCount',
      header: t('field.reportCount'),
      align: 'right',
      cell: ({ reportCount }) => t('count', { value: f.number(reportCount ?? 0) }),
    },
    { key: 'joinedAt', header: t('field.joinedAt'), cell: ({ joinedAt }) => f.date(joinedAt) },
    {
      key: 'lastLoginAt',
      header: t('field.lastLoginAt'),
      cell: ({ lastLoginAt }) => f.dateTime(lastLoginAt) || none,
    },
  ];
}

export function MemberTable({ rows, empty, className }: MemberTableProps) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const nicknameOf = useNickname();
  const { search } = useLocation();
  return (
    <DataTable
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, tc, f, nicknameOf, search).map((column) => ({
        ...column,
        className: 'whitespace-nowrap',
      }))}
      rows={rows}
      rowKey={({ userUuid }) => userUuid}
      empty={empty}
      className={className}
    />
  );
}
