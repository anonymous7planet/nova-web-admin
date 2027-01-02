/**
 * 관리자 활동 기록 화면 (`/activity-logs`, 최고관리자 전용)
 *
 * CSV 는 입력 중인 값이 아니라 지금 목록에 적용된 조건으로 받는다.
 */
import { usePageSize, withPageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ACTIVITY_QUERY_DEFAULTS,
  ActivityFiltersForm,
  ActivityTable,
  sanitizeActivityQuery,
  useActivityLogs,
  useExportActivityLogs,
} from '@/features/activity-log';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';

export default function ActivityLogPage() {
  const { t } = useTranslation('activityLog');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { params, set, setPage, reset } = useListParams(ACTIVITY_QUERY_DEFAULTS);
  const size = usePageSize();
  // 이름은 개인정보라 주소에 담지 않는다
  const [name, setName] = useState('');
  const query = useMemo(
    () => withPageSize({ ...sanitizeActivityQuery(params), ...(name && { name }) }, size),
    [params, name, size],
  );
  const { data: page, error, refetch, isPlaceholderData } = useActivityLogs(query);
  const exportCsv = useExportActivityLogs();

  // 없는 페이지면(예: ?page=99) 마지막 페이지로
  useEffect(() => {
    if (page && page.totalPages > 0 && query.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, query.page, setPage]);

  const { page: _page, ...filters } = query;

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('description')}</p>
      </div>
      <Card>
        {/* 조건이 바뀌면(뒤로 가기·지우기) 입력칸도 그 값으로 다시 그린다 */}
        <ActivityFiltersForm
          key={JSON.stringify(filters)}
          filters={filters}
          onSubmit={({ name: nextName = '', ...next }) => {
            setName(nextName);
            set(next);
          }}
          onReset={() => {
            setName('');
            reset();
          }}
        />
      </Card>
      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <div>
              <ListTotal>
                {page ? t('total', { value: f.number(page.totalElements) }) : tc('state.loading')}
              </ListTotal>
              <p className="text-xs text-muted-foreground">{tc('sortNote.recent')}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="max-md:h-10"
              disabled={!page || page.totalElements === 0}
              loading={exportCsv.isPending}
              // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다 (예: 10,000건 초과)
              onClick={() =>
                exportCsv.mutate(filters, { onSuccess: () => toast.success(t('export.done')) })
              }
            >
              {t('export.action')}
            </Button>
          </div>
          <ActivityTable
            rows={page?.content}
            className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}
            empty={<EmptyState message={t('noResult')} />}
          />
          {page && (
            <Pagination
              page={page.page}
              totalPages={page.totalPages}
              onChange={(next) => setPage(next)}
              className="justify-center"
            />
          )}
        </>
      )}
    </div>
  );
}
