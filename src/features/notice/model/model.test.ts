import {
  EMPTY_FORM,
  noticeSchema,
  toFormValues,
  toSaveRequest,
  type NoticeFormValues,
} from './noticeForm';
import { sanitizeNoticeQuery, toRequestParams } from './noticeQuery';

const VALID: NoticeFormValues = {
  ...EMPTY_FORM,
  site: 'NOVA_WEB',
  title: '점검 안내',
  titleEn: 'Notice',
  content: '첫 줄\n둘째 줄',
  contentEn: 'Body',
  publishAt: '2026-12-24T10:00',
};

it.each<[string, Partial<NoticeFormValues>, string[][]]>([
  ['모두 맞음', {}, []],
  ['사이트를 고르지 않음', { site: '' }, [['site', 'validation.select']]],
  ['한국어 제목 없음', { title: ' ' }, [['title', 'validation.required']]],
  ['제목 100자', { titleEn: 'a'.repeat(100) }, []],
  ['제목 101자', { titleJa: '가'.repeat(101) }, [['titleJa', 'validation.tooLong']]],
  ['영어 본문 없음', { contentEn: '' }, [['contentEn', 'validation.required']]],
  ['본문 5,000자', { content: '가'.repeat(5000) }, []],
  ['본문 5,001자', { contentZh: '가'.repeat(5001) }, [['contentZh', 'validation.tooLong']]],
  ['게시 일시 없음', { publishAt: '' }, [['publishAt', 'validation.required']]],
  ['잘못된 일시', { publishAt: '20262-12-24T10:00' }, [['publishAt', 'notice:form.dateTime']]],
])('입력 규칙: %s', (_name, overrides, issues) => {
  const result = noticeSchema.safeParse({ ...VALID, ...overrides });
  expect((result.error?.issues ?? []).map(({ path, message }) => [path[0], message])).toEqual(
    issues,
  );
});

it('빈 글자는 null 로 보내고, 받은 값은 폼으로 되돌린다', () => {
  const request = toSaveRequest(noticeSchema.parse(VALID));
  expect(request).toMatchObject({ publishAt: '2026-12-24 10:00:00', titleJa: null, pinned: false });
  expect(
    toFormValues({
      ...request,
      noticeId: 1,
      siteName: 'Nova앱',
      status: 'HIDDEN',
      visible: false,
    }),
  ).toEqual(VALID);
});

it('주소의 잘못된 조건은 빼고 보낸다', () => {
  const query = sanitizeNoticeQuery({ site: 'NOVA_WEB', status: 'ENDED', page: 1 });
  expect(toRequestParams(query)).toEqual({ site: 'NOVA_WEB', page: 1 });
});
