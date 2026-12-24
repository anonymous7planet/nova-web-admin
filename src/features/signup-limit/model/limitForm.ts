/**
 * 가입 인원 제한 폼의 입력 규칙과 서버 값 변환
 *
 * 빈칸을 "제한 없음"으로 보내면 실수로 제한이 풀릴 수 있다.
 * 그래서 "제한 없음"은 체크박스로만 고르고, 빈칸은 오류로 처리한다.
 */
import { z } from 'zod';
import type { LimitField, LimitResponse, UpdateRequest } from './types';

/** 서버 타입(Java Integer)의 최댓값 */
export const MAX_LIMIT = 2_147_483_647;

const limitValue = z
  .object({ unlimited: z.boolean(), value: z.string().trim() })
  .superRefine(({ unlimited, value }, ctx) => {
    if (unlimited) return;
    const message =
      value === ''
        ? 'validation.required'
        : !/^\d+$/.test(value)
          ? 'validation.wholeNumber'
          : Number(value) > MAX_LIMIT
            ? 'validation.numberTooLarge'
            : null;
    if (message) ctx.addIssue({ code: 'custom', path: ['value'], message });
  });

export const limitSchema = z.object({
  maxMale: limitValue,
  maxFemale: limitValue,
  maxOther: limitValue,
  maxDaily: limitValue,
});
export type LimitFormValues = z.infer<typeof limitSchema>;

const toFormValue = (limit: number | null) => ({
  unlimited: limit === null,
  value: limit === null ? '' : String(limit),
});
const toLimit = ({ unlimited, value }: LimitFormValues[LimitField]) =>
  unlimited ? null : Number(value);

/** 서버 응답 → 폼 */
export function toFormValues(limit: UpdateRequest): LimitFormValues {
  return {
    maxMale: toFormValue(limit.maxMale),
    maxFemale: toFormValue(limit.maxFemale),
    maxOther: toFormValue(limit.maxOther),
    maxDaily: toFormValue(limit.maxDaily),
  };
}

/** 폼 → 서버 요청 */
export function toUpdateRequest(form: LimitFormValues): UpdateRequest {
  return {
    maxMale: toLimit(form.maxMale),
    maxFemale: toLimit(form.maxFemale),
    maxOther: toLimit(form.maxOther),
    maxDaily: toLimit(form.maxDaily),
  };
}

/** 제한 항목과 비교할 지금 인원 */
export function countOf(limit: LimitResponse, field: LimitField): number {
  return {
    maxMale: limit.currentMale,
    maxFemale: limit.currentFemale,
    maxOther: limit.currentOther,
    maxDaily: limit.todayCount,
  }[field];
}

/** 새 가입이 막힌 상태인지 (서버 `SignupLimitService` 와 같은 기준: 인원 >= 제한) */
export function isFull(max: number | null, count: number): boolean {
  return max !== null && count >= max;
}
