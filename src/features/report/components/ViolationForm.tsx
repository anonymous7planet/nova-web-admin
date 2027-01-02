/**
 * 1차 검토에서 위반으로 판단하는 폼. 위반 항목은 신고 사유로 채워 두고 바꿀 수 있다.
 *
 * @example <ViolationForm report={report} onClose={close} />
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ErrorCode } from '@/shared/api/errorCodes';
import { handleApiError } from '@/shared/api/errorHandler';
import { applyServerViolations } from '@/shared/api/formErrors';
import { VIOLATION_CODES } from '@/shared/api/moderation';
import { isNovaApiError } from '@/shared/api/NovaApiError';
import { Button } from '@/shared/ui/Button';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';
import { useReviewReport } from '../hooks/useReports';
import {
  needsPoints,
  OTHER_POINTS,
  toViolationRequest,
  VIOLATION_POINTS,
  violationSchema,
  type ViolationFormValues,
} from '../model/reviewForm';
import type { ReportSummary } from '../model/types';
import { MemoField } from './MemoField';
import { SourceField } from './SourceField';

export interface ViolationFormProps {
  report: ReportSummary;
  onClose: () => void;
}

export function ViolationForm({ report, onClose }: ViolationFormProps) {
  const { t } = useTranslation('report');
  const { t: tc } = useTranslation();
  const review = useReviewReport();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ViolationFormValues>({
    resolver: zodResolver(violationSchema),
    defaultValues: {
      violationCode: report.reasonCode,
      points: '',
      sameIncidentReportId: '',
      memo: '',
      source: report.source ?? '',
    },
  });
  const [violationCode, sameIncidentReportId] = useWatch({
    control,
    name: ['violationCode', 'sameIncidentReportId'],
  });

  const submit = handleSubmit(async (values) => {
    try {
      await review.mutateAsync({
        reportId: report.reportId,
        request: toViolationRequest(values, report.source),
      });
      toast.success(t('review.violated'));
      onClose();
    } catch (error) {
      if (isNovaApiError(error) && error.code === ErrorCode.INVALID_SAME_INCIDENT) {
        const { message } = error;
        setError('sameIncidentReportId', { type: 'server', message }, { shouldFocus: true });
      } else if (!applyServerViolations(error, setError)) {
        handleApiError(error);
      }
    }
  });

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
      <p>{t('review.violationMessage')}</p>
      <SourceField
        // 출처를 모르는 예전 신고는 고르지 않고 둘 수 있다
        placeholder={report.source ? undefined : t('none')}
        {...register('source')}
      />
      <FormField
        label={t('field.violationCode')}
        htmlFor="violationCode"
        error={errors.violationCode?.message}
        required
      >
        <Select
          id="violationCode"
          options={VIOLATION_CODES.map((value) => {
            const reason = t(`reason.${value}`);
            const points = VIOLATION_POINTS[value];
            return {
              value,
              label: points === null ? reason : t('reasonWithPoints', { reason, points }),
            };
          })}
          invalid={!!errors.violationCode}
          {...register('violationCode')}
        />
      </FormField>
      {needsPoints(violationCode, sameIncidentReportId) && (
        <FormField
          label={t('field.points')}
          htmlFor="points"
          error={errors.points?.message}
          required
        >
          <Select
            id="points"
            placeholder={tc('select.placeholder')}
            options={OTHER_POINTS.map((value) => ({ value, label: t('point', { value }) }))}
            invalid={!!errors.points}
            {...register('points')}
          />
        </FormField>
      )}
      <FormField
        label={t('review.sameIncidentLabel')}
        htmlFor="sameIncidentReportId"
        error={errors.sameIncidentReportId?.message}
      >
        <Input
          id="sameIncidentReportId"
          inputMode="numeric"
          autoComplete="off"
          aria-describedby="sameIncidentReportId-hint"
          invalid={!!errors.sameIncidentReportId}
          {...register('sameIncidentReportId')}
        />
        <p id="sameIncidentReportId-hint" className="text-sm text-muted-foreground">
          {t('review.sameIncidentHint')}
        </p>
      </FormField>
      <MemoField label={t('field.memo')} error={errors.memo?.message} {...register('memo')} />
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" loading={review.isPending}>
          {t('review.submit')}
        </Button>
      </div>
    </form>
  );
}
