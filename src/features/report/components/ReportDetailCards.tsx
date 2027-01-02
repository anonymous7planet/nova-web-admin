/**
 * 신고 상세: 신고 내용, 증거 파일, 신고된 대화, 두 회원, 1차 검토, 2차 확인, 받은 제재.
 * 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <ReportDetailCards report={report} />
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { MemberName } from '@/shared/ui/MemberName';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { AttachmentCard } from '@/shared/ui/AttachmentCard';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { Rows, type Row } from '@/shared/ui/Rows';
import type { ReportDetail, ReportMember } from '../model/types';
import { ReportChat } from './ReportChat';

const LINK_CLASS =
  'inline-block font-medium text-primary underline-offset-2 hover:underline max-md:py-2';

interface MemberCardProps {
  title: string;
  member: ReportMember;
  /** 누적 신고 아래에 더 보여 줄 줄 */
  extra?: readonly Row[];
  children?: ReactNode;
}

function MemberCard({ title, member, extra = [], children }: MemberCardProps) {
  const { t } = useTranslation('report');
  const { t: tm } = useTranslation('member');
  const f = useFormatter();
  return (
    <Card
      as="section"
      title={title}
      actions={
        <Link
          to={`/members/${member.userUuid}`}
          aria-label={`${title} ${t('memberDetail')}`}
          className={buttonVariants({ variant: 'outline', size: 'sm', className: 'max-md:h-10' })}
        >
          {t('memberDetail')}
        </Link>
      }
    >
      <Rows
        items={[
          [t('field.nickname'), <MemberName key="name" {...member} />],
          [t('field.memberStatus'), tm(`status.${member.status}`)],
          [t('field.reportCount'), t('count', { value: f.number(member.reportCount ?? 0) })],
          ...extra,
        ]}
      />
      {children}
    </Card>
  );
}

/** 1차 검토 결과 */
function ReviewCard({ report }: { report: ReportDetail }) {
  const { t } = useTranslation('report');
  const f = useFormatter();
  const { summary, violationCode, sameIncidentReportId } = report;
  const rejected = summary.status === 'REJECTED';
  return (
    <Card as="section" title={t('review.title')}>
      <Rows
        items={[
          [t('field.result'), t(rejected ? 'review.reject' : 'review.violation')],
          [t('field.violationCode'), violationCode && t(`reason.${violationCode}`)],
          [
            t('field.points'),
            report.violationPoints === null ? null : t('point', { value: report.violationPoints }),
          ],
          [
            t('field.sameIncident'),
            sameIncidentReportId && (
              <Link to={`/reports/${sameIncidentReportId}`} className={LINK_CLASS}>
                {t('detailTitle', { id: sameIncidentReportId })}
              </Link>
            ),
          ],
          [t('field.operator'), report.handledByLoginId ?? t('none')],
          [t('field.operatedAt'), f.dateTime(summary.handledAt)],
          [t(rejected ? 'field.rejectMemo' : 'field.memo'), report.handledMemo, 'long'],
        ]}
      />
    </Card>
  );
}

/** 2차 확인 결과. 접수 상태로 돌아왔으면 돌려보낸 것이다 */
function ConfirmCard({ report }: { report: ReportDetail }) {
  const { t } = useTranslation('report');
  const f = useFormatter();
  const returned = report.summary.status === 'RECEIVED';
  return (
    <Card as="section" title={t('confirm.title')}>
      <Rows
        items={[
          [t('field.result'), t(returned ? 'confirm.returned' : 'confirm.approved')],
          [t('field.operator'), report.confirmedByLoginId ?? t('none')],
          [t('field.operatedAt'), f.dateTime(report.confirmedAt)],
          [t(returned ? 'field.returnMemo' : 'field.approveMemo'), report.confirmedMemo, 'long'],
        ]}
      />
    </Card>
  );
}

function SanctionCard({ sanction }: { sanction: NonNullable<ReportDetail['sanction']> }) {
  const { t } = useTranslation('report');
  const { t: ts } = useTranslation('sanction');
  const f = useFormatter();
  const name = ts(`type.${sanction.type}`);
  const type = sanction.serious ? t('sanction.serious', { type: name }) : name;
  return (
    <Card as="section" title={t('sanction.title')}>
      <Rows
        items={[
          [
            t('field.sanctionType'),
            sanction.cancelledAt ? t('sanction.cancelled', { type }) : type,
          ],
          [t('field.endsAt'), sanction.endsAt && f.dateTime(sanction.endsAt)],
        ]}
      />
      <Link
        to={`/sanctions?userUuid=${encodeURIComponent(sanction.userUuid)}`}
        className={`mt-2 text-sm ${LINK_CLASS}`}
      >
        {t('sanction.link')}
      </Link>
    </Card>
  );
}

export function ReportDetailCards({ report }: { report: ReportDetail }) {
  const { t } = useTranslation('report');
  const f = useFormatter();
  const { summary, description, files, currentPoints, sanction, evidencePurgedAt } = report;
  // 보관 기간이 지나 지운 신고: 내용·증거 파일·대화 자리에 안내를 보여 준다
  const purged = evidencePurgedAt && t('purged', { time: f.dateTime(evidencePurgedAt) });

  return (
    <>
      <Card as="section" title={t('content')}>
        <Rows
          items={[
            [t('field.source'), summary.source ? t(`source.${summary.source}`) : t('none')],
            [t('field.reasonCode'), t(`reason.${summary.reasonCode}`)],
            [t('field.reportedAt'), f.dateTime(summary.reportedAt)],
            [t('field.description'), purged || description || t('noDescription')],
          ]}
        />
      </Card>
      {purged ? (
        <Card as="section" title={t('filesAndChat')}>
          <p className="text-sm">{purged}</p>
        </Card>
      ) : (
        <>
          <AttachmentCard title={t('files')} files={files} />
          <ReportChat key={summary.reportId} report={report} />
        </>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <MemberCard
          title={t('field.reported')}
          member={summary.reported}
          extra={[[t('field.currentPoints'), t('yearPoints', { value: currentPoints })]]}
        >
          <p className="mt-3 text-sm text-muted-foreground">{t('countHint')}</p>
          <Link
            to={`/reports?reportedUserUuid=${encodeURIComponent(summary.reported.userUuid)}`}
            className={`mt-1 text-sm ${LINK_CLASS}`}
          >
            {t('sameMember')}
          </Link>
        </MemberCard>
        <MemberCard title={t('field.reporter')} member={summary.reporter} />
        {summary.handledAt && <ReviewCard report={report} />}
        {report.confirmedAt && <ConfirmCard report={report} />}
        {sanction && <SanctionCard sanction={sanction} />}
      </div>
    </>
  );
}
