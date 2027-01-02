/**
 * 매칭 현황: 자동 소개·열람률·요청률·수락률, 수동 소개의 수와 비율, 친구 요청 결과, 점수 구간별 결과
 *
 * @example <MatchingSummary days={30} />
 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { DataTable } from '@/shared/ui/DataTable';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useMatchingSummary } from '../hooks/useStatistics';
import type { StatisticsDays } from '../model/chart';
import type { StatisticsService } from '../model/types';
import { FRIEND_REQUEST_RESULTS } from '../model/types';
import { CountBars } from './CountBars';

export function MatchingSummary({
  days,
  service,
}: {
  days: StatisticsDays;
  service?: StatisticsService;
}) {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  const { data, error, refetch, isPlaceholderData } = useMatchingSummary(days, service);

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) {
    return (
      <SkeletonArea>
        <Skeleton className="h-72" />
      </SkeletonArea>
    );
  }

  const { recommendations, manualRecommendations: manual, friendRequests, scores } = data;
  const cases = (value: number) => t('matching.cases', { value: f.number(value) });
  // 계산할 기록이 없으면(null) 0% 로 보이지 않게 한다
  const rate = (value: number | null) =>
    value === null
      ? t('matching.noRate')
      : `${f.number(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  /** 소개한 수 대비 비율을 붙인다. 소개가 없으면 수만 */
  const withRatio = (value: number, total: number) =>
    total ? `${cases(value)} (${f.percent(value / total)})` : cases(value);

  const tiles = [
    {
      key: 'recommendations',
      value: cases(recommendations.total),
      hint: t('matching.tiles.recommendationsHint'),
    },
    {
      key: 'viewRate',
      value: rate(recommendations.viewRate),
      hint: t('matching.tiles.viewRateHint', { value: f.number(recommendations.viewed) }),
    },
    {
      key: 'requestRate',
      value: rate(recommendations.requestRate),
      hint: t('matching.tiles.requestRateHint', { value: f.number(recommendations.requested) }),
    },
    {
      key: 'acceptanceRate',
      value: rate(friendRequests.acceptanceRate),
      hint: t('matching.tiles.acceptanceRateHint'),
    },
  ] as const;
  const manualTiles =
    manual &&
    ([
      {
        key: 'recommendations',
        value: cases(manual.total),
        hint: t('matching.manual.recommendationsHint'),
      },
      {
        key: 'viewRate',
        value: rate(manual.viewRate),
        hint: t('matching.manual.viewRateHint', { value: f.number(manual.viewed) }),
      },
      {
        key: 'requestRate',
        value: rate(manual.requestRate),
        hint: t('matching.manual.requestRateHint', { value: f.number(manual.requested) }),
      },
    ] as const);

  return (
    <div
      className={cn('flex flex-col gap-4', isPlaceholderData && 'opacity-50')}
      aria-busy={isPlaceholderData}
    >
      <dl aria-label={t('matching.tiles.label')} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ key, value, hint }) => (
          <Card key={key}>
            <dt className="text-sm text-muted-foreground">{t(`matching.tiles.${key}`)}</dt>
            <dd className="mt-1 text-2xl font-semibold">{value}</dd>
            <dd className="mt-1 text-sm text-muted-foreground">{hint}</dd>
          </Card>
        ))}
      </dl>
      {manualTiles && (
        <dl
          aria-label={t('matching.manual.label')}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {manualTiles.map(({ key, value, hint }) => (
            <Card key={key}>
              <dt className="text-sm text-muted-foreground">{t(`matching.manual.${key}`)}</dt>
              <dd className="mt-1 text-2xl font-semibold">{value}</dd>
              <dd className="mt-1 text-sm text-muted-foreground">{hint}</dd>
            </Card>
          ))}
        </dl>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <CountBars
          title={t('matching.results.title')}
          description={t('matching.results.description', { value: f.number(friendRequests.total) })}
          counts={FRIEND_REQUEST_RESULTS.map((code) => ({ code, count: friendRequests[code] }))}
          labelOf={(code) => t(`matching.results.${code}`)}
          unit={{ name: t('matching.requests'), format: cases }}
        />
        <Card
          as="section"
          title={t('matching.scores.title')}
          description={t('matching.scores.description')}
        >
          <DataTable
            caption={t('matching.scores.title')}
            hideCaption
            columns={[
              {
                key: 'score',
                header: t('matching.scores.score'),
                className: 'whitespace-nowrap',
                cell: ({ from, to }) => t('matching.scores.range', { from, to }),
              },
              {
                key: 'recommendations',
                header: t('matching.recommendations'),
                align: 'right',
                className: 'whitespace-nowrap',
                cell: (row) => cases(row.recommendations),
              },
              {
                key: 'requests',
                header: t('matching.requests'),
                align: 'right',
                className: 'whitespace-nowrap',
                cell: (row) => withRatio(row.requests, row.recommendations),
              },
              {
                key: 'friends',
                header: t('matching.friends'),
                align: 'right',
                className: 'whitespace-nowrap',
                cell: (row) => withRatio(row.friends, row.recommendations),
              },
            ]}
            // 높은 점수부터
            rows={scores.toReversed()}
            rowKey={({ from }) => from}
          />
        </Card>
      </div>
    </div>
  );
}
