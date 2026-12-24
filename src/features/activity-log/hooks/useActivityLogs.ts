/** 관리자 활동 기록 조회·다운로드 훅 (TanStack Query) */
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { downloadBlob } from '@/shared/utils/file';
import { activityLogApi } from '../api/activityLogApi';
import type { ActivityFilters, ActivityQuery } from '../model/activityQuery';

export function useActivityLogs(query: ActivityQuery) {
  return useQuery({
    queryKey: ['activityLogs', query],
    queryFn: () => activityLogApi.list(query),
    placeholderData: keepPreviousData,
    staleTime: 0,
    // 오류는 화면에 직접 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });
}

/** 조건에 맞는 기록을 CSV 파일로 저장한다. 10,000건을 넘으면 서버 문구가 안내 창으로 뜬다 */
export function useExportActivityLogs() {
  return useMutation({
    mutationFn: async (filters: ActivityFilters) => {
      const { blob, fileName } = await activityLogApi.exportCsv(filters);
      downloadBlob(blob, fileName ?? 'admin-activity-logs.csv');
    },
  });
}
