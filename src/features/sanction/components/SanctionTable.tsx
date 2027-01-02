/**
 * 제재 목록 표. 회원과 신고를 누르면 그 상세로 간다.
 *
 * @example <SanctionTable rows={page?.content} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { SanctionResponse, SanctionType } from '@/shared/api/moderation';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { Badge } from '@/shared/ui/Badge';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { SanctionActions } from './SanctionActions';

const VARIANT = {
  WARNING: 'neutral',
  SUSPENSION: 'danger',
  PERMANENT_REVIEW: 'warning',
  PERMANENT: 'danger',
} as const satisfies Record<SanctionType, string>;

const LINK_CLASS = 'font-medium text-primary underline-offset-2 hover:underline';

export interface SanctionTableProps {
  /** 받는 중이면 undefined */
  rows: SanctionResponse[] | undefined;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'sanction'>,
  tr: TFunction<'report'>,
  f: ReturnType<typeof useFormatter>,
  nicknameOf: ReturnType<typeof useNickname>,
  canEdit: boolean,
): DataTableColumn<SanctionResponse>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'sanctionId',
      header: t('field.sanctionId'),
      className: nowrap,
      cell: ({ sanctionId }) => sanctionId,
    },
    {
      key: 'type',
      header: t('field.type'),
      className: nowrap,
      cell: ({ type, serious, cancelledAt }) => (
        <span className="flex gap-1">
          <Badge variant={VARIANT[type]}>{t(`type.${type}`)}</Badge>
          {serious && <Badge variant="danger">{t('serious')}</Badge>}
          {cancelledAt && <Badge variant="neutral">{t('cancelled')}</Badge>}
        </span>
      ),
    },
    {
      key: 'nickname',
      header: t('field.nickname'),
      className: 'min-w-28',
      cell: ({ userUuid, nickname, name }) => (
        <Link to={`/members/${userUuid}`} className={LINK_CLASS}>
          {nicknameOf(nickname)}
          {name && ` (${name})`}
        </Link>
      ),
    },
    {
      key: 'violationCode',
      header: t('field.violationCode'),
      className: nowrap,
      cell: ({ violationCode }) => tr(`reason.${violationCode}`),
    },
    {
      key: 'points',
      header: t('field.points'),
      align: 'right',
      className: nowrap,
      cell: ({ points, totalPoints }) => t('pointsWithTotal', { points, total: totalPoints }),
    },
    {
      key: 'reportId',
      header: t('field.reportId'),
      className: nowrap,
      cell: ({ reportId }) => (
        <Link to={`/reports/${reportId}`} className={LINK_CLASS}>
          {t('reportLink', { id: reportId })}
        </Link>
      ),
    },
    {
      key: 'period',
      header: t('field.period'),
      className: nowrap,
      cell: ({ startedAt, endsAt }) => (
        <>
          {f.dateTime(startedAt)}
          {endsAt && <span className="block">~ {f.dateTime(endsAt)}</span>}
        </>
      ),
    },
    {
      key: 'cancel',
      header: t('field.cancel'),
      className: 'min-w-44',
      cell: ({ cancelledAt, cancelledByLoginId, cancelReason }) =>
        cancelledAt ? (
          <>
            <span className="text-muted-foreground">
              {[f.dateTime(cancelledAt), cancelledByLoginId].filter(Boolean).join(' · ')}
            </span>
            <span className="block break-words whitespace-pre-line">{cancelReason}</span>
          </>
        ) : (
          t('none')
        ),
    },
    ...(canEdit
      ? [
          {
            key: 'actions',
            header: t('field.actions'),
            align: 'right' as const,
            cell: (sanction: SanctionResponse) => <SanctionActions sanction={sanction} />,
          },
        ]
      : []),
  ];
}

export function SanctionTable({ rows, className }: SanctionTableProps) {
  const { t } = useTranslation('sanction');
  const { t: tr } = useTranslation('report');
  const f = useFormatter();
  const nicknameOf = useNickname();
  const canEdit = usePermission('sanction:cancel');
  return (
    <DataTable
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, tr, f, nicknameOf, canEdit)}
      rows={rows}
      rowKey={({ sanctionId }) => sanctionId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
