/**
 * 설문 문항 상세: 설정과 언어별 질문·보기. 글자는 HTML 로 넣지 않고 글자로만 보여 준다.
 *
 * @example <QuestionDetailCards question={question} canEdit={canEdit} />
 */
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui/Card';
import { LocalizedTextTable } from '@/shared/ui/LocalizedTextTable';
import type { SurveyQuestion } from '../model/types';
import { MatchingButton } from './MatchingButton';
import { OrderButton } from './OrderButton';

export interface QuestionDetailCardsProps {
  question: SurveyQuestion;
  /** 순서와 매칭 설정 변경 버튼을 보여 줄지 */
  canEdit: boolean;
}

export function QuestionDetailCards({ question, canEdit }: QuestionDetailCardsProps) {
  const { t } = useTranslation('surveyQuestion');
  const isText = question.type === 'TEXT';
  const settings = [
    [t('field.questionId'), question.questionId],
    [t('field.category'), question.categoryName],
    [t('field.type'), t(`type.${question.type}`)],
    [t('field.sortOrder'), question.sortOrder],
    // 주관식은 소개 점수에 쓰지 않는다
    ...(isText
      ? []
      : [
          [t('field.importance'), t(`importance.${question.importance as 1 | 2 | 3}`)] as const,
          [t('field.compare'), t(`matching.${question.compare}`)] as const,
        ]),
    [t('field.answered'), t(`answered.${question.answered}`)],
  ] as const;

  return (
    <>
      <Card as="section" title={t('detail.settings')}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm lg:grid-cols-3">
          {settings.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1">{value}</dd>
            </div>
          ))}
        </dl>
        {canEdit && (
          <div className="mt-4 flex flex-wrap gap-2">
            <OrderButton question={question} />
            {!isText && <MatchingButton question={question} />}
          </div>
        )}
      </Card>
      <Card as="section" title={t('detail.texts')}>
        <LocalizedTextTable
          caption={t('detail.texts')}
          fields={[
            {
              key: 'question',
              header: t('field.question'),
              className: 'min-w-48',
              textOf: ({ suffix }) => question[`question${suffix}`],
            },
            ...(question.content
              ? [
                  {
                    key: 'content',
                    header: t('field.content'),
                    className: 'min-w-48',
                    textOf: ({ suffix }: { suffix: '' | 'En' | 'Ja' | 'Zh' }) =>
                      question[`content${suffix}`] ?? null,
                  },
                ]
              : []),
            ...question.choices.map((choice, index) => ({
              key: `choice${index}`,
              header: t('field.choice', { no: index + 1 }),
              className: 'min-w-32',
              textOf: ({ suffix }: { suffix: '' | 'En' | 'Ja' | 'Zh' }) => choice[`text${suffix}`],
            })),
          ]}
        />
      </Card>
    </>
  );
}
