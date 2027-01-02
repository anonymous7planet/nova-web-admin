/** 설문 문항 폼의 입력 규칙과 서버 값 변환 (규칙은 서버 `SurveyQuestionDto` 와 같음) */
import { z } from 'zod';
import {
  SURVEY_CATEGORIES,
  SURVEY_TYPES,
  type SaveRequest,
  type SurveyCategory,
  type SurveyQuestion,
} from './types';

export const QUESTION_MAX = 50;
export const CHOICE_MAX = 50;
export const CONTENT_MAX = 200;
export const CHOICES_MIN = 2;
export const CHOICES_MAX = 4;
export const SORT_ORDER_MAX = 999_999;

const text = (max: number) => z.string().trim().max(max, 'validation.tooLong');
const required = (max: number) => text(max).min(1, 'validation.required');

const choiceSchema = z.object({
  text: required(CHOICE_MAX),
  textEn: required(CHOICE_MAX),
  textJa: required(CHOICE_MAX),
  textZh: required(CHOICE_MAX),
});
type ChoiceFormValues = z.infer<typeof choiceSchema>;

const commonShape = {
  /** 처음에는 비어 있어 직접 골라야 한다 */
  category: z
    .string()
    .refine((value) => SURVEY_CATEGORIES.some((code) => code === value), 'validation.select'),
  question: required(QUESTION_MAX),
  questionEn: required(QUESTION_MAX),
  questionJa: required(QUESTION_MAX),
  questionZh: required(QUESTION_MAX),
  content: text(CONTENT_MAX),
  contentEn: text(CONTENT_MAX),
  contentJa: text(CONTENT_MAX),
  contentZh: text(CONTENT_MAX),
};

const choiceQuestionSchema = z.object({
  ...commonShape,
  type: z.literal(SURVEY_TYPES[0]),
  choices: z
    .array(choiceSchema)
    .min(CHOICES_MIN)
    .max(CHOICES_MAX)
    .superRefine((choices, context) => {
      // 서버처럼 한국어와 영어만 겹치는지 본다. 뒤에 있는 칸에 알린다
      for (const name of ['text', 'textEn'] as const) {
        choices.forEach((choice, index) => {
          if (choice[name] && choices.findIndex((other) => other[name] === choice[name]) < index) {
            context.addIssue({
              code: 'custom',
              path: [index, name],
              message: 'surveyQuestion:form.duplicated',
            });
          }
        });
      }
    }),
});

/** 주관식은 보기를 보내지 않으므로 보기 칸을 검사하지 않는다 */
const textQuestionSchema = z.object({
  ...commonShape,
  type: z.literal(SURVEY_TYPES[1]),
  choices: z.array(
    z.object({ text: z.string(), textEn: z.string(), textJa: z.string(), textZh: z.string() }),
  ),
});

export const surveyQuestionSchema = z.discriminatedUnion('type', [
  choiceQuestionSchema,
  textQuestionSchema,
]);
export type SurveyQuestionFormValues = z.infer<typeof surveyQuestionSchema>;

export const EMPTY_CHOICE: ChoiceFormValues = { text: '', textEn: '', textJa: '', textZh: '' };

export const EMPTY_FORM: SurveyQuestionFormValues = {
  category: '',
  type: 'CHOICE',
  question: '',
  questionEn: '',
  questionJa: '',
  questionZh: '',
  content: '',
  contentEn: '',
  contentJa: '',
  contentZh: '',
  choices: [EMPTY_CHOICE, EMPTY_CHOICE],
};

/** 서버 값 → 폼 */
export const toFormValues = (question: SurveyQuestion): SurveyQuestionFormValues => ({
  category: question.category,
  type: question.type,
  question: question.question,
  questionEn: question.questionEn,
  questionJa: question.questionJa ?? '',
  questionZh: question.questionZh ?? '',
  content: question.content ?? '',
  contentEn: question.contentEn ?? '',
  contentJa: question.contentJa ?? '',
  contentZh: question.contentZh ?? '',
  choices:
    question.type === 'TEXT'
      ? [EMPTY_CHOICE, EMPTY_CHOICE]
      : question.choices.map((choice) => ({
          text: choice.text,
          textEn: choice.textEn,
          textJa: choice.textJa ?? '',
          textZh: choice.textZh ?? '',
        })),
});

/** 폼 → 등록·수정 요청. 빈 글자는 null 로 보낸다 */
export const toSaveRequest = (form: SurveyQuestionFormValues): SaveRequest => ({
  category: form.category as SurveyCategory,
  question: form.question,
  questionEn: form.questionEn,
  type: form.type,
  questionJa: form.questionJa || null,
  questionZh: form.questionZh || null,
  content: form.content || null,
  contentEn: form.contentEn || null,
  contentJa: form.contentJa || null,
  contentZh: form.contentZh || null,
  choices:
    form.type === 'TEXT'
      ? []
      : form.choices.map((choice) => ({
          text: choice.text,
          textEn: choice.textEn,
          textJa: choice.textJa || null,
          textZh: choice.textZh || null,
        })),
});

/** 순서 변경 폼 */
export const orderSchema = z.object({
  sortOrder: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .refine((value) => value === '' || /^\d+$/.test(value), 'validation.wholeNumber')
    .refine((value) => !(Number(value) > SORT_ORDER_MAX), 'surveyQuestion:order.tooLarge'),
});
export type OrderFormValues = z.infer<typeof orderSchema>;
