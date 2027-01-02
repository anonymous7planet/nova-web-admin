import {
  EMPTY_CHOICE,
  EMPTY_FORM,
  orderSchema,
  surveyQuestionSchema,
  toFormValues,
  toSaveRequest,
  type SurveyQuestionFormValues,
} from './surveyQuestionForm';
import { sanitizeSurveyQuestionQuery, toRequestParams } from './surveyQuestionQuery';

const choice = (text: string, textEn: string) => ({
  ...EMPTY_CHOICE,
  text,
  textEn,
  textJa: 'ja',
  textZh: 'zh',
});
const REST = choice('집에서 쉬기', 'Resting');
const TRIP = choice('여행', 'Trip');
const VALID: SurveyQuestionFormValues = {
  ...EMPTY_FORM,
  category: 'LEISURE',
  question: '주말은 어떻게 보내나요?',
  questionEn: 'How do you spend weekends?',
  questionJa: '週末',
  questionZh: '周末',
  choices: [REST, TRIP],
};

it.each<[string, Partial<SurveyQuestionFormValues>, [string, string][]]>([
  ['모두 맞음', {}, []],
  ['분류를 고르지 않음', { category: '' }, [['category', 'validation.select']]],
  ['영어 질문 없음', { questionEn: ' ' }, [['questionEn', 'validation.required']]],
  ['질문 50자', { question: '가'.repeat(50) }, []],
  ['질문 51자', { questionZh: '가'.repeat(51) }, [['questionZh', 'validation.tooLong']]],
  ['일본어 질문 없음', { questionJa: '' }, [['questionJa', 'validation.required']]],
  ['주관식은 보기를 검사하지 않음', { type: 'TEXT', choices: [EMPTY_CHOICE, EMPTY_CHOICE] }, []],
  [
    '보기 51자',
    { choices: [REST, choice('가'.repeat(51), 'a')] },
    [['choices.1.text', 'validation.tooLong']],
  ],
  [
    '보기의 영어 없음',
    { choices: [REST, choice('여행', '')] },
    [['choices.1.textEn', 'validation.required']],
  ],
  [
    '한국어 보기가 같음 (앞뒤 빈칸은 무시)',
    { choices: [REST, choice(' 집에서 쉬기 ', 'Home')] },
    [['choices.1.text', 'surveyQuestion:form.duplicated']],
  ],
  [
    '영어 보기가 같음',
    { choices: [REST, TRIP, choice('쉬기', 'Resting')] },
    [['choices.2.textEn', 'surveyQuestion:form.duplicated']],
  ],
])('입력 규칙: %s', (_name, overrides, issues) => {
  const result = surveyQuestionSchema.safeParse({ ...VALID, ...overrides });
  expect(
    (result.error?.issues ?? []).map(({ path, message }) => [path.join('.'), message]),
  ).toEqual(issues);
});

it.each([
  ['', 'validation.required'],
  ['1.5', 'validation.wholeNumber'],
  ['999999', undefined],
  ['1000000', 'surveyQuestion:order.tooLarge'],
])('순서 규칙: "%s"', (sortOrder, message) => {
  expect(orderSchema.safeParse({ sortOrder }).error?.issues[0]?.message).toBe(message);
});

it('주관식은 보기를 보내지 않는다', () => {
  const form = surveyQuestionSchema.parse({ ...VALID, type: 'TEXT' });
  expect(toSaveRequest(form)).toMatchObject({ type: 'TEXT', choices: [] });
});

it('받은 값은 폼으로 되돌린다', () => {
  const request = toSaveRequest(surveyQuestionSchema.parse(VALID));
  expect(
    toFormValues({
      ...request,
      questionId: 1,
      categoryName: '여가와 취미',
      sortOrder: 10,
      importance: 2,
      compare: 'SAME',
      visible: false,
      answered: false,
    }),
  ).toEqual(VALID);
});

it('주소의 잘못된 조건은 빼고 보낸다', () => {
  const query = sanitizeSurveyQuestionQuery({
    category: 'WRONG',
    visible: 'false',
    type: 'TEXT',
    page: 1,
  });
  expect(toRequestParams(query)).toEqual({ visible: 'false', type: 'TEXT', page: 1 });
});
