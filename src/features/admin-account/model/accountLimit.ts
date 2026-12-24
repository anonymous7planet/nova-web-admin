/** 관리자 인원 제한 타입과 폼 변환 (nova-api auth 서비스 `AdminAccountDto` 의 Limit*) */
import { z } from 'zod';
import { AdminRoleCode } from '@/shared/auth/permissions';
import { fromLimitValue, limitValue, toLimitValue } from '@/shared/utils/limitValue';

export const LIMIT_FIELDS = ['maxSystem', 'maxAdmin', 'maxManager', 'maxAnalyst'] as const;
export type LimitField = (typeof LIMIT_FIELDS)[number];

/** `LimitUpdateRequest`: 네 항목을 통째로 바꾼다. null 은 제한 없음 (최고관리자는 null 이 안 된다) */
export interface LimitUpdateRequest {
  maxSystem: number;
  maxAdmin: number | null;
  maxManager: number | null;
  maxAnalyst: number | null;
}

/** `LimitResponse`. 인원은 로그인할 수 있는 관리자만 센다 (사용 중지 제외) */
export interface LimitResponse extends LimitUpdateRequest {
  currentSystem: number;
  currentAdmin: number;
  currentManager: number;
  currentAnalyst: number;
}

/** 제한 항목의 권한 */
export const ROLE_OF: Record<LimitField, AdminRoleCode> = {
  maxSystem: AdminRoleCode.SYSTEM_ADMIN,
  maxAdmin: AdminRoleCode.ADMIN,
  maxManager: AdminRoleCode.MANAGER,
  maxAnalyst: AdminRoleCode.ANALYST,
};

/** 최고관리자 최대 인원 범위 (서버와 같음) */
const SYSTEM_MIN = 1;
const SYSTEM_MAX = 10;

export const limitSchema = z.object({
  maxSystem: limitValue.refine(
    ({ value }) =>
      // 숫자가 아닌 값은 limitValue 가 알린다
      !/^\d+$/.test(value) || (Number(value) >= SYSTEM_MIN && Number(value) <= SYSTEM_MAX),
    { path: ['value'], message: 'adminAccount:limit.systemRange' },
  ),
  maxAdmin: limitValue,
  maxManager: limitValue,
  maxAnalyst: limitValue,
});
export type LimitFormValues = z.infer<typeof limitSchema>;

/** 서버 응답 → 폼 */
export function toFormValues(limit: LimitUpdateRequest): LimitFormValues {
  return {
    maxSystem: toLimitValue(limit.maxSystem),
    maxAdmin: toLimitValue(limit.maxAdmin),
    maxManager: toLimitValue(limit.maxManager),
    maxAnalyst: toLimitValue(limit.maxAnalyst),
  };
}

/** 폼 → 서버 요청 */
export function toUpdateRequest(form: LimitFormValues): LimitUpdateRequest {
  return {
    maxSystem: Number(form.maxSystem.value),
    maxAdmin: fromLimitValue(form.maxAdmin),
    maxManager: fromLimitValue(form.maxManager),
    maxAnalyst: fromLimitValue(form.maxAnalyst),
  };
}

/** 제한 항목과 비교할 지금 인원 */
export function countOf(limit: LimitResponse, field: LimitField): number {
  return {
    maxSystem: limit.currentSystem,
    maxAdmin: limit.currentAdmin,
    maxManager: limit.currentManager,
    maxAnalyst: limit.currentAnalyst,
  }[field];
}
