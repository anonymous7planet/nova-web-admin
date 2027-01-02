/**
 * 심사 통계 화면 (`/review-statistics`, 로그인한 모든 관리자)
 *
 * 기간은 심사 통계에만 쓰이고 주소(`?days=`)에 남는다.
 */
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_STATISTICS_DAYS,
  FriendStatistics,
  ReviewResults,
  STATISTICS_DAYS,
  toStatisticsDays,
} from '@/features/statistics';
import { useListParams } from '@/shared/hooks/useListParams';
import { Select } from '@/shared/ui/Select';

const QUERY_DEFAULTS: { days: number } = { days: DEFAULT_STATISTICS_DAYS };

export default function ReviewStatisticsPage() {
  const { t } = useTranslation('statistics');
  const { params, set } = useListParams(QUERY_DEFAULTS);
  const days = toStatisticsDays(params.days);

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('reviews.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('reviews.description')}</p>
        </div>
        <div>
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
      <ReviewResults days={days} />
      <FriendStatistics />
    </div>
  );
}
