/** 소개 점수 비율: 회원을 소개할 때 각 항목을 얼마나 볼지 (소개 점수 비율 화면·매칭 통계 공용) */

/** 관심사, 나이, 사는 곳, 생활 습관(흡연·음주·종교). 표시 이름은 common.json 의 `code.matchingWeight` */
export const MATCHING_WEIGHT_FIELDS = ['hobby', 'age', 'region', 'lifestyle'] as const;
export type MatchingWeightField = (typeof MATCHING_WEIGHT_FIELDS)[number];

/** 네 비율. 각각 0~100 이고 더하면 100 */
export type MatchingWeightValues = Record<MatchingWeightField, number>;

/** nova-api `MatchingWeightDto.WeightResponse` */
export interface MatchingWeight extends MatchingWeightValues {
  /** 비율을 바꿀 때마다 커지는 번호 */
  weightId: number;
  /** 이 비율을 쓰기 시작한 일시 */
  startedAt: string;
}
