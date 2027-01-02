/** 소개팅과 맞선의 매칭 지표를 나란히 비교한다 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { useMatchingSummary } from '../hooks/useStatistics';
import type { StatisticsDays } from '../model/chart';
import type { MatchingSummaryResponse } from '../model/types';
import { FRIEND_REQUEST_RESULTS, STATISTICS_SERVICES } from '../model/types';

export function MatchingCompare({ days }: { days: StatisticsDays }) {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  const date = useMatchingSummary(days, 'DATE');
  const match = useMatchingSummary(days, 'MATCH');
  const results = [date, match];

  const failed = results.find(({ error, data }) => error && !data);
  if (failed) {
    return (
      <ErrorState
        message={failed.error!.message}
        onRetry={() => results.forEach(({ refetch }) => void refetch())}
      />
    );
  }
  if (!date.data || !match.data) {
    return (
      <SkeletonArea>
        <Skeleton className="h-72" />
      </SkeletonArea>
    );
  }

  const columns = [date.data, match.data];
  const cases = (value: number) => t('matching.cases', { value: f.number(value) });
  const rate = (value: number | null) =>
    value === null
      ? t('matching.noRate')
      : `${f.number(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  const rows: [string, (data: MatchingSummaryResponse) => string][] = [
    [t('matching.tiles.recommendations'), (d) => cases(d.recommendations.total)],
    [t('matching.tiles.viewRate'), (d) => rate(d.recommendations.viewRate)],
    [t('matching.tiles.requestRate'), (d) => rate(d.recommendations.requestRate)],
    [t('matching.tiles.acceptanceRate'), (d) => rate(d.friendRequests.acceptanceRate)],
    ...FRIEND_REQUEST_RESULTS.map((key): [string, (data: MatchingSummaryResponse) => string] => [
      `${t('matching.requests')} · ${t(`matching.results.${key}`)}`,
      (d) => cases(d.friendRequests[key]),
    ]),
  ];

  return (
    <Card as="section" title={t('matching.compare.title')}>
      <table className="w-full text-sm">
        <caption className="sr-only">{t('matching.compare.title')}</caption>
        <thead>
          <tr className="text-muted-foreground">
            <th scope="col" className="py-2 pr-2 text-left font-normal">
              {t('group.item')}
            </th>
            {STATISTICS_SERVICES.map((service) => (
              <th key={service} scope="col" className="px-2 py-2 text-right font-medium">
                {t(`memberTypes.${service}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-t border-border">
              <th scope="row" className="py-2 pr-2 text-left font-normal">
                {label}
              </th>
              {columns.map((data, index) => (
                <td
                  key={STATISTICS_SERVICES[index]}
                  className="px-2 py-2 text-right whitespace-nowrap tabular-nums"
                >
                  {value(data)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
