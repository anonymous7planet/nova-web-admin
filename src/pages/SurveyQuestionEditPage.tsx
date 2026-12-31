/**
 * 설문 문항 수정 화면 (`/survey-questions/:questionId/edit`, 관리자 이상)
 */
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router';
import { QuestionForm, QuestionStatusBadge, useSurveyQuestion } from '@/features/survey-question';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { SkeletonArea, SkeletonText } from '@/shared/ui/Skeleton';

export default function SurveyQuestionEditPage() {
  const { t } = useTranslation('surveyQuestion');
  const { questionId = '' } = useParams();
  const navigate = useNavigate();
  // 목록의 검색 조건을 상세 화면에 돌려준다
  const { state } = useLocation();
  const { data, error, refetch, isFetchedAfterMount } = useSurveyQuestion(questionId);
  const back = () => void navigate(`/survey-questions/${questionId}`, { state, replace: true });

  const content = () => {
    if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    // 통째로 저장하므로, 기억해 둔 옛 값이 아니라 방금 받은 값으로 폼을 채운다
    if (!data || !isFetchedAfterMount) {
      return (
        <Card>
          <SkeletonArea>
            <SkeletonText lines={8} />
          </SkeletonArea>
        </Card>
      );
    }
    // 주소로 바로 들어왔거나, 입력하는 사이 회원이 답변했을 때
    if (data.answered) {
      return (
        <Card>
          <p>{t('detail.locked')}</p>
          <Button variant="outline" className="mt-4" onClick={back}>
            {t('backToDetail')}
          </Button>
        </Card>
      );
    }
    return <QuestionForm question={data} onDone={back} onCancel={back} />;
  };

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="page-header">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">{t('form.editTitle')}</h1>
          {data && <QuestionStatusBadge visible={data.visible} />}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{t('form.editHint')}</p>
      </div>
      {content()}
    </div>
  );
}
