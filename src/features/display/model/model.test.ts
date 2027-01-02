import {
  displaySchema,
  EMPTY_FORM,
  toFormValues,
  toSaveRequest,
  type DisplayFormValues,
} from './displayForm';
import { sanitizeDisplayQuery, toRequestParams } from './displayQuery';
import type { DisplayResponse } from './types';

const VALID: DisplayFormValues = {
  ...EMPTY_FORM,
  site: 'NOVA_WEB',
  title: '점검 안내',
  titleEn: 'Notice',
  content: '첫 줄\n둘째 줄',
  contentEn: 'Body',
  startAt: '2026-12-24T10:00',
  endAt: '2026-12-31T18:00',
};
const issuesOf = (overrides: Partial<DisplayFormValues>) =>
  (displaySchema.safeParse({ ...VALID, ...overrides }).error?.issues ?? []).map(
    ({ path, message }) => [path[0], message],
  );
const BUTTON = 'display:form.buttonIncomplete';
const LINK = 'display:form.link';
const button = (linkUrl: string) => ({ buttonText: '보기', buttonTextEn: 'See', linkUrl });

describe('팝업·배너 입력 규칙', () => {
  it.each<[Partial<DisplayFormValues>, string[][]]>([
    [{}, []],
    [{ title: ' ' }, [['title', 'validation.required']]],
    [{ title: '가'.repeat(100) }, []],
    [{ titleJa: '가'.repeat(101) }, [['titleJa', 'validation.tooLong']]],
    [{ content: '가'.repeat(1000) }, []],
    [{ contentZh: '가'.repeat(1001) }, [['contentZh', 'validation.tooLong']]],
    // 기간
    [{ endAt: '2026-12-24T10:01' }, []],
    [{ endAt: '2026-12-24T10:00' }, [['endAt', 'display:form.periodOrder']]],
    [{ startAt: '' }, [['startAt', 'validation.required']]],
    [{ endAt: '20262-12-24T10:00' }, [['endAt', 'display:form.dateTime']]],
    // 본문은 팝업만 필수
    [{ contentEn: '' }, [['contentEn', 'display:form.contentRequired']]],
    [{ shape: 'BOTTOM_POPUP', content: '' }, [['content', 'display:form.contentRequired']]],
    [{ shape: 'TOP_BANNER', content: '', contentEn: '' }, []],
    // 버튼은 글자와 링크를 함께
    [button('/notices'), []],
    [
      { buttonText: '보기' },
      [
        ['buttonTextEn', BUTTON],
        ['linkUrl', BUTTON],
      ],
    ],
    [
      { linkUrl: '/notices' },
      [
        ['buttonText', BUTTON],
        ['buttonTextEn', BUTTON],
      ],
    ],
    // 링크
    [button('/'), []],
    [button('https://example.com/a?b=1&c=2'), []],
    [button('http://example.com'), [['linkUrl', LINK]]],
    [button('//example.com'), [['linkUrl', LINK]]],
    [button('/\\example.com'), [['linkUrl', LINK]]],
    [button('javascript:alert(1)'), [['linkUrl', LINK]]],
    // 순서
    [{ sortOrder: '10' }, []],
    [{ sortOrder: '11' }, [['sortOrder', 'validation.select']]],
    [{ sortOrder: '' }, [['sortOrder', 'validation.select']]],
  ])('%j → %j', (overrides, issues) => {
    expect(issuesOf(overrides)).toEqual(issues);
  });

  it('필수 항목이 비어 있어도 기간 오류를 함께 알려 준다', () => {
    expect(issuesOf({ title: '', endAt: '2026-12-01T00:00' })).toEqual([
      ['title', 'validation.required'],
      ['endAt', 'display:form.periodOrder'],
    ]);
  });
});

it('일시는 시간대를 바꾸지 않고 서버 형식으로, 빈 글자는 null 로 보낸다', () => {
  const request = toSaveRequest(displaySchema.parse(VALID));
  expect(request).toMatchObject({
    startAt: '2026-12-24 10:00:00',
    endAt: '2026-12-31 18:00:00',
    content: '첫 줄\n둘째 줄',
    titleJa: null,
    linkUrl: null,
    sortOrder: 1,
  });
  const response: DisplayResponse = {
    ...request,
    displayId: 1,
    siteName: 'Nova앱',
    status: 'HIDDEN',
    visible: false,
    imageUrl: null,
    imageUrlEn: null,
    imageUrlJa: null,
    imageUrlZh: null,
  };
  expect(toFormValues(response)).toEqual(VALID);
});

it('주소의 잘못된 조건은 빼고 보낸다', () => {
  const query = sanitizeDisplayQuery({
    site: 'X',
    shape: 'TOP_BANNER',
    status: 'NOPE',
    contentType: 'IMAGE',
    page: 2,
  });
  expect(toRequestParams(query)).toEqual({
    shape: 'TOP_BANNER',
    contentType: 'IMAGE',
    page: 2,
  });
});
