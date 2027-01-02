/**
 * FAQ 목록 표. 질문을 누르면 상세로 간다.
 *
 * @example <FaqTable rows={page?.content} canEdit={canEdit} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { FaqResponse } from '../model/types';
import { FaqStatusBadge } from './FaqStatusBadge';
import { VisibilityButton } from './VisibilityButton';

export interface FaqTableProps {
  /** 받는 중이면 undefined */
  rows: FaqResponse[] | undefined;
  /** 공개·숨기기 버튼을 보여 줄지 */
  canEdit: boolean;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'faq'>,
  listSearch: string,
  canEdit: boolean,
): DataTableColumn<FaqResponse>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'faqId',
      header: t('field.faqId'),
      className: nowrap,
      cell: ({ faqId }) => faqId,
    },
    {
      key: 'visible',
      align: 'center',
      header: t('field.visible'),
      className: nowrap,
      cell: ({ visible }) => <FaqStatusBadge visible={visible} />,
    },
    {
      key: 'category',
      header: t('field.category'),
      className: nowrap,
      cell: ({ category }) => t(`category.${category}`),
    },
    {
      key: 'question',
      header: t('field.question'),
      className: 'w-full min-w-56',
      cell: ({ faqId, question }) => (
        <Link
          to={`/faqs/${faqId}`}
          state={{ listSearch }}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {question}
        </Link>
      ),
    },
    {
      key: 'site',
      header: t('field.site'),
      className: nowrap,
      cell: ({ siteName }) => siteName,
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
            cell: (faq: FaqResponse) => <VisibilityButton faq={faq} size="sm" />,
          },
        ]
      : []),
  ];
}

export function FaqTable({ rows, canEdit, className }: FaqTableProps) {
  const { t } = useTranslation('faq');
  const { search } = useLocation();
  return (
    <DataTable
      rowLink
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, search, canEdit)}
      rows={rows}
      rowKey={({ faqId }) => faqId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
