/**
 * 수동 매칭 후보 화면 (`/members/:userUuid/matching-candidates`, 관리자 이상)
 *
 * 고른 회원과 이어 줄 수 있는 회원을 점수순으로 보고 소개한다. 소개할 수 없는 회원이면 서버 문구를 보여 준다.
 */
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import { CandidateTable, useMatchingCandidates } from '@/features/manual-matching';
import { useMember } from '@/features/member';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';
import { useNickname } from '@/shared/hooks/useNickname';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';

const QUERY_DEFAULTS: { page: number } = { page: 0 };

export default function MatchingCandidatesPage() {
  const { t } = useTranslation('manualMatching');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const nicknameOf = useNickname();
  const { userUuid = '' } = useParams();
  const { state } = useLocation();
  const { params, setPage } = useListParams(QUERY_DEFAULTS);
  const member = useMember(userUuid);
  const candidates = useMatchingCandidates(userUuid, params.page);
  const page = candidates.data;
  // 누구와 잇는지 이름이 보여야 소개할 수 있으므로 둘 다 받은 뒤에 표를 채운다
  const nickname = member.data && nicknameOf(member.data.summary.nickname);
  const error = (!member.data && member.error) || (!page && candidates.error);

  // 없는 페이지면(예: 마지막 후보를 소개한 뒤) 마지막 페이지로
  useEffect(() => {
    if (page && page.totalPages > 0 && params.page >= page.totalPages) {
      setPage(page.totalPages - 1, { replace: true });
    }
  }, [page, params.page, setPage]);

  const retry = () => {
    if (member.error) void member.refetch();
    if (candidates.error) void candidates.refetch();
  };

  return (
    <div className="flex flex-col gap-4">
      <Link
        to={`/members/${encodeURIComponent(userUuid)}`}
        state={state}
        className={buttonVariants({
          variant: 'outline',
          size: 'sm',
          className: 'self-start max-md:h-10',
        })}
      >
        {t('candidates.back')}
      </Link>
      <div className="page-header">
        <h1 className="text-2xl font-bold break-all">
          {nickname ? t('candidates.title', { name: nickname }) : t('candidates.titleLoading')}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('candidates.description')}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('candidates.scoreGuide')}{' '}
          <Link to="/matching-weights" className="text-primary underline-offset-2 hover:underline">
            {t('candidates.weightLink')}
          </Link>
        </p>
      </div>
      {error ? (
        <ErrorState message={error.message} onRetry={retry} />
      ) : (
        <>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {page
              ? t('candidates.total', { value: f.number(page.totalElements) })
              : tc('state.loading')}
          </p>
          <CandidateTable
            member={{ userUuid, nickname: nickname ?? '' }}
            rows={nickname ? page?.content : undefined}
            className={candidates.isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}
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
