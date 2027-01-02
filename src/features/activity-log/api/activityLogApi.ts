/**
 * 관리자 활동 기록 API (nova-api auth 서비스 `AdminActivityController`)
 *
 * | 함수 | API |
 * |---|---|
 * | list | GET /api/auth/v1/admin/activity-logs |
 * | exportCsv | GET /api/auth/v1/admin/activity-logs/export (10,000건까지) |
 */
import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import {
  ACTIVITY_PAGE_SIZE,
  toFilterParams,
  type ActivityFilters,
  type ActivityQuery,
} from '../model/activityQuery';
import type { ActivityResponse } from '../model/types';

const ACTIVITY_LOGS = '/api/auth/v1/admin/activity-logs';

export const activityLogApi = {
  list: (query: ActivityQuery) =>
    http.get<NovaPagingResponse<ActivityResponse>>(ACTIVITY_LOGS, {
      params: {
        ...toFilterParams(query),
        page: query.page,
        size: query.size ?? ACTIVITY_PAGE_SIZE,
      },
    }),
  /** 토큰을 보내야 해서 링크로 열 수 없다. 받은 파일은 화면에서 저장한다 */
  exportCsv: (filters: ActivityFilters) =>
    http.download(`${ACTIVITY_LOGS}/export`, { params: toFilterParams(filters) }),
};
