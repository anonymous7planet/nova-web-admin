/**
 * 신고 목록 표. 신고 사유를 누르면 상세로 간다.
 *
 * @example <ReportTable rows={page?.content} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { ReportSummary } from '../model/types';
import { ReportStatusBadge } from './ReportStatusBadge';

export interface ReportTableProps {
  /** 받는 중이면 undefined */
  rows: ReportSummary[] | undefined;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'report'>,
  f: ReturnType<typeof useFormatter>,
  nicknameOf: ReturnType<typeof useNickname>,
  listSearch: string,
): DataTableColumn<ReportSummary>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'reportId',
      header: t('field.reportId'),
      className: nowrap,
      cell: ({ reportId }) => reportId,
    },
    {
      key: 'status',
      align: 'center',
      header: t('field.status'),
      className: nowrap,
      cell: ({ status }) => <ReportStatusBadge status={status} />,
    },
    {
      key: 'reasonCode',
      header: t('field.reasonCode'),
      className: nowrap,
      cell: ({ reportId, reasonCode }) => (
        <Link
          to={`/reports/${reportId}`}
          state={{ listSearch }}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {t(`reason.${reasonCode}`)}
        </Link>
      ),
    },
    {
      key: 'source',
      header: t('field.source'),
      className: nowrap,
      cell: ({ source }) => (source ? t(`source.${source}`) : t('none')),
    },
    {
      key: 'reported',
      header: t('field.reported'),
      className: 'w-full min-w-32',
      cell: ({ reported }) => nicknameOf(reported.nickname),
    },
    {
      key: 'reportCount',
      header: t('field.reportCount'),
      align: 'center',
      className: nowrap,
      cell: ({ reported }) => t('count', { value: f.number(reported.reportCount ?? 0) }),
    },
    {
      key: 'reporter',
      header: t('field.reporter'),
      className: 'min-w-32',
      cell: ({ reporter }) => nicknameOf(reporter.nickname),
    },
    {
      key: 'reportedAt',
      header: t('field.reportedAt'),
      className: nowrap,
      cell: ({ reportedAt }) => f.dateTime(reportedAt),
    },
    {
      key: 'handledAt',
      header: t('field.handledAt'),
      className: nowrap,
      cell: ({ handledAt }) => f.dateTime(handledAt) || t('none'),
    },
  ];
}

export function ReportTable({ rows, className }: ReportTableProps) {
  const { t } = useTranslation('report');
  const f = useFormatter();
  const nicknameOf = useNickname();
  const { search } = useLocation();
  return (
    <DataTable
      rowLink
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, f, nicknameOf, search)}
      rows={rows}
      rowKey={({ reportId }) => reportId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
