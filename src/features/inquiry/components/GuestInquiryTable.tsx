/**
 * 비회원 문의 목록 표. 제목을 누르면 상세로 간다.
 *
 * @example <GuestInquiryTable rows={page?.content} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { GuestInquiryListItem } from '../model/types';
import { InquiryStatusBadges } from './InquiryStatusBadges';

export interface GuestInquiryTableProps {
  /** 받는 중이면 undefined */
  rows: GuestInquiryListItem[] | undefined;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'inquiry'>,
  f: ReturnType<typeof useFormatter>,
  listSearch: string,
): DataTableColumn<GuestInquiryListItem>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'inquiryNo',
      header: t('field.inquiryNo'),
      className: nowrap,
      cell: ({ inquiryNo }) => inquiryNo,
    },
    {
      key: 'status',
      align: 'center',
      header: t('field.status'),
      className: nowrap,
      cell: ({ status, overdue }) => <InquiryStatusBadges status={status} overdue={overdue} />,
    },
    {
      key: 'category',
      header: t('field.category'),
      className: nowrap,
      cell: ({ category }) => t(`guest.category.${category}`),
    },
    {
      key: 'title',
      header: t('field.title'),
      className: 'w-full min-w-56 break-words',
      cell: ({ inquiryId, title }) => (
        <Link
          to={`/guest-inquiries/${inquiryId}`}
          state={{ listSearch }}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {title}
        </Link>
      ),
    },
    {
      key: 'name',
      header: t('field.name'),
      className: 'min-w-24',
      cell: ({ name }) => name,
    },
    {
      key: 'inquiredAt',
      header: t('field.inquiredAt'),
      className: nowrap,
      cell: ({ inquiredAt }) => f.dateTime(inquiredAt),
    },
    {
      key: 'answeredAt',
      header: t('field.answeredAt'),
      className: nowrap,
      cell: ({ answeredAt }) => f.dateTime(answeredAt) || t('none'),
    },
  ];
}

export function GuestInquiryTable({ rows, className }: GuestInquiryTableProps) {
  const { t } = useTranslation('inquiry');
  const f = useFormatter();
  const { search } = useLocation();
  return (
    <DataTable
      rowLink
      caption={t('guest.list')}
      hideCaption
      columns={columnsOf(t, f, search)}
      rows={rows}
      rowKey={({ inquiryId }) => inquiryId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
