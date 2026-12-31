/**
 * 소개 점수 비율 화면 (`/matching-weights`, 매니저 이상)
 *
 * 회원을 소개할 때 관심사·나이·사는 곳·생활 습관을 얼마나 볼지 보여 주고 바꾼다. 변경 권한이 없으면 조회만 된다.
 */
import { useTranslation } from 'react-i18next';
import {
  MatchingWeightForm,
  MatchingWeightView,
  useMatchingWeight,
} from '@/features/matching-weight';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function MatchingWeightPage() {
  const { t } = useTranslation('matchingWeight');
  const f = useFormatter();
  const canEdit = usePermission('matchingWeight:edit');
  const { data, error, refetch } = useMatchingWeight();

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t(canEdit ? 'description' : 'readOnly')}
        </p>
      </div>
      {data ? (
        <Card
          as="section"
          title={t('current')}
          description={t('startedAt', { value: f.dateTime(data.startedAt) })}
        >
          {canEdit ? <MatchingWeightForm weight={data} /> : <MatchingWeightView weight={data} />}
          <ul className="mt-6 list-disc pl-5 text-sm text-muted-foreground">
            <li>{t('guide.lifestyle')}</li>
            <li>{t('guide.zero')}</li>
            <li>{t('guide.survey')}</li>
          </ul>
        </Card>
      ) : error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <Card>
          <SkeletonArea>
            <SkeletonText lines={6} />
          </SkeletonArea>
        </Card>
      )}
    </div>
  );
}
