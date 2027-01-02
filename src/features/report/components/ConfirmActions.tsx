/**
 * 신고 2차 확인 (관리자 이상, 1차 검토한 사람은 안 됨): 확정 또는 돌려보내기.
 * 확정 대기 상태인 신고에만 그린다. 할 수 없는 사람에게는 이유를 보여 준다.
 *
 * @example {status === 'REVIEWED' && <ConfirmActions report={report} myLoginId={user?.loginId} />}
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Modal } from '@/shared/ui/Modal';
import { useConfirmReport } from '../hooks/useReports';
import type { ReportDetail } from '../model/types';
import { MemoForm } from './MemoForm';

export interface ConfirmActionsProps {
  report: ReportDetail;
  /** 로그인한 관리자의 아이디. 모르면 서버가 막는다 */
  myLoginId: string | undefined;
}

export function ConfirmActions({ report, myLoginId }: ConfirmActionsProps) {
  const { t } = useTranslation('report');
  const canConfirm = usePermission('report:confirm');
  const confirm = useConfirmReport();
  /** 고른 처리: 확정(true), 돌려보내기(false). null 이면 팝업을 닫은 상태 */
  const [approved, setApproved] = useState<boolean | null>(null);
  /** 심각한 위반으로 표시했는지 */
  const [serious, setSerious] = useState(false);
  const close = () => {
    setApproved(null);
    setSerious(false);
  };

  const isReviewer =
    myLoginId !== undefined && report.handledByLoginId?.toLowerCase() === myLoginId.toLowerCase();
  if (!canConfirm || isReviewer) {
    return (
      <Card
        as="section"
        title={t('confirm.title')}
        description={t(canConfirm ? 'confirm.sameReviewer' : 'confirm.waiting')}
      />
    );
  }

  const approveMessage = report.sameIncidentReportId
    ? t('confirm.approveSameIncident')
    : t('confirm.approveMessage', {
        from: report.currentPoints,
        to: report.currentPoints + (report.violationPoints ?? 0),
      });

  return (
    <Card as="section" title={t('confirm.title')} description={t('confirm.guide')}>
      <div className="flex gap-2">
        <Button variant="danger" onClick={() => setApproved(true)}>
          {t('confirm.approve')}
        </Button>
        <Button variant="outline" onClick={() => setApproved(false)}>
          {t('confirm.return')}
        </Button>
      </div>
      <Modal
        open={approved !== null}
        onClose={close}
        closeOnBackdrop={false}
        title={t(approved ? 'confirm.approveTitle' : 'confirm.returnTitle')}
        fullOnPhone={approved === true}
      >
        <MemoForm
          message={
            !approved
              ? t('confirm.returnMessage')
              : serious
                ? t('confirm.seriousMessage')
                : approveMessage
          }
          label={t(approved ? 'field.approveMemo' : 'field.returnMemo')}
          submitText={t(approved ? 'confirm.approve' : 'confirm.return')}
          danger={approved === true}
          onSubmit={async (memo) => {
            await confirm.mutateAsync({
              reportId: report.summary.reportId,
              request: { approved: approved === true, memo, ...(serious && { serious }) },
            });
            toast.success(t(approved ? 'confirm.approveDone' : 'confirm.returnDone'));
            close();
          }}
          onCancel={close}
        >
          {approved && (
            <Checkbox
              label={t('field.serious')}
              checked={serious}
              onChange={(e) => setSerious(e.target.checked)}
            />
          )}
        </MemoForm>
      </Modal>
    </Card>
  );
}
