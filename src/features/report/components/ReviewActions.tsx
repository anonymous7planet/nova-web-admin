/**
 * 신고 1차 검토 (매니저 이상): 위반 또는 기각. 접수 상태인 신고에만 그린다.
 *
 * @example {status === 'RECEIVED' && <ReviewActions report={report} />}
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Modal } from '@/shared/ui/Modal';
import { useReviewReport } from '../hooks/useReports';
import { toRejectRequest } from '../model/reviewForm';
import type { ReportDetail } from '../model/types';
import { MemoForm } from './MemoForm';
import { ViolationForm } from './ViolationForm';

export function ReviewActions({ report }: { report: ReportDetail }) {
  const { t } = useTranslation('report');
  const review = useReviewReport();
  const [open, setOpen] = useState<'violation' | 'reject' | null>(null);
  const close = () => setOpen(null);
  const { summary, confirmedAt } = report;

  return (
    <Card
      as="section"
      title={t('review.title')}
      description={t(confirmedAt ? 'review.returnedGuide' : 'review.guide')}
    >
      <div className="flex gap-2">
        <Button variant="danger" onClick={() => setOpen('violation')}>
          {t('review.violation')}
        </Button>
        <Button variant="outline" onClick={() => setOpen('reject')}>
          {t('review.reject')}
        </Button>
      </div>
      <Modal
        open={open === 'violation'}
        onClose={close}
        closeOnBackdrop={false}
        title={t('review.violationTitle')}
        fullOnPhone
      >
        <ViolationForm report={summary} onClose={close} />
      </Modal>
      <Modal
        open={open === 'reject'}
        onClose={close}
        closeOnBackdrop={false}
        title={t('review.rejectTitle')}
      >
        <MemoForm
          message={t('review.rejectMessage')}
          label={t('field.rejectMemo')}
          submitText={t('review.reject')}
          onSubmit={async (memo) => {
            await review.mutateAsync({
              reportId: summary.reportId,
              request: toRejectRequest(memo),
            });
            toast.success(t('review.rejected'));
            close();
          }}
          onCancel={close}
        />
      </Modal>
    </Card>
  );
}
