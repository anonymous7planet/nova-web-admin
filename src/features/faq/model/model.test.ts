import { EMPTY_FORM, faqSchema, toFormValues, toSaveRequest, type FaqFormValues } from './faqForm';
import { sanitizeFaqQuery, toRequestParams } from './faqQuery';

const VALID: FaqFormValues = {
  ...EMPTY_FORM,
  site: 'NOVA_WEB',
  category: 'ACCOUNT',
  question: '탈퇴는 어떻게 하나요?',
  questionEn: 'How do I leave?',
  answer: '첫 줄\n둘째 줄',
  answerEn: 'Body',
  sortOrder: '10',
};

it.each<[string, Partial<FaqFormValues>, string[][]]>([
  ['모두 맞음', {}, []],
  ['사이트를 고르지 않음', { site: '' }, [['site', 'validation.select']]],
  ['분류를 고르지 않음', { category: '' }, [['category', 'validation.select']]],
  ['한국어 질문 없음', { question: ' ' }, [['question', 'validation.required']]],
  ['질문 200자', { questionEn: 'a'.repeat(200) }, []],
  ['질문 201자', { questionJa: '가'.repeat(201) }, [['questionJa', 'validation.tooLong']]],
  ['영어 답변 없음', { answerEn: '' }, [['answerEn', 'validation.required']]],
  ['답변 2,000자', { answer: '가'.repeat(2000) }, []],
  ['답변 2,001자', { answerZh: '가'.repeat(2001) }, [['answerZh', 'validation.tooLong']]],
  ['순서 없음', { sortOrder: '' }, [['sortOrder', 'validation.required']]],
  ['순서가 숫자가 아님', { sortOrder: '-1' }, [['sortOrder', 'validation.wholeNumber']]],
  ['순서 9999', { sortOrder: '9999' }, []],
  ['순서 10000', { sortOrder: '10000' }, [['sortOrder', 'faq:form.sortTooLarge']]],
])('입력 규칙: %s', (_name, overrides, issues) => {
  const result = faqSchema.safeParse({ ...VALID, ...overrides });
  expect((result.error?.issues ?? []).map(({ path, message }) => [path[0], message])).toEqual(
    issues,
  );
});

it('빈 글자는 null 로 보내고, 받은 값은 폼으로 되돌린다', () => {
  const request = toSaveRequest(faqSchema.parse(VALID));
  expect(request).toMatchObject({ sortOrder: 10, questionJa: null, answerZh: null });
  expect(toFormValues({ ...request, faqId: 1, siteName: 'Nova앱', visible: false })).toEqual(VALID);
});

it('주소의 잘못된 조건은 빼고 보낸다', () => {
  const query = sanitizeFaqQuery({ site: 'NOVA_APP', category: 'FAQ', visible: 'false', page: 1 });
  expect(toRequestParams(query)).toEqual({ site: 'NOVA_APP', visible: 'false', page: 1 });
});
