/**
 * 수동 매칭 후보 표. 점수와 근거를 보고 바로 소개할 수 있다.
 *
 * @example <CandidateTable member={{ userUuid, nickname }} rows={page?.content} />
 */
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Badge } from '@/shared/ui/Badge';
import { DataTable, type DataTableColumn } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { MATCHING_WEIGHT_FIELDS } from '@/shared/utils/matchingWeight';
import { MIN_SURVEY_COUNT, type MatchingCandidate } from '../model/types';
import { IntroduceButton, type IntroduceButtonProps } from './IntroduceButton';

export interface CandidateTableProps {
  /** 먼저 고른 회원 */
  member: IntroduceButtonProps['member'];
  /** 받는 중이면 undefined */
  rows: MatchingCandidate[] | undefined;
  className?: string;
}

/** 열 정의 (컴포넌트 밖에 둬서 그릴 때마다 새 컴포넌트가 생기지 않게) */
function columnsOf(
  t: TFunction<'manualMatching'>,
  tc: TFunction,
  member: CandidateTableProps['member'],
): DataTableColumn<MatchingCandidate>[] {
  const nowrap = 'whitespace-nowrap';
  const none = t('none');
  return [
    {
      key: 'nickname',
      header: t('field.nickname'),
      className: 'w-full min-w-36',
      cell: ({ userUuid, nickname, introduced }) => (
        <span className="flex flex-wrap items-center gap-2">
          <Link
            to={`/members/${userUuid}`}
            className="font-medium break-all text-primary underline-offset-2 hover:underline"
          >
            {nickname}
          </Link>
          {introduced && <Badge variant="neutral">{t('alreadyIntroduced')}</Badge>}
        </span>
      ),
    },
    {
      key: 'age',
      header: t('field.age'),
      align: 'center',
      className: nowrap,
      cell: ({ age }) => (age === null ? none : t('age', { value: age })),
    },
    {
      key: 'city',
      header: t('field.city'),
      className: nowrap,
      cell: ({ city }) => city ?? none,
    },
    {
      key: 'total',
      header: t('field.total'),
      align: 'center',
      className: nowrap,
      cell: ({ score }) => <strong>{t('point', { value: score.total })}</strong>,
    },
    ...MATCHING_WEIGHT_FIELDS.map((field) => ({
      key: `score-${field}`,
      header: t('scoreOf', { name: tc(`code.matchingWeight.${field}`) }),
      align: 'center' as const,
      className: nowrap,
      cell: ({ score }: MatchingCandidate) => score[field],
    })),
    {
      key: 'survey',
      header: t('scoreOf', { name: t('field.survey') }),
      align: 'center',
      className: nowrap,
      cell: ({ score: { survey, surveyCount } }) => (
        <>
          {surveyCount === 0 ? none : survey}
          <span className="block text-xs text-muted-foreground">
            {t(surveyCount < MIN_SURVEY_COUNT ? 'surveyExcluded' : 'surveyCount', {
              value: surveyCount,
            })}
          </span>
        </>
      ),
    },
    {
      key: 'actions',
      header: t('field.actions'),
      align: 'center',
      className: nowrap,
      cell: (candidate) => <IntroduceButton member={member} candidate={candidate} />,
    },
  ];
}

export function CandidateTable({ member, rows, className }: CandidateTableProps) {
  const { t } = useTranslation('manualMatching');
  const { t: tc } = useTranslation();
  return (
    <DataTable
      caption={t('candidates.list')}
      hideCaption
      columns={columnsOf(t, tc, member)}
      rows={rows}
      rowKey={({ userUuid }) => userUuid}
      empty={<EmptyState message={t('candidates.empty')} />}
      className={className}
    />
  );
}
