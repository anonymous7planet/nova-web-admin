/**
 * 팝업·배너 목록 화면 (`/displays`, 매니저 이상). 등록과 켜기·끄기는 관리자 이상만 할 수 있다.
 */
import { usePageSize, withPageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  DISPLAY_QUERY_DEFAULTS,
  DisplayFilterForm,
  DisplayTable,
  sanitizeDisplayQuery,
  useDisplays,
} from '@/features/display';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { SortNote } from '@/shared/ui/SortNote';

export default function DisplayListPage() {
  const { t } = useTranslation('display');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const canEdit = usePermission('display:edit');
  const { params, set, setPage, reset } = useListParams(DISPLAY_QUERY_DEFAULTS);
  const size = usePageSize();
  const query = useMemo(() => withPageSize(sanitizeDisplayQuery(params), size), [params, size]);
  const { data: page, error, refetch, isPlaceholderData } = useDisplays(query);

  // 없는 페이지면(예: ?page=99) 마지막 페이지로
  useEffect(() => {
    if (page && page.totalPages > 0 && query.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, query.page, setPage]);

  const { page: _page, ...filters } = query;

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(canEdit ? 'description' : 'readOnly')}
          </p>
        </div>
        {canEdit && (
          <Link to="/displays/new" className={buttonVariants()}>
            {t('action.create')}
          </Link>
        )}
      </div>
      <Card>
        {/* 조건이 바뀌면(뒤로 가기·지우기) 선택 상자도 그 값으로 다시 그린다 */}
        <DisplayFilterForm
          key={JSON.stringify(filters)}
          filters={filters}
          onSubmit={(next) => set(next)}
          onReset={reset}
        />
      </Card>
      {error && !page ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <ListTotal>
            {page ? t('total', { value: f.number(page.totalElements) }) : tc('state.loading')}
          </ListTotal>
          <SortNote order="registered" />
          <DisplayTable
            rows={page?.content}
            canEdit={canEdit}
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
