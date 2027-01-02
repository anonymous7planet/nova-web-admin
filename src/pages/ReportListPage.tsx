/**
 * 신고 목록 화면 (`/reports`, 매니저 이상)
 */
import { usePageSize, withPageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  REPORT_QUERY_DEFAULTS,
  ReportFilterForm,
  REPORT_STATUSES,
  ReportTable,
  sanitizeReportQuery,
  useReports,
} from '@/features/report';
import { useReportTodoCounts } from '@/features/todo';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { Tabs } from '@/shared/ui/Tabs';
import { SortNote } from '@/shared/ui/SortNote';

export default function ReportListPage() {
  const { t } = useTranslation('report');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { params, set, setPage, reset } = useListParams(REPORT_QUERY_DEFAULTS);
  const todoCounts = useReportTodoCounts();
  const size = usePageSize();
  // 이름은 개인정보라 주소에 담지 않는다
  const [name, setName] = useState('');
  const query = useMemo(
    () => withPageSize({ ...sanitizeReportQuery(params), ...(name && { name }) }, size),
    [params, name, size],
  );
  const { data: page, error, refetch, isPlaceholderData } = useReports(query);

  // 없는 페이지면(예: ?page=99) 마지막 페이지로
  useEffect(() => {
    if (page && page.totalPages > 0 && query.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, query.page, setPage]);

  const { page: _page, ...filters } = query;

  const list =
    error && !page ? (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    ) : (
      <>
        <ListTotal>
          {page ? t('total', { value: f.number(page.totalElements) }) : tc('state.loading')}
        </ListTotal>
        <SortNote order="recent" />
        <ReportTable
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
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('description')}</p>
      </div>
      <Card>
        {/* 조건이 바뀌면(뒤로 가기·지우기) 입력칸도 그 값으로 다시 그린다 */}
        <ReportFilterForm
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
      <Tabs
        label={t('field.status')}
        value={query.status || 'ALL'}
        onChange={(status) => set({ status: status === 'ALL' ? '' : status })}
        items={['ALL', ...REPORT_STATUSES].map((value) => ({
          value,
          label:
            value === 'ALL'
              ? t('all')
              : `${t(`status.${value}`)}${todoCounts[value] ? ` ${f.number(todoCounts[value])}` : ''}`,
          content: <div className="flex flex-col gap-4">{list}</div>,
        }))}
      />
    </div>
  );
}
