/**
 * 일별 매칭 추이 카드. 수의 크기가 서로 달라서 소개·요청·친구를 따로 그린다.
 *
 * @example <MatchingTrend days={30} />
 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { DataTable } from '@/shared/ui/DataTable';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { downloadCsv } from '@/shared/utils/file';
import { useDailyMatching } from '../hooks/useStatistics';
import type { StatisticsDays } from '../model/chart';
import type { StatisticsService } from '../model/types';
import type { DailyMatchingResponse } from '../model/types';
import { CsvButton } from './CsvButton';
import { DailyBarChart } from './DailyBarChart';

const MEASURES = ['recommendations', 'requests', 'friends'] as const;

export function MatchingTrend({
  days,
  service,
}: {
  days: StatisticsDays;
  service?: StatisticsService;
}) {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  const { data, error, refetch, isFetching, isPlaceholderData } = useDailyMatching(days, service);
  const cases = (value: number) => t('matching.cases', { value: f.number(value) });

  /** 화면에 받은 값을 그대로 저장한다 (오래된 날부터) */
  const saveCsv = () => {
    if (!data?.length) return;
    downloadCsv(
      [
        [t('trend.date'), ...MEASURES.map((measure) => t(`matching.${measure}`))],
        ...data.map((day) => [day.date, ...MEASURES.map((measure) => day[measure])]),
      ],
      `matching-${data.length}days-${data.at(-1)!.date}.csv`,
    );
  };

  const content = () => {
    if (error && !data) {
      return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    }
    if (!data) {
      return (
        <SkeletonArea>
          <Skeleton className="h-64" />
        </SkeletonArea>
      );
    }
    return (
      <div className={cn(isPlaceholderData && 'opacity-50')} aria-busy={isPlaceholderData}>
        <div className="grid gap-6 lg:grid-cols-3">
          {MEASURES.map((measure) => (
            <div key={measure} className="min-w-0">
              <h3 className="text-sm text-muted-foreground">{t(`matching.${measure}`)}</h3>
              <p className="text-lg font-semibold">
                {cases(data.reduce((sum, day) => sum + day[measure], 0))}
              </p>
              <DailyBarChart
                data={data.map((day) => ({ date: day.date, count: day[measure] }))}
                formatCount={cases}
                testId={`matching-${measure}`}
              />
            </div>
          ))}
        </div>
        <details className="mt-3 text-sm">
          <summary className="w-fit cursor-pointer py-2 text-muted-foreground">
            {t('trend.table')}
          </summary>
          <div className="max-h-80 overflow-y-auto">
            <DataTable
              caption={t('matching.trend.title')}
              hideCaption
              columns={[
                {
                  key: 'date',
                  header: t('trend.date'),
                  className: 'whitespace-nowrap',
                  cell: ({ date }: DailyMatchingResponse) => date,
                },
                ...MEASURES.map((measure) => ({
                  key: measure,
                  header: t(`matching.${measure}`),
                  align: 'right' as const,
                  cell: (day: DailyMatchingResponse) => cases(day[measure]),
                })),
              ]}
              // 최근 날짜부터
              rows={data.toReversed()}
              rowKey={({ date }) => date}
            />
          </div>
        </details>
      </div>
    );
  };

  return (
    <Card
      as="section"
      title={t('matching.trend.title')}
      description={t('matching.trend.description')}
    >
      {content()}
      <CsvButton disabled={isFetching || !!error || !data?.length} onClick={saveCsv} />
    </Card>
  );
}
