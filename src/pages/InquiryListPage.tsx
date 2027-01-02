/**
 * 문의 목록 화면 (`/inquiries`, 매니저 이상)
 */
import { usePageSize, withPageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  INQUIRY_CATEGORIES,
  INQUIRY_QUERY_DEFAULTS,
  InquiryFilterForm,
  InquiryTable,
  sanitizeInquiryQuery,
  useInquiries,
} from '@/features/inquiry';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { SortNote } from '@/shared/ui/SortNote';

export default function InquiryListPage() {
  const { t } = useTranslation('inquiry');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { params, set, setPage, reset } = useListParams(INQUIRY_QUERY_DEFAULTS);
  const size = usePageSize();
  const query = useMemo(() => withPageSize(sanitizeInquiryQuery(params), size), [params, size]);
  const { data: page, error, refetch, isPlaceholderData } = useInquiries(query);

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
        <InquiryFilterForm
          key={JSON.stringify(filters)}
          categories={INQUIRY_CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))}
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
          <SortNote order="unanswered" />
          <InquiryTable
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
