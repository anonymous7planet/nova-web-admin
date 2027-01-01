/** 회원 상태 이력 (최근 것부터). 고치거나 지울 수 없다 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { useStatusHistory } from '../hooks/useMembers';

export function StatusHistoryCard({ userUuid }: { userUuid: string }) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  const { data, error, refetch } = useStatusHistory(userUuid);
  const statusName = (status: string) => t(`status.${status}`, { defaultValue: status });

  return (
    <Card as="section" title={t('tabs.history')}>
      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : !data ? (
        <SkeletonArea>
          <SkeletonText lines={3} />
        </SkeletonArea>
      ) : data.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      ) : (
        <ul className="flex flex-col gap-3 text-sm break-words">
          {data.map(({ changedAt, from, to, reason, actorLoginId }) => (
            <li key={`${changedAt} ${to}`} className="border-b pb-3 last:border-0 last:pb-0">
              <p className="font-medium">
                {from ? `${statusName(from)} → ${statusName(to)}` : statusName(to)}
              </p>
              <p className="text-muted-foreground">
                {f.dateTime(changedAt)} · {actorLoginId ?? t('history.auto')}
              </p>
              {reason && <p className="whitespace-pre-line">{reason}</p>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
