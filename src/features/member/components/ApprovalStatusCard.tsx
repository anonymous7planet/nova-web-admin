/**
 * 승인 대기 현황: 회원가입·소개팅·맞선(관리자 이상)의 심사 대기와 관리자 확인 중 인원.
 * 심사 대기에 목표 시간(맞선은 3일, 그 밖에는 24시간)을 넘게 기다린 신청이 있으면 빨갛게 알린다. 매니저 이상만 본다.
 *
 * @example <ApprovalStatusCard />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { cn } from '@/shared/utils/cn';
import { useApplications } from '../hooks/useApprovals';
import { ESCALATION_STAGES, LATE_MS, REVIEW_STAGES, type ReviewStage } from '../model/approval';

export function ApprovalStatusCard() {
  return usePermission('member:approve') ? <ApprovalStatus /> : null;
}

function ApprovalStatus() {
  const { t } = useTranslation('member');
  // 맞선 심사는 관리자 이상만 볼 수 있다
  const canViewMatch = usePermission('member:viewMatch');
  const stages = REVIEW_STAGES.filter((stage) => stage !== 'match' || canViewMatch);

  return (
    <Card as="section" title={t('waiting.title')}>
      <ul className={cn('grid gap-x-8 md:grid-cols-2', canViewMatch && 'lg:grid-cols-3')}>
        {stages.map((stage) => (
          <StageRow key={stage} stage={stage} />
        ))}
      </ul>
    </Card>
  );
}

function StageRow({ stage }: { stage: ReviewStage }) {
  const { t } = useTranslation('member');
  const f = useFormatter();
  const canDecide = usePermission('member:rejectFinal');
  const [now] = useState(() => Date.now());
  // 목록은 먼저 신청한 것부터라 첫 줄이 가장 오래 기다린 신청이다
  const { data } = useApplications(stage, { status: 'WAITING', page: 0, size: 1 });
  const oldest = data?.content[0];
  const late = !!oldest && now - new Date(oldest.appliedAt).getTime() > LATE_MS[stage];
  const countOf = (status: 'WAITING' | 'ESCALATED') =>
    data ? t('waiting.count', { value: f.number(data.counts[status] ?? 0) }) : '-';
  const escalated = `${t('waiting.ESCALATED')} ${countOf('ESCALATED')}`;

  return (
    <li className="flex flex-col gap-1 border-t border-border py-3 text-sm">
      <span className="font-semibold">{t(`waiting.${stage}`)}</span>
      <Link
        to={`/approvals/${stage}`}
        className={cn(
          'underline-offset-4 hover:underline',
          late ? 'font-semibold text-danger' : 'text-primary',
        )}
      >
        {`${t('waiting.WAITING')} ${countOf('WAITING')}`}
        {late && ` · ${t(stage === 'match' ? 'waiting.matchLate' : 'waiting.late')}`}
      </Link>
      {!ESCALATION_STAGES.includes(stage) ? null : canDecide ? (
        <Link
          to={`/approvals/escalations?stage=${stage}`}
          className="text-primary underline-offset-4 hover:underline"
        >
          {escalated}
        </Link>
      ) : (
        <span className="text-muted-foreground">{escalated}</span>
      )}
    </li>
  );
}
