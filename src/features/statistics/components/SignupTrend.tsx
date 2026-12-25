/**
 * 일별 가입 추이 카드 (막대그래프 + 표)
 *
 * 막대 위에 마우스를 올리거나 누르면 날짜와 가입자 수가 보인다. 같은 값은 "표로 보기" 에도 있다.
 *
 * @example <SignupTrend days={days} onDaysChange={setDays} />
 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { DataTable } from '@/shared/ui/DataTable';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Select } from '@/shared/ui/Select';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { downloadCsv } from '@/shared/utils/file';
import { useDailySignups } from '../hooks/useStatistics';
import { STATISTICS_DAYS, toStatisticsDays, type StatisticsDays } from '../model/chart';
import { CsvButton } from './CsvButton';
import { DailyBarChart } from './DailyBarChart';

export interface SignupTrendProps {
  days: StatisticsDays;
  onDaysChange: (days: StatisticsDays) => void;
}

export function SignupTrend({ days, onDaysChange }: SignupTrendProps) {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  const { data, error, refetch, isFetching, isPlaceholderData } = useDailySignups(days);

  const people = (count: number) => t('people', { value: f.number(count) });

  /** 화면에 받은 값을 그대로 저장한다 (오래된 날부터) */
  const saveCsv = () => {
    if (!data?.length) return;
    downloadCsv(
      [[t('trend.date'), t('trend.count')], ...data.map(({ date, count }) => [date, count])],
      `signups-${data.length}days-${data.at(-1)!.date}.csv`,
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
    const total = data.reduce((sum, { count }) => sum + count, 0);
    return (
      <div className={cn(isPlaceholderData && 'opacity-50')} aria-busy={isPlaceholderData}>
        <p className="text-lg font-semibold">
          {t('trend.total', { days: data.length, value: f.number(total) })}
        </p>
        <DailyBarChart data={data} formatCount={people} testId="signup-chart" />
        <details className="mt-3 text-sm">
          <summary className="w-fit cursor-pointer py-2 text-muted-foreground">
            {t('trend.table')}
          </summary>
          <div className="max-h-80 overflow-y-auto">
            <DataTable
              caption={t('trend.title')}
              hideCaption
              columns={[
                { key: 'date', header: t('trend.date'), cell: ({ date }) => date },
                {
                  key: 'count',
                  header: t('trend.count'),
                  align: 'right',
                  cell: ({ count }) => people(count),
                },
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
      title={t('trend.title')}
      description={t('trend.description')}
      actions={
        <Select
          aria-label={t('trend.days')}
          options={STATISTICS_DAYS.map((value) => ({
            value: String(value),
            label: t('trend.lastDays', { value }),
          }))}
          value={String(days)}
          onChange={(event) => onDaysChange(toStatisticsDays(Number(event.target.value)))}
        />
      }
    >
      {content()}
      <CsvButton disabled={isFetching || !!error || !data?.length} onClick={saveCsv} />
    </Card>
  );
}
