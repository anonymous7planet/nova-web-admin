/**
 * 설문 통계 화면 (`/survey-statistics`, 로그인한 모든 관리자)
 *
 * 맞선 설문의 문항별 답변 분포를 회원에게 묻는 순서대로 보여 준다. 조건과 페이지는 주소에 남는다.
 */
import { usePageSize, withPageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  QuestionFilterForm,
  QuestionStatisticsCard,
  sanitizeSurveyQuestionQuery,
  SURVEY_QUESTION_QUERY_DEFAULTS,
  useSurveyStatistics,
} from '@/features/survey-question';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';

export default function SurveyStatisticsPage() {
  const { t } = useTranslation('surveyQuestion');
  const f = useFormatter();
  const { params, set, setPage, reset } = useListParams(SURVEY_QUESTION_QUERY_DEFAULTS);
  const size = usePageSize();
  const query = useMemo(
    () => withPageSize(sanitizeSurveyQuestionQuery(params), size),
    [params, size],
  );
  const { data: page, error, refetch, isPlaceholderData } = useSurveyStatistics(query);

  // 없는 페이지면(예: ?page=99) 마지막 페이지로
  useEffect(() => {
    if (page && page.totalPages > 0 && query.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, query.page, setPage]);

  const { page: _page, ...filters } = query;

  const content = () => {
    if (error && !page) {
      return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    }
    if (!page) {
      return (
        <SkeletonArea>
          <Skeleton className="h-72" />
        </SkeletonArea>
      );
    }
    return (
      <>
        <ListTotal>{t('total', { value: f.number(page.totalElements) })}</ListTotal>
        {page.content.length === 0 ? (
          <Card>
            <EmptyState message={t('noResult')} />
          </Card>
        ) : (
          <div
            className={cn(
              'grid grid-cols-1 items-start gap-4 lg:grid-cols-2',
              isPlaceholderData && 'opacity-60 transition-opacity',
            )}
          >
            {page.content.map((question) => (
              <QuestionStatisticsCard key={question.questionId} question={question} />
            ))}
          </div>
        )}
        <Pagination
          page={page.page}
          totalPages={page.totalPages}
          onChange={(next) => setPage(next)}
          className="justify-center"
        />
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('statistics.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('statistics.description')}</p>
      </div>
      <Card>
        {/* 조건이 바뀌면(뒤로 가기·지우기) 선택 상자도 그 값으로 다시 그린다 */}
        <QuestionFilterForm
          key={JSON.stringify(filters)}
          filters={filters}
          onSubmit={(next) => set(next)}
          onReset={reset}
        />
      </Card>
      {content()}
    </div>
  );
}
