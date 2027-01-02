/**
 * 매칭 통계 화면 (`/matching-statistics`, 로그인한 모든 관리자)
 *
 * 기간은 현황, 비율별 결과, 추이에 함께 쓰이고 주소(`?days=`)에 남는다.
 */
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_STATISTICS_DAYS,
  MatchingCompare,
  MatchingSummary,
  MatchingTrend,
  MatchingWeightResults,
  STATISTICS_DAYS,
  STATISTICS_SERVICES,
  toStatisticsDays,
} from '@/features/statistics';
import { useListParams } from '@/shared/hooks/useListParams';
import { Select } from '@/shared/ui/Select';

const QUERY_DEFAULTS: { days: number; service: string } = {
  days: DEFAULT_STATISTICS_DAYS,
  service: '',
};

export default function MatchingStatisticsPage() {
  const { t } = useTranslation('statistics');
  const { params, set } = useListParams(QUERY_DEFAULTS);
  const days = toStatisticsDays(params.days);
  // 없으면 비교
  const service = STATISTICS_SERVICES.find((value) => value === params.service);

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('matching.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('matching.description')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            aria-label={t('matching.view.label')}
            options={['', ...STATISTICS_SERVICES].map((value) => ({
              value,
              label: t(`matching.view.${value || 'ALL'}`),
            }))}
            value={service ?? ''}
            onChange={(event) => set({ service: event.target.value })}
          />
          <Select
            aria-label={t('trend.days')}
            options={STATISTICS_DAYS.map((value) => ({
              value: String(value),
              label: t('trend.lastDays', { value }),
            }))}
            value={String(days)}
            onChange={(event) => set({ days: toStatisticsDays(Number(event.target.value)) })}
          />
        </div>
      </div>
      {service ? (
        <MatchingSummary days={days} service={service} />
      ) : (
        <MatchingCompare days={days} />
      )}
      <MatchingWeightResults days={days} service={service} />
      <MatchingTrend days={days} service={service} />
    </div>
  );
}
