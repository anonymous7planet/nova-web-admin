/** 접속 기록: 날짜별 한 줄, 5일씩. 날짜를 누르면 그날의 기록을 창으로 본다 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Modal } from '@/shared/ui/Modal';
import { Pagination } from '@/shared/ui/Pagination';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';
import { useAccessDays, useAccessLogs } from '../hooks/useMembers';

export function AccessDaysCard({ userUuid }: { userUuid: string }) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  const [page, setPage] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const { data, error, refetch } = useAccessDays(userUuid, page);

  return (
    <Card as="section" title={t('tabs.access')}>
      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : !data ? (
        <SkeletonArea>
          <SkeletonText lines={5} />
        </SkeletonArea>
      ) : data.content.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('access.empty')}</p>
      ) : (
        <>
          <ul className="divide-y divide-border text-sm">
            {data.content.map((day) => (
              <li key={day.date}>
                <button
                  type="button"
                  className="flex w-full flex-wrap items-center justify-between gap-x-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => setDate(day.date)}
                >
                  <span className="font-medium text-primary">{f.date(day.date)}</span>
                  <span className="text-muted-foreground">
                    {t('access.summary', { count: day.count, last: f.dateTime(day.lastAt) })}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
      <Modal
        open={date !== null}
        onClose={() => setDate(null)}
        title={date ? t('access.detail', { date: f.date(date) }) : ''}
        fullOnPhone
      >
        {date && <AccessLogs userUuid={userUuid} date={date} />}
      </Modal>
    </Card>
  );
}

function AccessLogs({ userUuid, date }: { userUuid: string; date: string }) {
  const f = useFormatter();
  const { data, error, refetch } = useAccessLogs(userUuid, date);
  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!data) {
    return (
      <SkeletonArea>
        <SkeletonText lines={3} />
      </SkeletonArea>
    );
  }
  return (
    <ul className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto text-sm break-all">
      {/* 그날의 접속을 시간순으로 */}
      {[...data]
        .sort((a, b) => a.loggedAt.localeCompare(b.loggedAt))
        .map((log, index) => (
          <li key={index} className="border-b pb-3 last:border-0 last:pb-0">
            <p className="font-medium">{f.dateTime(log.loggedAt)}</p>
            <p className="text-muted-foreground">
              {[log.deviceType, log.appVersion, log.deviceId].filter(Boolean).join(' · ')}
            </p>
            {log.ipAddress && <p className="text-muted-foreground">IP {log.ipAddress}</p>}
          </li>
        ))}
    </ul>
  );
}
