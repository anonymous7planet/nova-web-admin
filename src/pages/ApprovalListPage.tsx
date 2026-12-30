/**
 * 승인 관리 목록: 회원가입 승인 (`/approvals/signup`, 매니저 이상),
 * 반려 승인 요청 (`/approvals/escalations`)·이의 신청 (`/approvals/appeals`, 관리자 이상)
 */
import { useTranslation } from 'react-i18next';
import {
  APPLICATION_STATUSES,
  ApplicationTable,
  useApplications,
  type ApplicationStatus,
} from '@/features/member';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { Tabs } from '@/shared/ui/Tabs';

export type ApprovalListKind = 'signup' | 'escalations' | 'appeals';

const DEFAULTS: { status: string; page: number } = { status: 'WAITING', page: 0 };
const PAGE_SIZE = 20;

export default function ApprovalListPage({ kind }: { kind: ApprovalListKind }) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  const { params, set, setPage } = useListParams(DEFAULTS);
  const status = APPLICATION_STATUSES.find((s) => s === params.status) ?? 'WAITING';
  const { data, error, refetch } = useApplications({
    page: params.page,
    size: PAGE_SIZE,
    ...(kind === 'appeals'
      ? { appealOnly: true }
      : { status: kind === 'escalations' ? 'ESCALATED' : status }),
  });

  const list =
    error && !data ? (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    ) : (
      <Card>
        <ApplicationTable rows={data?.content} />
        {data && (
          <Pagination
            page={params.page}
            totalPages={Math.ceil(data.totalElements / PAGE_SIZE)}
            onChange={(next) => setPage(next)}
            className="mt-4 justify-center"
          />
        )}
      </Card>
    );
  const countOf = (value: ApplicationStatus) => f.number(data?.counts[value] ?? 0);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t(`review.title.${kind}`)}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t(`review.guide.${kind}`)}</p>
      </div>
      {kind === 'signup' ? (
        <Tabs
          label={t('review.statusLabel')}
          value={status}
          onChange={(value) => set({ status: value })}
          items={APPLICATION_STATUSES.map((value) => ({
            value,
            label: `${t(`review.status.${value}`)} ${countOf(value)}`,
            content: list,
          }))}
        />
      ) : (
        list
      )}
    </div>
  );
}
