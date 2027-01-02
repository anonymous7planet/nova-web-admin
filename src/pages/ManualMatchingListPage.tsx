/**
 * 수동 매칭 기록 화면 (`/manual-matchings`, 관리자 이상). 최근에 이어 준 것부터 보여 준다.
 */
import { usePageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ManualMatchingTable, useManualMatchings } from '@/features/manual-matching';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';

const QUERY_DEFAULTS: { page: number } = { page: 0 };
import { SortNote } from '@/shared/ui/SortNote';

export default function ManualMatchingListPage() {
  const { t } = useTranslation('manualMatching');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { params, setPage } = useListParams(QUERY_DEFAULTS);
  const size = usePageSize();
  const { data: page, error, refetch, isPlaceholderData } = useManualMatchings(params.page, size);

  // 없는 페이지면(예: ?page=99) 마지막 페이지로
  useEffect(() => {
    if (page && page.totalPages > 0 && params.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, params.page, setPage]);

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('description')}</p>
      </div>
      {error && !page ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <ListTotal>
            {page ? t('total', { value: f.number(page.totalElements) }) : tc('state.loading')}
          </ListTotal>
          <SortNote order="recent" />
          <ManualMatchingTable
            rows={page?.content}
            className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}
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
