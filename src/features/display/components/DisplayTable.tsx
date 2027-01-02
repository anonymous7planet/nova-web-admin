/**
 * 팝업·배너 목록 표. 제목을 누르면 상세로 간다.
 *
 * @example <DisplayTable rows={page?.content} canEdit={canEdit} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { DisplayResponse } from '../model/types';
import { DisplayImage } from './DisplayImage';
import { DisplayStatusBadge } from './DisplayStatusBadge';
import { VisibilityButton } from './VisibilityButton';

export interface DisplayTableProps {
  /** 받는 중이면 undefined */
  rows: DisplayResponse[] | undefined;
  /** 켜기·끄기 버튼을 보여 줄지 */
  canEdit: boolean;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'display'>,
  listSearch: string,
  canEdit: boolean,
): DataTableColumn<DisplayResponse>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'displayId',
      header: t('field.displayId'),
      className: nowrap,
      cell: ({ displayId }) => displayId,
    },
    {
      key: 'status',
      align: 'center',
      header: t('field.status'),
      className: nowrap,
      cell: ({ status }) => <DisplayStatusBadge status={status} />,
    },
    {
      key: 'contentType',
      header: t('field.contentType'),
      className: nowrap,
      cell: ({ contentType, imageUrl }) => (
        <span className="flex items-center gap-2">
          {t(`contentType.${contentType}`)}
          {contentType === 'IMAGE' && imageUrl && (
            <DisplayImage src={imageUrl} alt="" className="size-10" />
          )}
        </span>
      ),
    },
    {
      key: 'title',
      header: t('field.titleText'),
      className: 'w-full min-w-48',
      cell: ({ displayId, title }) => (
        <Link
          to={`/displays/${displayId}`}
          state={{ listSearch }}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {title}
        </Link>
      ),
    },
    {
      key: 'shape',
      header: t('field.shape'),
      className: nowrap,
      cell: ({ shape }) => t(`shape.${shape}`),
    },
    {
      key: 'audience',
      header: t('field.audience'),
      className: nowrap,
      cell: ({ audience }) => t(`audience.${audience}`),
    },
    {
      key: 'site',
      header: t('field.site'),
      className: nowrap,
      cell: ({ siteName }) => siteName,
    },
    {
      key: 'period',
      header: t('field.period'),
      className: nowrap,
      cell: ({ startAt, endAt }) =>
        t('period', { start: startAt.slice(0, 16), end: endAt.slice(0, 16) }),
    },
    {
      key: 'sortOrder',
      header: t('field.sortOrder'),
      align: 'center',
      className: nowrap,
      cell: ({ sortOrder }) => sortOrder,
    },
    ...(canEdit
      ? [
          {
            key: 'actions',
            header: t('field.actions'),
            align: 'center' as const,
            className: nowrap,
            cell: (display: DisplayResponse) => <VisibilityButton display={display} size="sm" />,
          },
        ]
      : []),
  ];
}

export function DisplayTable({ rows, canEdit, className }: DisplayTableProps) {
  const { t } = useTranslation('display');
  const { search } = useLocation();
  return (
    <DataTable
      rowLink
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, search, canEdit)}
      rows={rows}
      rowKey={({ displayId }) => displayId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
