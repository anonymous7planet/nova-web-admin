/**
 * 문의 목록 표. 제목을 누르면 상세로 간다.
 *
 * @example <InquiryTable rows={page?.content} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { InquiryListItem } from '../model/types';
import { InquiryStatusBadges } from './InquiryStatusBadges';

export interface InquiryTableProps {
  /** 받는 중이면 undefined */
  rows: InquiryListItem[] | undefined;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'inquiry'>,
  f: ReturnType<typeof useFormatter>,
  nicknameOf: ReturnType<typeof useNickname>,
  listSearch: string,
): DataTableColumn<InquiryListItem>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'inquiryId',
      header: t('field.inquiryId'),
      className: nowrap,
      cell: ({ inquiry }) => inquiry.inquiryId,
    },
    {
      key: 'status',
      align: 'center',
      header: t('field.status'),
      className: nowrap,
      cell: ({ inquiry, overdue }) => (
        <InquiryStatusBadges status={inquiry.status} overdue={overdue} />
      ),
    },
    {
      key: 'category',
      header: t('field.category'),
      className: nowrap,
      cell: ({ inquiry }) => t(`category.${inquiry.category}`),
    },
    {
      key: 'title',
      header: t('field.title'),
      className: 'w-full min-w-56 break-words',
      cell: ({ inquiry }) => (
        <Link
          to={`/inquiries/${inquiry.inquiryId}`}
          state={{ listSearch }}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {inquiry.title}
        </Link>
      ),
    },
    {
      key: 'member',
      header: t('field.member'),
      className: 'min-w-32',
      cell: ({ member }) => nicknameOf(member.nickname),
    },
    {
      key: 'inquiredAt',
      header: t('field.inquiredAt'),
      className: nowrap,
      cell: ({ inquiry }) => f.dateTime(inquiry.inquiredAt),
    },
    {
      key: 'answeredAt',
      header: t('field.answeredAt'),
      className: nowrap,
      cell: ({ inquiry }) => f.dateTime(inquiry.answeredAt) || t('none'),
    },
  ];
}

export function InquiryTable({ rows, className }: InquiryTableProps) {
  const { t } = useTranslation('inquiry');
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
      rowKey={({ inquiry }) => inquiry.inquiryId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
