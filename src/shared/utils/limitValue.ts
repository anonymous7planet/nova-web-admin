/**
 * 인원 제한 입력값 규칙 (가입 인원 제한·관리자 인원 제한 공용)
 *
 * 빈칸을 "제한 없음"으로 보내면 실수로 제한이 풀릴 수 있다.
 * 그래서 "제한 없음"은 체크박스로만 고르고, 빈칸은 오류로 처리한다.
 */
import { z } from 'zod';

/** 서버 타입(Java Integer)의 최댓값 */
export const MAX_LIMIT = 2_147_483_647;

/** 제한 한 칸의 입력 규칙. 오류는 숫자 칸(`value`)에 붙는다 */
export const limitValue = z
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
export type LimitValue = z.infer<typeof limitValue>;

/** 서버 값(null = 제한 없음) → 폼 */
export const toLimitValue = (limit: number | null): LimitValue => ({
  unlimited: limit === null,
  value: limit === null ? '' : String(limit),
});

/** 폼 → 서버 값 */
export const fromLimitValue = ({ unlimited, value }: LimitValue): number | null =>
  unlimited ? null : Number(value);

/** 자리가 다 찼는지 (서버와 같은 기준: 인원 >= 제한) */
export function isFull(max: number | null, count: number): boolean {
  return max !== null && count >= max;
}
