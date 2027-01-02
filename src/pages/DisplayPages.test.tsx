import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import DisplayCreatePage from './DisplayCreatePage';
import DisplayDetailPage from './DisplayDetailPage';
import DisplayEditPage from './DisplayEditPage';
import DisplayListPage from './DisplayListPage';

const DISPLAYS = API('/api/system/v1/admin/displays');

const display = (overrides: Record<string, unknown> = {}) => ({
  displayId: 7,
  contentType: 'TEXT',
  imageUrl: null,
  imageUrlEn: null,
  imageUrlJa: null,
  imageUrlZh: null,
  site: 'NOVA_APP',
  siteName: 'Nova앱',
  shape: 'CENTER_POPUP',
  audience: 'ALL',
  status: 'HIDDEN',
  title: '점검 <b>안내</b>',
  titleEn: 'Notice',
  titleJa: 'お知らせ',
  titleZh: null,
  content: '첫 줄 & 둘째',
  contentEn: 'Body',
  contentJa: null,
  contentZh: null,
  buttonText: null,
  buttonTextEn: null,
  buttonTextJa: null,
  buttonTextZh: null,
  linkUrl: null,
  startAt: '2026-12-24 10:00:00',
  endAt: '2026-12-31 18:00:00',
  sortOrder: 1,
  visible: false,
  ...overrides,
});

/** 팝업·배너 API. 목록 조건은 queries, 바꾸는 요청은 sent 에 쌓인다 */
function mockApi(current = display()) {
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  const bodyOf = async (request: Request) => ((await request.json()) as { body: unknown }).body;
  server.use(
    mock.get(DISPLAYS, ({ request }) => {
      queries.push(Object.fromEntries(new URL(request.url).searchParams));
      return HttpResponse.json(
        ok({
          content: [current],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        }),
      );
    }),
    mock.get(`${DISPLAYS}/:id`, () => HttpResponse.json(ok(current))),
    mock.post(DISPLAYS, async ({ request }) => {
      sent.push(['create', await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${DISPLAYS}/:id`, async ({ request, params }) => {
      sent.push(['update', params.id, await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${DISPLAYS}/:id/visibility`, async ({ request, params }) => {
      const body = (await bodyOf(request)) as { visible: boolean };
      sent.push(['visibility', params.id, body]);
      return HttpResponse.json(
        ok({ ...current, ...body, status: body.visible ? 'SCHEDULED' : 'HIDDEN' }),
      );
    }),
  );
  return { queries, sent };
}

const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

const renderPage = (route: string) =>
  renderWithProviders(
    <>
      <Routes>
        <Route path="/displays" element={<DisplayListPage />} />
        <Route path="/displays/new" element={<DisplayCreatePage />} />
        <Route path="/displays/:displayId" element={<DisplayDetailPage />} />
        <Route path="/displays/:displayId/edit" element={<DisplayEditPage />} />
      </Routes>
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const inDialog = () => within(screen.getByRole('dialog'));
const fill = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => signInAs('ROLE_ADMIN'));

describe('팝업·배너 목록', () => {
  it('HTML 을 글자 그대로 보여 주고, 조건을 주소와 요청에 담는다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/displays?status=WRONG');
    const row = within((await screen.findByText('점검 <b>안내</b>')).closest('tr')!);
    expect(row.getByText('2026-12-24 10:00 ~ 2026-12-31 18:00')).toBeInTheDocument();
    expect(row.getByText('가운데 팝업')).toBeInTheDocument();
    expect(row.getByText('꺼짐')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('상태'), 'ACTIVE');
    await user.selectOptions(screen.getByLabelText('모양'), 'TOP_BANNER');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(queries).toEqual([
        { page: '0' },
        { page: '0', status: 'ACTIVE', shape: 'TOP_BANNER' },
      ]),
    );
  });

  it('매니저에게는 등록·켜기·수정이 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi();
    const { user } = renderPage('/displays');
    const link = await screen.findByRole('link', { name: '점검 <b>안내</b>' });
    expect(screen.queryByRole('link', { name: '등록' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /켜기/ })).not.toBeInTheDocument();
    await user.click(link);
    expect(await screen.findByText('노출 설정')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '수정' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /켜기/ })).not.toBeInTheDocument();
  });

  it('확인한 뒤에만 켜고, 서버가 계산한 상태를 알려 준다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/displays');
    const turnOn = await screen.findByRole('button', { name: /켜기$/ });
    await user.click(turnOn);
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);
    await user.click(turnOn);
    await user.click(inDialog().getByRole('button', { name: '켜기' }));
    expect(await screen.findByText('켰습니다. 지금 상태: 예약')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', '7', { visible: true }]]);
  });
});

