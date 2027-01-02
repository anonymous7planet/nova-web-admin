/**
 * 수동 매칭 기록 표: 두 회원과 반응, 점수, 이유, 결과. 회원을 누르면 상세로 간다.
 *
 * @example <ManualMatchingTable rows={page?.content} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { Badge } from '@/shared/ui/Badge';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { ManualMatching, MatchedMember } from '../model/types';

export interface ManualMatchingTableProps {
  /** 받는 중이면 undefined */
  rows: ManualMatching[] | undefined;
  className?: string;
}

/** 회원의 반응. 예전에 소개받은 회원은 이번 소개로 프로필을 볼 일이 없어 열람 여부를 적지 않는다 */
function reactionOf(t: TFunction<'manualMatching'>, member: MatchedMember): string {
  const seen = !member.introduced ? 'before' : member.viewed ? 'viewed' : 'notViewed';
  return [t(`reaction.${seen}`), member.requested ? t('reaction.requested') : null]
    .filter(Boolean)
    .join(' · ');
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'manualMatching'>,
  f: ReturnType<typeof useFormatter>,
  nicknameOf: ReturnType<typeof useNickname>,
): DataTableColumn<ManualMatching>[] {
  const nowrap = 'whitespace-nowrap';
  const memberColumn = (index: 0 | 1): DataTableColumn<ManualMatching> => ({
    key: `member-${index}`,
    header: t(index === 0 ? 'field.first' : 'field.second'),
    className: 'min-w-40',
    cell: ({ members }) => {
      const member = members[index];
      if (!member) return t('none');
      return (
        <>
          <Link
            to={`/members/${member.userUuid}`}
            className="font-medium break-all text-primary underline-offset-2 hover:underline"
          >
            {nicknameOf(member.nickname)}
          </Link>
          <span className="block text-xs text-muted-foreground">{reactionOf(t, member)}</span>
        </>
      );
    },
  });
  return [
    {
      key: 'matchedAt',
      header: t('field.matchedAt'),
      className: nowrap,
      cell: ({ matchedAt }) => f.dateTime(matchedAt),
    },
    memberColumn(0),
    memberColumn(1),
    {
      key: 'friends',
      header: t('field.result'),
      className: nowrap,
      cell: ({ friends }) => (
        <Badge variant={friends ? 'success' : 'neutral'}>{t(`friends.${friends}`)}</Badge>
      ),
    },
    {
      key: 'score',
      header: t('field.score'),
      align: 'center',
      className: nowrap,
      cell: ({ score }) => t('point', { value: score }),
    },
    {
      key: 'reason',
      header: t('field.reason'),
      className: 'w-full min-w-56',
      cell: ({ reason }) =>
        reason === null ? (
          <span className="text-muted-foreground">{t('reasonDeleted')}</span>
        ) : (
          <span className="break-words whitespace-pre-line">{reason}</span>
        ),
    },
    {
      key: 'matchedBy',
      header: t('field.matchedBy'),
      className: nowrap,
      cell: ({ matchedBy }) => matchedBy ?? t('none'),
    },
  ];
}

export function ManualMatchingTable({ rows, className }: ManualMatchingTableProps) {
  const { t } = useTranslation('manualMatching');
  const f = useFormatter();
  const nicknameOf = useNickname();
  return (
    <DataTable
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, f, nicknameOf)}
      rows={rows}
      rowKey={({ manualMatchingId }) => manualMatchingId}
      empty={<EmptyState message={t('empty')} />}
      className={className}
    />
  );
}
