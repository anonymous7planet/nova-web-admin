/**
 * 승인 관리 목록: 회원가입·소개팅 승인 (`/approvals/signup`, `/approvals/dating`, 매니저 이상),
 * 맞선 승인 (`/approvals/match`, 관리자 이상),
 * 반려 승인 요청 (`/approvals/escalations`)·이의 신청 (`/approvals/appeals`, 관리자 이상)
 */
import { usePageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
import { useTranslation } from 'react-i18next';
import {
  APPLICATION_STATUSES,
  ASSIGNEE_FILTERS,
  ApplicationTable,
  ESCALATION_STAGES,
  REVIEW_STAGES,
  useApplications,
  type ApplicationStatus,
} from '@/features/member';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { usePermission } from '@/shared/auth/usePermission';
import { useListParams } from '@/shared/hooks/useListParams';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { Select } from '@/shared/ui/Select';
import { Tabs } from '@/shared/ui/Tabs';

export type ApprovalListKind = 'signup' | 'dating' | 'match' | 'escalations' | 'appeals';

const DEFAULTS: { status: string; stage: string; assignee: string; page: number } = {
  status: 'WAITING',
  stage: 'signup',
  assignee: '',
  page: 0,
};

export default function ApprovalListPage({ kind }: { kind: ApprovalListKind }) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const canAssign = usePermission('member:assign');
  const { params, set, setPage } = useListParams(DEFAULTS);
  // 반려 승인 요청·이의 신청은 한 화면에서 단계를 고른다
  const picksStage = kind === 'escalations' || kind === 'appeals';
  const stages = kind === 'escalations' ? ESCALATION_STAGES : REVIEW_STAGES;
  const stage = picksStage ? (stages.find((s) => s === params.stage) ?? 'signup') : kind;
  // 맞선은 올려 보내는 일이 없다
  const statuses = APPLICATION_STATUSES.filter((s) => s !== 'ESCALATED' || stage !== 'match');
  const status = statuses.find((s) => s === params.status) ?? 'WAITING';
  const assignee = ASSIGNEE_FILTERS.find((a) => a === params.assignee);
  const size = usePageSize();
  const { data, error, refetch } = useApplications(stage, {
    ...(assignee && { assignee }),
    page: params.page,
    size,
    ...(kind === 'appeals'
      ? { appealOnly: true }
      : { status: kind === 'escalations' ? 'ESCALATED' : status }),
  });

  const list =
    error && !data ? (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    ) : (
      <Card>
        {data && (
          <div className="mb-3">
            <ListTotal>{t('review.total', { value: f.number(data.totalElements) })}</ListTotal>
            <p className="text-xs text-muted-foreground">{tc('sortNote.joined')}</p>
          </div>
        )}
        <ApplicationTable
          stage={stage}
          rows={data?.content}
          // 이의 신청은 끝난 신청이라 담당자를 바꿀 수 없다
          assignee={kind === 'appeals' ? 'none' : canAssign ? 'edit' : 'view'}
        />
        {data && (
          <Pagination
            page={params.page}
            totalPages={Math.ceil(data.totalElements / size)}
            onChange={(next) => setPage(next)}
            className="mt-4 justify-center"
          />
        )}
      </Card>
    );
  const countOf = (value: ApplicationStatus) => f.number(data?.counts[value] ?? 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t(`review.title.${kind}`)}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t(`review.guide.${kind}`)}</p>
      </div>
      {picksStage && (
        <label className="flex items-center gap-2 text-sm whitespace-nowrap">
          {t('review.stageLabel')}
          <Select
            value={stage}
            onChange={(e) => set({ stage: e.target.value })}
            options={stages.map((value) => ({ value, label: t(`review.stage.${value}`) }))}
          />
        </label>
      )}
      <label className="flex items-center gap-2 text-sm whitespace-nowrap">
        {t('review.assignee')}
        <Select
          value={assignee ?? ''}
          onChange={(e) => set({ assignee: e.target.value })}
          options={[
            { value: '', label: t('review.assigneeFilter.ALL') },
            ...ASSIGNEE_FILTERS.map((value) => ({
              value,
              label: t(`review.assigneeFilter.${value}`),
            })),
          ]}
        />
      </label>
      {!picksStage ? (
        <Tabs
          label={t('review.statusLabel')}
          value={status}
          onChange={(value) => set({ status: value })}
          items={statuses.map((value) => ({
            value,
            // 받지 못했으면 0 으로 보이지 않게 건수를 뺀다
            label: data
              ? `${t(`review.status.${value}`)} ${countOf(value)}`
              : t(`review.status.${value}`),
            content: list,
          }))}
        />
      ) : (
        list
      )}
    </div>
  );
}
