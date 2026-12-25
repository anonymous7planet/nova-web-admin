/** 소개 점수 비율 폼과 서버 값 변환 */
import { z } from 'zod';
import {
  MATCHING_WEIGHT_FIELDS,
  type MatchingWeightField,
  type MatchingWeightValues,
} from '@/shared/utils/matchingWeight';

/** 네 비율을 더한 값이 이 값이어야 저장할 수 있다 */
export const WEIGHT_TOTAL = 100;

/** 0~100 의 정수 */
const weightValue = z
  .string()
  .trim()
  .min(1, 'validation.required')
  .regex(/^\d+$/, 'validation.wholeNumber')
  .refine((value) => !(Number(value) > WEIGHT_TOTAL), 'validation.numberTooLarge');

export const weightSchema = z.object({
  hobby: weightValue,
  age: weightValue,
  region: weightValue,
  lifestyle: weightValue,
});
export type WeightFormValues = z.infer<typeof weightSchema>;

const mapFields = <T>(convert: (field: MatchingWeightField) => T) =>
  Object.fromEntries(MATCHING_WEIGHT_FIELDS.map((field) => [field, convert(field)])) as Record<
    MatchingWeightField,
    T
  >;

/** 서버 응답 → 폼 */
export const toFormValues = (weight: MatchingWeightValues): WeightFormValues =>
  mapFields((field) => String(weight[field]));

/** 폼 → 서버 요청 */
export const toRequest = (form: WeightFormValues): MatchingWeightValues =>
  mapFields((field) => Number(form[field]));

/**
 * 입력 중인 네 칸의 합계. 잘못 입력한 칸이 있으면 null
 *
 * @example totalOf({ hobby: '40', age: '25', region: '20', lifestyle: '15' }) // 100
 */
export function totalOf(form: Partial<WeightFormValues>): number | null {
  const parsed = weightSchema.safeParse(form);
  if (!parsed.success) return null;
  return Object.values(toRequest(parsed.data)).reduce((sum, value) => sum + value, 0);
}
