/** FAQ 등록·수정 폼의 입력 규칙과 서버 값 변환 */
import { z } from 'zod';
import { MAX_LIMIT } from '@/shared/utils/limitValue';
import { SITES } from '@/shared/utils/siteContent';
import { FAQ_CATEGORIES, type FaqCategory, type FaqResponse, type SaveRequest } from './types';

export const QUESTION_MAX = 200;
export const ANSWER_MAX = 2000;

const text = (max: number) => z.string().trim().max(max, 'validation.tooLong');
const required = (max: number) => text(max).min(1, 'validation.required');

export const faqSchema = z.object({
  site: z.string().min(1, 'validation.select'),
  /** 처음에는 비어 있어 직접 골라야 한다 */
  category: z
    .string()
    .refine((value) => FAQ_CATEGORIES.some((code) => code === value), 'validation.select'),
  question: required(QUESTION_MAX),
  questionEn: required(QUESTION_MAX),
  questionJa: text(QUESTION_MAX),
  questionZh: text(QUESTION_MAX),
  answer: required(ANSWER_MAX),
  answerEn: required(ANSWER_MAX),
  answerJa: text(ANSWER_MAX),
  answerZh: text(ANSWER_MAX),
  sortOrder: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .refine((value) => value === '' || /^\d+$/.test(value), 'validation.wholeNumber')
    .refine((value) => !(Number(value) > MAX_LIMIT), 'validation.numberTooLarge'),
});
export type FaqFormValues = z.infer<typeof faqSchema>;

export const EMPTY_FORM: FaqFormValues = {
  site: SITES[0],
  category: '',
  question: '',
  questionEn: '',
  questionJa: '',
  questionZh: '',
  answer: '',
  answerEn: '',
  answerJa: '',
  answerZh: '',
  sortOrder: '0',
};

/** 서버 값 → 폼 */
export const toFormValues = (faq: FaqResponse): FaqFormValues => ({
  site: faq.site,
  category: faq.category,
  question: faq.question,
  questionEn: faq.questionEn,
  questionJa: faq.questionJa ?? '',
  questionZh: faq.questionZh ?? '',
  answer: faq.answer,
  answerEn: faq.answerEn,
  answerJa: faq.answerJa ?? '',
  answerZh: faq.answerZh ?? '',
  sortOrder: String(faq.sortOrder),
});

/** 폼 → 등록·수정 요청. 빈 글자는 null 로 보낸다 */
export const toSaveRequest = (form: FaqFormValues): SaveRequest => ({
  ...form,
  category: form.category as FaqCategory,
  questionJa: form.questionJa || null,
  questionZh: form.questionZh || null,
  answerJa: form.answerJa || null,
  answerZh: form.answerZh || null,
  sortOrder: Number(form.sortOrder),
});
