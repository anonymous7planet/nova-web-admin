/**
 * 주관식 답 보기 버튼과 팝업 (관리자 이상). 누가 썼는지는 나오지 않는다.
 *
 * @example <TextAnswersButton questionId={1} question="주말은?" />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Modal } from '@/shared/ui/Modal';
import { Pagination } from '@/shared/ui/Pagination';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { useSurveyTexts } from '../hooks/useSurveyQuestions';

export function TextAnswersButton({
  questionId,
  question,
}: {
  questionId: number;
  question: string;
}) {
  const { t } = useTranslation('surveyQuestion');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" className="max-md:h-10" onClick={() => setOpen(true)}>
        {t('statistics.viewTexts')}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={question} fullOnPhone>
        <TextAnswers questionId={questionId} />
      </Modal>
    </>
  );
}

function TextAnswers({ questionId }: { questionId: number }) {
  const [page, setPage] = useState(0);
  const { data, error, refetch } = useSurveyTexts(questionId, page);

  if (error && !data) {
    return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  }
  if (!data) {
    return (
      <SkeletonArea>
        <Skeleton className="h-40" />
      </SkeletonArea>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border text-sm">
        {data.content.map(({ text }, index) => (
          // 답에는 번호가 없어 자리로 구분한다
          <li key={index} className="py-2 break-words whitespace-pre-wrap">
            {text}
          </li>
        ))}
      </ul>
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onChange={setPage}
        className="justify-center"
      />
    </div>
  );
}