describe('팝업·배너 상세', () => {
  it('언어별 내용을 보여 주고, 비어 있으면 한국어로 보인다고 알린다', async () => {
    mockApi();
    renderPage('/displays/7');
    const table = within(await screen.findByRole('table', { name: '언어별 내용' }));
    expect(table.getByText('첫 줄 & 둘째')).toBeInTheDocument();
    expect(table.getByText('일본어').closest('tr')).toHaveTextContent(
      '일본어お知らせ한국어로 보임-',
    );
  });

  it('켜져 있으면 끌 수 있다', async () => {
    const { sent } = mockApi(display({ visible: true, status: 'ACTIVE' }));
    const { user } = renderPage('/displays/7');
    await user.click(await screen.findByRole('button', { name: /끄기$/ }));
    await user.click(inDialog().getByRole('button', { name: '끄기' }));
    expect(await screen.findByText('껐습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', '7', { visible: false }]]);
  });

  it('없는 번호면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(`${DISPLAYS}/:id`, () =>
        HttpResponse.json(
          fail({ code: 'SYSTEM-404-03', message: '존재하지 않는 팝업·배너입니다.' }),
          { status: 404 },
        ),
      ),
    );
    renderPage('/displays/999');
    expect(await screen.findByText('존재하지 않는 팝업·배너입니다.')).toBeInTheDocument();
  });
});

const fillDateTime = (name: string, date: string, time: string) => {
  fireEvent.change(screen.getByLabelText(new RegExp(`^${name} 일시 날짜`)), {
    target: { value: date },
  });
  fireEvent.change(screen.getByLabelText(new RegExp(`^${name} 일시 시각`)), {
    target: { value: time },
  });
};

