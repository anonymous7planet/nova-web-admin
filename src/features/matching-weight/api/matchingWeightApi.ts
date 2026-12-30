/**
 * 소개 점수 비율 API (nova-api member 서비스 `AdminMatchingWeightController`. 조회는 매니저 이상, 변경은 관리자 이상)
 *
 * | 함수 | API |
 * |---|---|
 * | get | GET /api/member/v1/admin/matching-weights |
 * | update | PUT /api/member/v1/admin/matching-weights |
 */
import { http } from '@/shared/api/http';
import type { MatchingWeight, MatchingWeightValues } from '@/shared/utils/matchingWeight';

const URL = '/api/member/v1/admin/matching-weights';

export const matchingWeightApi = {
  get: () => http.get<MatchingWeight>(URL),
  /** 네 값을 모두 보낸다. 더해서 100이 아니면 400 */
  update: (values: MatchingWeightValues) =>
    http.put<MatchingWeight, MatchingWeightValues>(URL, values),
};
