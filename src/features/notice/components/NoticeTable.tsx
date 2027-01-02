/**
 * 공지사항 목록 표. 제목을 누르면 상세로 간다.
 *
 * @example <NoticeTable rows={page?.content} canEdit={canEdit} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { Badge } from '@/shared/ui/Badge';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { NoticeResponse } from '../model/types';
import { NoticeStatusBadge } from './NoticeStatusBadge';
import { VisibilityButton } from './VisibilityButton';

export interface NoticeTableProps {
  /** 받는 중이면 undefined */
  rows: NoticeResponse[] | undefined;
  /** 공개·숨기기 버튼을 보여 줄지 */
  canEdit: boolean;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'notice'>,
  listSearch: string,
  canEdit: boolean,
): DataTableColumn<NoticeResponse>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'noticeId',
      header: t('field.noticeId'),
      className: nowrap,
      cell: ({ noticeId }) => noticeId,
    },
    {
      key: 'status',
      align: 'center',
      header: t('field.status'),
      className: nowrap,
      cell: ({ status }) => <NoticeStatusBadge status={status} />,
    },
    {
      key: 'title',
      header: t('field.titleText'),
      className: 'w-full min-w-56',
      cell: ({ noticeId, title, pinned }) => (
        <span className="flex items-center gap-2">
          {pinned && <Badge variant="primary">{t('pinned')}</Badge>}
          <Link
            to={`/notices/${noticeId}`}
            state={{ listSearch }}
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            {title}
          </Link>
        </span>
      ),
    },
    {
      key: 'site',
      header: t('field.site'),
      className: nowrap,
      cell: ({ siteName }) => siteName,
    },
    {
      key: 'publishAt',
      header: t('field.publishAt'),
      className: nowrap,
      cell: ({ publishAt }) => publishAt.slice(0, 16),
    },
    ...(canEdit
      ? [
          {
            key: 'actions',
            header: t('field.actions'),
            align: 'center' as const,
            className: nowrap,
            cell: (notice: NoticeResponse) => <VisibilityButton notice={notice} size="sm" />,
          },
        ]
      : []),
  ];
}

export function NoticeTable({ rows, canEdit, className }: NoticeTableProps) {
  const { t } = useTranslation('notice');
  const { search } = useLocation();
  return (
    <DataTable
      rowLink
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, search, canEdit)}
      rows={rows}
      rowKey={({ noticeId }) => noticeId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
