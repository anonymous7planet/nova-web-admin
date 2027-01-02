/** 이 회원의 심사 기록 (최근 것이 앞) */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { Rows } from '@/shared/ui/Rows';
import type { Application } from '../model/approval';

export function ApplicationHistory({
  applications,
  title,
}: {
  applications: readonly Application[];
  /** 없으면 "심사 기록" */
  title?: string;
}) {
  const { t } = useTranslation('member');
  const f = useFormatter();

  return (
    <Card as="section" title={title ?? t('review.history')}>
      <ul className="flex flex-col gap-4">
        {applications.map((a) => (
          <li
            key={`${a.attemptNo}-${a.appliedAt}`}
            className="border-b pb-4 last:border-0 last:pb-0"
          >
            <Rows
              items={[
                [t('review.attempt'), t('review.again', { value: a.attemptNo })],
                [t('review.statusLabel'), t(`review.status.${a.status}`)],
                [t('review.appliedAt'), f.dateTime(a.appliedAt)],
                [t('review.decidedAt'), a.decidedAt && f.dateTime(a.decidedAt)],
                [t('reject.type'), a.rejectType && t(`reject.types.${a.rejectType}`)],
                [
                  t('reject.category'),
                  a.rejectCategory && t(`reject.categories.${a.rejectCategory}`),
                ],
                [t('reject.reason'), a.reason, 'long'],
                [t('review.managerOpinion'), a.managerOpinion, 'long'],
                [t('review.note'), a.decisionNote, 'long'],
                [t('review.appealContent'), a.appealContent, 'long'],
                [t('review.appeal'), a.appealStatus && t(`review.appealStatus.${a.appealStatus}`)],
              ]}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
