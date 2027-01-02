/**
 * 회원 목록 표. 닉네임을 누르면 상세로 간다.
 *
 * 지금 목록의 주소와 조건을 함께 넘겨, 상세에서 "목록으로"를 누르면 같은 목록으로 돌아온다.
 *
 * @example <MemberTable rows={page?.content} empty={<EmptyState />} />
 */
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { Badge } from '@/shared/ui/Badge';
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
  /** 이용 서비스 열 숨기기 (모두 같은 값인 회원 구분별 목록) */
  hideServiceMode?: boolean;
  /** 소개 상태와 수락률 열 보이기 (소개팅·맞선 회원 목록) */
  showIntroduction?: boolean;
  className?: string;
}

type Formatter = ReturnType<typeof useFormatter>;

/** 열 정의 (화면 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'member'>,
  tc: TFunction,
  f: Formatter,
  nicknameOf: ReturnType<typeof useNickname>,
  listState: { listPath: string; listSearch: string },
): DataTableColumn<MemberSummary>[] {
  const none = t('none');
  return [
    {
      key: 'nickname',
      header: t('field.nickname'),
      cell: ({ userUuid, nickname }) => (
        <Link
          to={`/members/${userUuid}`}
          state={listState}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {nicknameOf(nickname)}
        </Link>
      ),
    },
    { key: 'name', header: t('field.name'), cell: ({ name }) => name ?? none },
    {
      key: 'status',
      align: 'center',
      header: t('field.status'),
      cell: ({ status, approval, dormantAt }) => (
        <MemberStatusBadge status={status} approval={approval} dormantAt={dormantAt} />
      ),
    },
    {
      key: 'serviceMode',
      header: t('field.serviceMode'),
      cell: (member) => <ServiceModeText member={member} />,
    },
    {
      key: 'introductionState',
      header: t('field.introductionState'),
      cell: ({ introductionState }) =>
        introductionState ? (
          <Badge variant={introductionState === 'RECEIVING' ? 'success' : 'warning'}>
            {t(`introductionState.${introductionState}`)}
          </Badge>
        ) : (
          none
        ),
    },
    {
      key: 'acceptRate',
      header: t('field.acceptRate'),
      align: 'center',
      cell: ({ acceptRate }) => (acceptRate == null ? none : `${acceptRate}%`),
    },
    {
      key: 'gender',
      header: t('field.gender'),
      cell: ({ gender }) => (gender ? tc(`code.gender.${gender}`) : none),
    },
    {
      key: 'age',
      header: t('field.age'),
      align: 'center',
      cell: ({ birthDate }) => (birthDate ? t('age', { value: getAge(birthDate) }) : none),
    },
    {
      key: 'reportCount',
      header: t('field.reportCount'),
      align: 'center',
      cell: ({ reportCount }) => t('count', { value: f.number(reportCount ?? 0) }),
    },
    { key: 'joinedAt', header: t('field.joinedAt'), cell: ({ joinedAt }) => f.date(joinedAt) },
    {
      key: 'lastAccessAt',
      header: t('field.lastAccessAt'),
      cell: ({ lastAccessAt }) => f.dateTime(lastAccessAt ?? null) || none,
    },
  ];
}

export function MemberTable({
  rows,
  empty,
  hideServiceMode,
  showIntroduction,
  className,
}: MemberTableProps) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const nicknameOf = useNickname();
  const { pathname, search } = useLocation();
  const columns = columnsOf(t, tc, f, nicknameOf, { listPath: pathname, listSearch: search });
  return (
    <DataTable
      rowLink
      caption={t('list')}
      hideCaption
      columns={columns
        .filter(({ key }) => !(hideServiceMode && key === 'serviceMode'))
        .filter(
          ({ key }) => showIntroduction || (key !== 'introductionState' && key !== 'acceptRate'),
        )
        .map((column) => ({ ...column, className: 'whitespace-nowrap' }))}
      rows={rows}
      rowKey={({ userUuid }) => userUuid}
      empty={empty}
      className={className}
    />
  );
}
