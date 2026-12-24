/** 가입 인원 제한 폼과 서버 값 변환 (한 칸의 입력 규칙은 `shared/utils/limitValue.ts`) */
import { z } from 'zod';
import { fromLimitValue, limitValue, toLimitValue } from '@/shared/utils/limitValue';
import type { LimitField, LimitResponse, UpdateRequest } from './types';

export const limitSchema = z.object({
  maxMale: limitValue,
  maxFemale: limitValue,
  maxOther: limitValue,
  maxDaily: limitValue,
});
export type LimitFormValues = z.infer<typeof limitSchema>;

/** 서버 응답 → 폼 */
export function toFormValues(limit: UpdateRequest): LimitFormValues {
  return {
    maxMale: toLimitValue(limit.maxMale),
    maxFemale: toLimitValue(limit.maxFemale),
    maxOther: toLimitValue(limit.maxOther),
    maxDaily: toLimitValue(limit.maxDaily),
  };
}

/** 폼 → 서버 요청 */
export function toUpdateRequest(form: LimitFormValues): UpdateRequest {
  return {
    maxMale: fromLimitValue(form.maxMale),
    maxFemale: fromLimitValue(form.maxFemale),
    maxOther: fromLimitValue(form.maxOther),
    maxDaily: fromLimitValue(form.maxDaily),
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
