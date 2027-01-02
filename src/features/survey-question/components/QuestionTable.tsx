/**
 * 설문 문항 목록 표. 질문을 누르면 상세로 간다.
 *
 * @example <QuestionTable rows={page?.content} canEdit={canEdit} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import type { SurveyQuestion } from '../model/types';
import { OrderButton } from './OrderButton';
import { QuestionStatusBadge } from './QuestionStatusBadge';
import { VisibilityButton } from './VisibilityButton';

export interface QuestionTableProps {
  /** 받는 중이면 undefined */
  rows: SurveyQuestion[] | undefined;
  /** 순서 변경, 공개·숨기기 버튼을 보여 줄지 */
  canEdit: boolean;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'surveyQuestion'>,
  listSearch: string,
  canEdit: boolean,
): DataTableColumn<SurveyQuestion>[] {
  const nowrap = 'whitespace-nowrap';
  return [
    {
      key: 'sortOrder',
      header: t('field.sortOrder'),
      align: 'center',
      className: nowrap,
      cell: ({ sortOrder }) => sortOrder,
    },
    {
      key: 'visible',
      align: 'center',
      header: t('field.visible'),
      className: nowrap,
      cell: ({ visible }) => <QuestionStatusBadge visible={visible} />,
    },
    {
      key: 'category',
      header: t('field.category'),
      className: nowrap,
      cell: ({ categoryName }) => categoryName,
    },
    {
      key: 'question',
      header: t('field.question'),
      className: 'w-full min-w-56',
      cell: ({ questionId, question }) => (
        <Link
          to={`/survey-questions/${questionId}`}
          state={{ listSearch }}
          className="font-medium text-primary underline-offset-2 hover:underline"
        >
          {question}
        </Link>
      ),
    },
    {
      key: 'type',
      header: t('field.type'),
      className: nowrap,
      cell: ({ type }) => t(`type.${type}`),
    },
    {
      key: 'importance',
      header: t('field.importance'),
      className: nowrap,
      cell: ({ type, importance }) =>
        type === 'TEXT' ? '-' : t(`importance.${importance as 1 | 2 | 3}`),
    },
    {
      key: 'compare',
      header: t('field.compare'),
      className: nowrap,
      cell: ({ type, compare }) => (type === 'TEXT' ? '-' : t(`compare.${compare}`)),
    },
    {
      key: 'answered',
      header: t('field.answered'),
      className: nowrap,
      cell: ({ answered }) => t(`answered.${answered}`),
    },
    ...(canEdit
      ? [
          {
            key: 'actions',
            header: t('field.actions'),
            align: 'center' as const,
            className: nowrap,
            cell: (question: SurveyQuestion) => (
              <div className="flex justify-center gap-2">
                <OrderButton question={question} size="sm" />
                <VisibilityButton question={question} size="sm" />
              </div>
            ),
          },
        ]
      : []),
  ];
}

export function QuestionTable({ rows, canEdit, className }: QuestionTableProps) {
  const { t } = useTranslation('surveyQuestion');
  const { search } = useLocation();
  return (
    <DataTable
      rowLink
      caption={t('list')}
      hideCaption
      columns={columnsOf(t, search, canEdit)}
      rows={rows}
      rowKey={({ questionId }) => questionId}
      empty={<EmptyState message={t('noResult')} />}
      className={className}
    />
  );
}