describe('팝업·배너 등록', () => {
  const fillRequired = () => {
    fill('사이트*', 'NOVA_WEB');
    fill('한국어 제목*', '새 소식');
    fill('영어 제목*', 'News');
    fill('한국어 본문*', '첫 줄\n둘째 줄');
    fill('영어 본문*', 'Body');
    fillDateTime('시작', '2026-12-25', '09:00');
    fillDateTime('종료', '2026-12-26', '09:00');
  };

  it('입력한 값을 보내고 상세로 간다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/displays/new');
    fillRequired();
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(
      await screen.findByText('꺼진 상태로 등록했습니다. 확인한 뒤 켜 주세요.'),
    ).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: '언어별 내용' })).toBeInTheDocument();
    expect(sent).toEqual([
      [
        'create',
        {
          contentType: 'TEXT',
          site: 'NOVA_WEB',
          shape: 'CENTER_POPUP',
          audience: 'ALL',
          title: '새 소식',
          titleEn: 'News',
          titleJa: null,
          titleZh: null,
          content: '첫 줄\n둘째 줄',
          contentEn: 'Body',
          contentJa: null,
          contentZh: null,
          buttonText: null,
          buttonTextEn: null,
          buttonTextJa: null,
          buttonTextZh: null,
          linkUrl: null,
          startAt: '2026-12-25 09:00:00',
          endAt: '2026-12-26 09:00:00',
          sortOrder: 1,
        },
      ],
    ]);
  });

  it('필수 항목이 비었으면 보내지 않고, 띠 배너는 본문이 없어도 된다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/displays/new');
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(4);
    expect(screen.getAllByText('팝업은 본문이 필요합니다.')).toHaveLength(2);
    expect(sent).toHaveLength(0);

    fillRequired();
    fill('한국어 본문*', '');
    fill('영어 본문*', '');
    await user.selectOptions(screen.getByLabelText(/^모양/), 'TOP_BANNER');
    await user.click(screen.getByRole('button', { name: '등록' }));
    await waitFor(() => expect(sent).toHaveLength(1));
  });

  it('서버가 기간을 거절하면 종료 일시 아래에 문구를 보여 준다', async () => {
    mockApi();
    server.use(
      mock.post(DISPLAYS, () =>
        HttpResponse.json(
          fail({
            code: 'SYSTEM-400-03',
            message: '서버: 종료 일시는 시작 일시보다 늦어야 합니다.',
            displayType: 'ALERT',
          }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderPage('/displays/new');
    fillRequired();
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('서버: 종료 일시는');
    expect(screen.getByLabelText(/^종료 일시 날짜/)).toBeInvalid();
    expect(screen.getByLabelText('한국어 제목*')).toHaveValue('새 소식');
  });
});

describe('팝업·배너 수정', () => {
  it('바꾸지 않은 값까지 모두 보내고 상세로 돌아간다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/displays/7/edit');
    expect(await screen.findByLabelText(/^시작 일시 날짜/)).toHaveValue('2026-12-24');
    expect(screen.getByLabelText(/^시작 일시 시각/)).toHaveValue('10:00');
    expect(screen.getByText('8/1000')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
    fill('일본어 제목', '');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('수정했습니다.')).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: '언어별 내용' })).toBeInTheDocument();
    const { displayId, siteName, status, visible, ...rest } = display();
    // 이미지 주소는 저장 요청에 담지 않는다
    const { imageUrl: _ko, imageUrlEn: _en, imageUrlJa: _ja, imageUrlZh: _zh, ...values } = rest;
    expect([siteName, status, visible]).toEqual(['Nova앱', 'HIDDEN', false]);
    expect(sent).toEqual([['update', String(displayId), { ...values, titleJa: null }]]);
  });
});

it('이미지 종류는 한국어 이미지를 골라야 하고, 등록한 뒤 이미지를 올린다', async () => {
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf('ROLE_ADMIN') });
  const { sent } = mockApi(display({ contentType: 'IMAGE' }));
  server.use(
    mock.put(`${DISPLAYS}/:id/images/:lang`, ({ params }) => {
      sent.push(['image', params.id, params.lang]);
      return HttpResponse.json(ok(display({ contentType: 'IMAGE' })));
    }),
  );
  const { user } = renderWithProviders(
    <>
      <Routes>
        <Route path="/displays/new" element={<DisplayCreatePage />} />
        <Route path="/displays/:displayId" element={<p>상세</p>} />
      </Routes>
      <Toaster />
    </>,
    { route: '/displays/new' },
  );
  await user.selectOptions(screen.getByLabelText('종류'), '이미지');
  expect(screen.queryByLabelText('한국어 본문')).not.toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText(/^사이트/), 'NOVA_APP');
  await user.type(screen.getByLabelText(/^한국어 제목/), '안내');
  await user.type(screen.getByLabelText(/^영어 제목/), 'Notice');
  fillDateTime('시작', '2027-01-02', '10:00');
  fillDateTime('종료', '2027-01-03', '10:00');
  await user.click(screen.getByRole('button', { name: '등록' }));
  expect(await screen.findByText('한국어 이미지를 골라 주세요.')).toBeInTheDocument();
  expect(sent).toHaveLength(0);
  expect(screen.getByLabelText(/^영어 이미지/)).toHaveAccessibleName('영어 이미지');

  await user.upload(
    screen.getByLabelText(/^한국어 이미지/),
    new File(['x'], 'a.png', { type: 'image/png' }),
  );
  await user.click(screen.getByRole('button', { name: '등록' }));
  expect(await screen.findByText('상세')).toBeInTheDocument();
  expect(sent).toEqual([
    ['create', expect.objectContaining({ contentType: 'IMAGE', content: null, linkUrl: null })],
    ['image', '7', 'ko'],
  ]);
});
