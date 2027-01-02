/**
 * 소개 점수 비율별 매칭 결과 카드. 비율을 바꾸기 전과 후를 비교한다 (최근 비율부터).
 *
 * @example <MatchingWeightResults days={30} />
 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { DataTable } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { cn } from '@/shared/utils/cn';
import { MATCHING_WEIGHT_FIELDS } from '@/shared/utils/matchingWeight';
import { useMatchingWeightResults } from '../hooks/useStatistics';
import type { StatisticsDays } from '../model/chart';
import type { StatisticsService } from '../model/types';

export function MatchingWeightResults({
  days,
  service,
}: {
  days: StatisticsDays;
  service?: StatisticsService;
}) {
  const { t } = useTranslation('statistics');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { data, error, refetch, isPlaceholderData } = useMatchingWeightResults(days, service);

  const cases = (value: number) => t('matching.cases', { value: f.number(value) });
  /** 수가 적으면 비율만으로 판단하기 어려워 항상 함께 보여 준다 */
  const withRate = (value: number, rate: number | null) =>
    rate === null ? cases(value) : `${cases(value)} (${f.percent(rate / 100, 1)})`;
  const numeric = { align: 'right', className: 'whitespace-nowrap' } as const;

  return (
    <Card
      as="section"
      title={t('matching.weights.title')}
      description={t('matching.weights.description')}
    >
      {error && !data ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className={cn(isPlaceholderData && 'opacity-50')} aria-busy={isPlaceholderData}>
          <DataTable
            caption={t('matching.weights.title')}
            hideCaption
            loadingRows={2}
            columns={[
              {
                key: 'weight',
                header: t('matching.weights.weight'),
                className: 'w-full min-w-56',
                cell: ({ weight }) =>
                  MATCHING_WEIGHT_FIELDS.map(
                    (field) => `${tc(`code.matchingWeight.${field}`)} ${weight[field]}`,
                  ).join(' · '),
              },
              {
                key: 'startedAt',
                header: t('matching.weights.startedAt'),
                className: 'whitespace-nowrap',
                cell: ({ weight }) => f.dateTime(weight.startedAt),
              },
              {
                key: 'recommendations',
                header: t('matching.recommendations'),
                ...numeric,
                cell: (row) => cases(row.recommendations),
              },
              {
                key: 'viewed',
                header: t('matching.weights.viewed'),
                ...numeric,
                cell: (row) => withRate(row.viewed, row.viewRate),
              },
              {
                key: 'requests',
                header: t('matching.requests'),
                ...numeric,
                cell: (row) => withRate(row.requests, row.requestRate),
              },
              {
                key: 'friends',
                header: t('matching.friends'),
                ...numeric,
                cell: (row) => withRate(row.friends, row.friendRate),
              },
            ]}
            rows={data}
            isLoading={!data}
            rowKey={({ weight }) => weight.weightId}
            empty={<EmptyState message={t('matching.weights.empty')} />}
          />
        </div>
      )}
    </Card>
  );
}
