/** 심사 결과(기간)와 친구찾기 회원(최근 30일) 통계 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Rows } from '@/shared/ui/Rows';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useFriendStatistics, useReviewStatistics } from '../hooks/useStatistics';
import type { StatisticsDays } from '../model/chart';
import type { MaskedCount } from '../model/types';
import { useMaskedCount } from './maskedText';

const loading = (
  <SkeletonArea>
    <Skeleton className="h-48" />
  </SkeletonArea>
);

export function ReviewResults({ days }: { days: StatisticsDays }) {
  const { t } = useTranslation('statistics');
  const { t: tm } = useTranslation('member');
  const f = useFormatter();
  const count = useMaskedCount();
  const { data, error, refetch, isPlaceholderData } = useReviewStatistics(days);

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) return loading;

  const number = (value: number) =>
    f.number(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className={cn('grid gap-4 lg:grid-cols-3', isPlaceholderData && 'opacity-50')}>
      {data.map((row) => (
        <Card key={row.stage} as="section" title={t(`reviews.${row.stage}`)}>
          <Rows
            items={[
              [t('reviews.approved'), count(row.approved, 'matching.cases')],
              [t('reviews.rejected'), count(row.rejected, 'matching.cases')],
              [
                t('reviews.approvalRate'),
                row.approvalRate === null ? t('reviews.few') : `${number(row.approvalRate)}%`,
              ],
              [
                t('reviews.averageHours'),
                row.averageHours === null
                  ? t('reviews.few')
                  : t('reviews.hours', { value: number(row.averageHours) }),
              ],
              [t('approvals.waiting'), count(row.waiting, 'matching.cases')],
              [t('reviews.overdue'), count(row.overdue, 'matching.cases')],
              [
                t('reviews.categories'),
                row.rejectCategories
                  .filter((item) => item.count !== 0)
                  .map(
                    (item) =>
                      `${tm(`reject.categories.${item.code}`)} ${count(item.count, 'matching.cases')}`,
                  )
                  .join(', '),
                'long',
              ],
            ]}
          />
        </Card>
      ))}
    </div>
  );
}

export function FriendStatistics() {
  const { t } = useTranslation('statistics');
  const { t: tc } = useTranslation();
  const count = useMaskedCount();
  const { data, error, refetch } = useFriendStatistics();

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) return loading;

  const list = (items: readonly MaskedCount[], labelOf: (code: string) => string) =>
    items.map((item) => `${labelOf(item.code)} ${count(item.count)}`).join(', ');

  return (
    <Card as="section" title={t('friend.title')} description={t('friend.description')}>
      <Rows
        items={[
          [t('friend.active'), count(data.activeMembers)],
          [t('friend.inactiveEnded'), count(data.inactiveEnded)],
          [t('group.genders'), list(data.genders, (code) => tc(`code.gender.${code}`)), 'long'],
          [t('group.ageGroups'), list(data.ageGroups, (code) => t(`age.${code}`)), 'long'],
        ]}
      />
    </Card>
  );
}
