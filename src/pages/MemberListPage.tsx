/**
 * 회원 목록 화면 (매니저 이상)
 *
 * | 주소 | 목록 |
 * |---|---|
 * | `/members` | 전체 회원. 가입 승인을 기다리는 회원과 반려한 회원은 여기에만 나온다 |
 * | `/members/general` | 일반회원 |
 * | `/members/date` | 소개팅 회원 |
 * | `/members/match` | 맞선 회원 (관리자 이상) |
 *
 * - 조건은 주소에 담는다 → `useListParams`
 * - 이메일·휴대폰으로 찾기는 구분 없이 찾으므로 전체 회원에만 둔다
 * - 이메일·휴대폰은 개인정보라 주소에 담지 않고 따로 찾는다. 찾은 결과가 있으면 목록 대신 보여 준다
 */
import { usePageSize, withPageSize } from '@/shared/hooks/usePageSize';
import { ListTotal } from '@/shared/ui/ListTotal';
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
  type MemberType,
} from '@/features/member';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';

export interface MemberListPageProps {
  /** 회원 구분. 없으면 전체 회원 */
  type?: MemberType;
}

export default function MemberListPage({ type }: MemberListPageProps) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { params, set, setPage, reset } = useListParams(MEMBER_QUERY_DEFAULTS);
  const canViewMatch = usePermission('member:viewMatch');
  const scope = useMemo(() => ({ type, canViewMatch }), [type, canViewMatch]);
  const size = usePageSize();
  // 이름은 개인정보라 주소에 담지 않는다
  const [name, setName] = useState('');
  const query = useMemo(
    () => withPageSize({ ...sanitizeMemberQuery(params, scope), ...(name && { name }) }, size),
    [params, scope, name, size],
  );
  const members = useMembers(query, type);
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
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t(`title.${type ?? 'ALL'}`)}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t(`description.${type ?? 'ALL'}`)}</p>
        {!type && !canViewMatch && (
          <p className="mt-1 text-sm text-muted-foreground">{t('matchHidden')}</p>
        )}
      </div>
      <Card>
        {/* 조건이 바뀌면(뒤로 가기·지우기) 입력칸도 그 값으로 다시 그린다 */}
        <MemberFilters
          key={JSON.stringify(filters)}
          scope={scope}
          query={query}
          onSubmit={({ name: nextName = '', ...next }) => {
            setFound(null);
            setName(nextName);
            set(next);
          }}
          onReset={() => {
            setFound(null);
            setName('');
            reset();
          }}
        />
        {!type && (
          <>
            <hr className="my-4 border-border" />
            <ContactSearchForm onFound={setFound} />
          </>
        )}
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
          <ListTotal>
            {page ? t('total', { value: f.number(page.totalElements) }) : tc('state.loading')}
          </ListTotal>
          <MemberTable
            rows={page?.content}
            hideServiceMode={type !== undefined}
            showIntroduction={type === 'DATE' || type === 'MATCH'}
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
