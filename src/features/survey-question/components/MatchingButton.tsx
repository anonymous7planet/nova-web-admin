/**
 * 설문 문항 매칭 설정(중요도, 비교 방법) 변경 버튼과 팝업
 *
 * @example <MatchingButton question={question} />
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { RadioGroup } from '@/shared/ui/RadioGroup';
import { useChangeSurveyQuestionMatching } from '../hooks/useSurveyQuestions';
import { COMPARES, IMPORTANCES, type SurveyCompare, type SurveyQuestion } from '../model/types';

export function MatchingButton({ question }: { question: SurveyQuestion }) {
  const { t } = useTranslation('surveyQuestion');
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {t('action.matching')}
      </Button>
      <Modal
        open={open}
        onClose={close}
        closeOnBackdrop={false}
        title={t('action.matching')}
        fullOnPhone
      >
        <MatchingForm question={question} onClose={close} />
      </Modal>
    </>
  );
}

function MatchingForm({ question, onClose }: { question: SurveyQuestion; onClose: () => void }) {
  const { t } = useTranslation('surveyQuestion');
  const { t: tc } = useTranslation();
  const change = useChangeSurveyQuestionMatching();
  const [importance, setImportance] = useState(question.importance);
  const [compare, setCompare] = useState(question.compare);
  const unchanged = importance === question.importance && compare === question.compare;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // 실패하면 공통 오류 처리기가 서버 문구를 보여 준다
    change.mutate(
      { questionId: question.questionId, request: { importance, compare } },
      {
        onSuccess: () => {
          toast.success(t('matching.done'));
          onClose();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="break-words">{question.question}</p>
      <div>
        <p className="font-medium">{t('field.importance')}</p>
        <RadioGroup
          name="importance"
          label={t('field.importance')}
          options={IMPORTANCES.map((value) => ({
            value: String(value),
            label: t(`importance.${value}`),
          }))}
          value={String(importance)}
          onChange={(event) => setImportance(Number(event.target.value))}
        />
        <p className="text-sm text-muted-foreground">{t('matching.importanceHint')}</p>
      </div>
      <div>
        <p className="font-medium">{t('field.compare')}</p>
        <RadioGroup
          name="compare"
          label={t('field.compare')}
          options={COMPARES.map((value) => ({ value, label: t(`matching.${value}`) }))}
          value={compare}
          onChange={(event) => setCompare(event.target.value as SurveyCompare)}
        />
        <p className="text-sm text-muted-foreground">{t('matching.compareHint')}</p>
      </div>
      <p className="text-sm text-muted-foreground">{t('matching.applyHint')}</p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          {tc('button.cancel')}
        </Button>
        <Button type="submit" disabled={unchanged} loading={change.isPending}>
          {tc('button.save')}
        </Button>
      </div>
    </form>
  );
}
