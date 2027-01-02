/**
 * 설문 문항 하나의 답변 분포: 보기마다 막대, 답변 수, 비율.
 * 답변한 회원이 적어 서버가 가렸으면(`hidden`) 막대 대신 안내를 보여 준다.
 *
 * @example <QuestionStatisticsCard question={question} />
 */
import { useTranslation } from 'react-i18next';
import { usePermission } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import type { SurveyQuestionStatistics } from '../model/types';
import { QuestionStatusBadge } from './QuestionStatusBadge';
import { TextAnswersButton } from './TextAnswersButton';

export function QuestionStatisticsCard({ question }: { question: SurveyQuestionStatistics }) {
  const { t } = useTranslation('surveyQuestion');
  const f = useFormatter();
  const canReadTexts = usePermission('survey:edit');
  const percent = (rate: number) => f.percent(rate / 100, 1);

  return (
    <Card
      as="section"
      title={<span className="text-base break-words text-foreground">{question.question}</span>}
      description={t('statistics.summary', {
        category: question.categoryName,
        value: f.number(question.answers),
      })}
      actions={<QuestionStatusBadge visible={question.visible} />}
    >
      {question.hidden ? (
        <p className="rounded-lg bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
          {t('statistics.hidden')}
        </p>
      ) : question.type === 'TEXT' ? (
        canReadTexts && (
          <TextAnswersButton questionId={question.questionId} question={question.question} />
        )
      ) : (
        <ol className="flex flex-col gap-3 text-sm">
          {question.choices.map(({ choiceNo, text, count, rate }) => (
            <li key={choiceNo}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 break-words">{text}</span>
                <span className="shrink-0 tabular-nums">
                  {t('statistics.people', { value: f.number(count ?? 0) })}{' '}
                  <span className="ml-2 text-muted-foreground">{percent(rate ?? 0)}</span>
                </span>
              </div>
              {/* 막대 전체 폭이 100% */}
              <div aria-hidden className="mt-1 h-3 rounded-sm bg-muted">
                <div className="h-3 rounded-r-sm bg-primary" style={{ width: `${rate ?? 0}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
