/** 가입 신청 목록 표. 24시간 넘게 기다린 신청은 신청일을 빨갛게 보여 준다 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useNickname } from '@/shared/hooks/useNickname';
import { Badge } from '@/shared/ui/Badge';
import { DataTable } from '@/shared/ui/DataTable';
import { cn } from '@/shared/utils/cn';
import { LATE_MS, type ApplicationItem, type ReviewStage } from '../model/approval';
import { AssigneeSelect } from './AssigneeSelect';

export function ApplicationTable({
  stage,
  rows,
  assignee,
}: {
  stage: ReviewStage;
  rows: readonly ApplicationItem[] | undefined;
  /** 담당자 칸: `edit` 은 최고관리자의 변경 칸, `view` 는 글자만, `none` 은 칸이 없다 */
  assignee: 'edit' | 'view' | 'none';
}) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  const nicknameOf = useNickname();
  const { pathname, search } = useLocation();
  const [now] = useState(() => Date.now());

  return (
    <DataTable
      rowLink
      caption={t('review.table')}
      hideCaption
      rows={rows}
      isLoading={rows === undefined}
      rowKey={(row) => row.userUuid}
      columns={[
        {
          key: 'nickname',
          header: t('review.nickname'),
          cell: (row) => (
            <Link
              to={`/approvals/${stage}/${row.userUuid}`}
              state={{ listPath: pathname, listSearch: search }}
              className="font-medium whitespace-nowrap text-primary underline-offset-4 hover:underline"
            >
              {nicknameOf(row.nickname)}
            </Link>
          ),
        },
        {
          key: 'attempt',
          header: t('review.attempt'),
          cell: (row) =>
            row.attemptNo > 1 ? t('review.again', { value: row.attemptNo }) : t('review.first'),
        },
        {
          key: 'status',
          align: 'center',
          header: t('review.statusLabel'),
          cell: (row) => (
            <span className="whitespace-nowrap">
              {row.appealStatus
                ? t(`review.appealStatus.${row.appealStatus}`)
                : t(`review.status.${row.status}`)}
              {row.inReview && <Badge className="ml-2">{t('review.inReview')}</Badge>}
            </span>
          ),
        },
        {
          key: 'rejectType',
          header: t('reject.type'),
          cell: (row) => (row.rejectType ? t(`reject.types.${row.rejectType}`) : t('none')),
        },
        ...(assignee === 'none'
          ? []
          : [
              {
                key: 'assignee',
                header: t('review.assignee'),
                cell: (row: ApplicationItem) =>
                  assignee === 'edit' &&
                  (row.status === 'WAITING' || row.status === 'ESCALATED') ? (
                    <AssigneeSelect stage={stage} userUuid={row.userUuid} assignee={row.assignee} />
                  ) : (
                    <span className="whitespace-nowrap">{row.assignee ?? t('none')}</span>
                  ),
              },
            ]),
        {
          key: 'appliedAt',
          header: t('review.appliedAt'),
          cell: (row) => (
            <span
              className={cn(
                'whitespace-nowrap',
                row.status === 'WAITING' &&
                  now - new Date(row.appliedAt).getTime() > LATE_MS[stage] &&
                  'font-semibold text-danger',
              )}
            >
              {f.dateTime(row.appliedAt)}
            </span>
          ),
        },
      ]}
    />
  );
}
