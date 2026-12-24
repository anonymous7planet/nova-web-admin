/**
 * 회원 목록 화면 (`/members`, 매니저 이상)
 *
 * - 조건은 주소에 담는다 → `useListParams`
 * - 이메일·휴대폰은 개인정보라 주소에 담지 않고 따로 찾는다. 찾은 결과가 있으면 목록 대신 보여 준다
 */
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ContactSearchForm,
  MEMBER_QUERY_DEFAULTS,
  MemberFilters,
  MemberTable,
  sanitizeMemberQuery,
  useMembers,
  type MemberSummary,
} from '@/features/member';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';

export default function MemberListPage() {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { params, set, setPage, reset } = useListParams(MEMBER_QUERY_DEFAULTS);
  const query = useMemo(() => sanitizeMemberQuery(params), [params]);
  const members = useMembers(query);
  const page = members.data;
  const [found, setFound] = useState<MemberSummary[] | null>(null);

  // 없는 페이지면(예: ?page=99) 마지막 페이지로
  useEffect(() => {
    if (page && page.totalPages > 0 && query.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, query.page, setPage]);

  const { page: _page, ...filters } = query;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <Card>
        {/* 조건이 바뀌면(뒤로 가기·지우기) 입력칸도 그 값으로 다시 그린다 */}
        <MemberFilters
          key={JSON.stringify(filters)}
          query={query}
          onSubmit={(next) => {
            setFound(null);
            set(next);
          }}
          onReset={() => {
            setFound(null);
            reset();
          }}
        />
        <hr className="my-4 border-border" />
        <ContactSearchForm onFound={setFound} />
      </Card>

      {found ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {t('contact.result', { value: found.length })}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="max-md:h-10"
              onClick={() => setFound(null)}
            >
              {t('backToList')}
            </Button>
          </div>
          <MemberTable rows={found} empty={<EmptyState message={t('contact.empty')} />} />
        </>
      ) : members.error ? (
        <ErrorState message={members.error.message} onRetry={() => void members.refetch()} />
      ) : (
        <>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {page ? t('total', { value: f.number(page.totalElements) }) : tc('state.loading')}
          </p>
          <MemberTable
            rows={page?.content}
            className={members.isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}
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
