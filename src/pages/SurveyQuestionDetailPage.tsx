/**
 * 설문 문항 상세 화면 (`/survey-questions/:questionId`, 매니저 이상). 바꾸는 것은 관리자 이상만 할 수 있다.
 * 답변한 회원이 있는 문항은 수정 버튼을 막고 이유를 보여 준다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import {
  QuestionDetailCards,
  QuestionStatusBadge,
  useSurveyQuestion,
  VisibilityButton,
} from '@/features/survey-question';
import { usePermission } from '@/shared/auth/usePermission';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function SurveyQuestionDetailPage() {
  const { t } = useTranslation('surveyQuestion');
  const { questionId = '' } = useParams();
  const canEdit = usePermission('survey:edit');
  const { data, error, refetch } = useSurveyQuestion(questionId);
  // 목록에서 넘어왔으면 그때의 검색 조건으로 돌아간다
  const state = (useLocation().state ?? {}) as { listSearch?: string };

  const listPath = { pathname: '/survey-questions', search: state.listSearch ?? '' };

  return (
    <div className="detail-bands flex max-w-6xl flex-col gap-4">
      <Link
        to={listPath}
        className={buttonVariants({
          variant: 'outline',
          size: 'sm',
          className: 'self-start max-md:h-10',
        })}
      >
        {t('backToList')}
      </Link>
      {data ? (
        <>
          <div className="detail-head flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold break-all">{data.question}</h1>
              <QuestionStatusBadge visible={data.visible} />
            </div>
          </div>
          {canEdit && data.answered && (
            <p className="text-sm text-muted-foreground">{t('detail.locked')}</p>
          )}
          {canEdit && !data.answered && !data.visible && (
            <p className="text-sm text-muted-foreground">{t('detail.hidden')}</p>
          )}
          <QuestionDetailCards question={data} canEdit={canEdit} />
          {canEdit && (
            <div className="flex flex-wrap justify-end gap-2">
              <VisibilityButton question={data} />
              {data.answered ? (
                <Button disabled>{t('action.edit')}</Button>
              ) : (
                <Link
                  to={`/survey-questions/${data.questionId}/edit`}
                  state={state}
                  className={buttonVariants()}
                >
                  {t('action.edit')}
                </Link>
              )}
            </div>
          )}
        </>
      ) : error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <Card>
          <SkeletonArea>
            <SkeletonText lines={8} />
          </SkeletonArea>
        </Card>
      )}
    </div>
  );
}
