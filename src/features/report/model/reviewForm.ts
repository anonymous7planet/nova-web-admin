/** 신고 1차 검토 폼의 입력 규칙과 서버 값 변환 (규칙은 서버 `ReportDto.HandleRequest` 와 같음) */
import { z } from 'zod';
import {
  REPORT_SOURCES,
  VIOLATION_CODES,
  type ReportSource,
  type ViolationCode,
} from '@/shared/api/moderation';
import type { HandleRequest } from './types';

export const MEMO_MAX = 1000;

/** 위반 항목마다 정해진 점수. 기타는 검토하는 사람이 고른다 */
export const VIOLATION_POINTS: Record<ViolationCode, number | null> = {
  SPAM: 1,
  ABUSE: 1,
  THREAT: 3,
  SEXUAL_HARASSMENT: 3,
  FAKE_PROFILE: 2,
  MONEY_SCAM: 3,
  SOLICITATION: 2,
  OTHER: null,
};
/** 기타 위반에서 고를 수 있는 점수 */
export const OTHER_POINTS = ['1', '2', '3'] as const;

export const memoSchema = z
  .string()
  .trim()
  .min(1, 'validation.required')
  .max(MEMO_MAX, 'validation.tooLong');

/** 점수를 직접 골라야 하는지. 같은 사건으로 묶으면 0점이라 고르지 않는다 */
export const needsPoints = (violationCode: string, sameIncidentReportId: string) =>
  violationCode === 'OTHER' && sameIncidentReportId.trim() === '';

export const violationSchema = z
  .object({
    violationCode: z.enum(VIOLATION_CODES),
    points: z.enum(['', ...OTHER_POINTS]),
    sameIncidentReportId: z
      .string()
      .trim()
      .refine((value) => /^(|[1-9]\d{0,14})$/.test(value), 'report:review.sameIncidentFormat'),
    memo: memoSchema,
    /** 빈 값이면 출처를 모른다 */
    source: z.enum(['', ...REPORT_SOURCES]),
  })
  .superRefine(({ violationCode, points, sameIncidentReportId }, context) => {
    if (needsPoints(violationCode, sameIncidentReportId) && points === '') {
      context.addIssue({ code: 'custom', path: ['points'], message: 'validation.select' });
    }
  });
export type ViolationFormValues = z.infer<typeof violationSchema>;

/** 출처는 바꿨을 때만 보낸다 */
const changedSource = (source: ReportSource | '', current: ReportSource | null | undefined) =>
  source !== '' && source !== current ? { source } : {};

/** 위반으로 판단한 폼 → 1차 검토 요청 */
export const toViolationRequest = (
  form: ViolationFormValues,
  current?: ReportSource | null,
): HandleRequest => ({
  accepted: true,
  memo: form.memo,
  violationCode: form.violationCode,
  points: needsPoints(form.violationCode, form.sameIncidentReportId) ? Number(form.points) : null,
  sameIncidentReportId: form.sameIncidentReportId === '' ? null : Number(form.sameIncidentReportId),
  ...changedSource(form.source, current),
});

/** 기각 → 1차 검토 요청 */
export const toRejectRequest = (
  memo: string,
  source: ReportSource | '' = '',
  current?: ReportSource | null,
): HandleRequest => ({
  accepted: false,
  memo,
  violationCode: null,
  points: null,
  sameIncidentReportId: null,
  ...changedSource(source, current),
});
