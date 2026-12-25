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
import NoticeCreatePage from './NoticeCreatePage';
import NoticeDetailPage from './NoticeDetailPage';
import NoticeEditPage from './NoticeEditPage';
import NoticeListPage from './NoticeListPage';

const NOTICES = API('/api/system/v1/admin/notices');

const values = {
  site: 'NOVA_APP',
  title: '점검 <b>안내</b>',
  titleEn: 'Notice',
  titleJa: 'お知らせ',
  titleZh: null,
  content: '첫 줄 & 둘째',
  contentEn: 'Body',
  contentJa: null,
  contentZh: null,
  pinned: true,
  publishAt: '2026-12-24 10:00:00',
};
const HIDDEN = { ...values, noticeId: 7, siteName: 'Nova앱', status: 'HIDDEN', visible: false };

/** 공지사항 API. 목록 조건은 queries, 바꾸는 요청은 sent 에 쌓인다 */
function mockApi(current = HIDDEN) {
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  const bodyOf = async (request: Request) => ((await request.json()) as { body: unknown }).body;
  server.use(
    mock.get(NOTICES, ({ request }) => {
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
    mock.post(NOTICES, async ({ request }) => {
      sent.push(['create', await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${NOTICES}/:id`, async ({ request, params }) => {
      sent.push(['update', params.id, await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${NOTICES}/:id/visibility`, async ({ request, params }) => {
      const body = (await bodyOf(request)) as { visible: boolean };
      sent.push(['visibility', params.id, body]);
      return HttpResponse.json(
        ok({ ...current, ...body, status: body.visible ? 'SCHEDULED' : 'HIDDEN' }),
      );
    }),
  );
  let detailCount = 0;
  server.use(
    mock.get(`${NOTICES}/:id`, () => {
      detailCount += 1;
      return HttpResponse.json(ok(current));
    }),
    mock.delete(`${NOTICES}/:id`, ({ params }) => {
      sent.push(['delete', params.id]);
      return HttpResponse.json(ok(null));
    }),
  );
  return { queries, sent, detailCount: () => detailCount };
}

const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

const renderPage = (route: string) =>
  renderWithProviders(
    <>
      <Routes>
        <Route path="/notices" element={<NoticeListPage />} />
        <Route path="/notices/new" element={<NoticeCreatePage />} />
        <Route path="/notices/:noticeId" element={<NoticeDetailPage />} />
        <Route path="/notices/:noticeId/edit" element={<NoticeEditPage />} />
      </Routes>
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const inDialog = () => within(screen.getByRole('dialog'));
const fill = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const fillRequired = () => {
  fill('사이트*', 'NOVA_WEB');
  fill('한국어 제목*', '새 소식');
  fill('영어 제목*', 'News');
  fill('한국어 본문*', '첫 줄\n둘째 줄');
  fill('영어 본문*', 'Body');
  fill(/^게시 일시/, '2026-12-25T09:00');
};

beforeEach(() => signInAs('ROLE_ADMIN'));

describe('공지사항 목록', () => {
  it('HTML 을 글자 그대로 보여 주고, 조건을 요청에 담는다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/notices?status=WRONG');
    const row = within((await screen.findByText('점검 <b>안내</b>')).closest('tr')!);
    expect(row.getByText('2026-12-24 10:00')).toBeInTheDocument();
    expect(row.getByText('숨김')).toBeInTheDocument();
    expect(row.getByText('고정')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('상태'), 'ACTIVE');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() => expect(queries).toEqual([{ page: '0' }, { page: '0', status: 'ACTIVE' }]));
  });

  it('매니저에게는 등록·공개·수정이 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi();
    const { user } = renderPage('/notices');
    const link = await screen.findByRole('link', { name: '점검 <b>안내</b>' });
    expect(screen.queryByRole('link', { name: '등록' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /공개$/ })).not.toBeInTheDocument();
    await user.click(link);
    expect(await screen.findByText('게시 설정')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /삭제$/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '수정' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /공개$/ })).not.toBeInTheDocument();
  });

  it('확인한 뒤에만 공개하고, 서버가 계산한 상태를 알려 준다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/notices');
    const show = await screen.findByRole('button', { name: /공개$/ });
    await user.click(show);
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);
    await user.click(show);
    await user.click(inDialog().getByRole('button', { name: '공개' }));
    expect(await screen.findByText('공개했습니다. 지금 상태: 예약')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', '7', { visible: true }]]);
  });
});

describe('공지사항 상세', () => {
  it('언어별 내용을 보여 주고, 공개 중이면 숨길 수 있다', async () => {
    const { sent } = mockApi({ ...HIDDEN, status: 'ACTIVE', visible: true });
    const { user } = renderPage('/notices/7');
    const table = within(await screen.findByRole('table', { name: '언어별 내용' }));
    expect(table.getByText('첫 줄 & 둘째')).toBeInTheDocument();
    expect(table.getByText('일본어').closest('tr')).toHaveTextContent(
      '일본어お知らせ한국어로 보임',
    );
    await user.click(screen.getByRole('button', { name: /숨기기$/ }));
    await user.click(inDialog().getByRole('button', { name: '숨기기' }));
    expect(await screen.findByText('숨겼습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', '7', { visible: false }]]);
  });

  it('없는 번호면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(`${NOTICES}/:id`, () =>
        HttpResponse.json(
          fail({ code: 'SYSTEM-404-04', message: '존재하지 않는 공지사항입니다.' }),
          { status: 404 },
        ),
      ),
    );
    renderPage('/notices/999');
    expect(await screen.findByText('존재하지 않는 공지사항입니다.')).toBeInTheDocument();
  });
});

describe('공지사항 삭제', () => {
  it('확인한 뒤에만 지우고, 보던 목록으로 돌아간다', async () => {
    const { queries, sent, detailCount } = mockApi();
    const { user } = renderPage('/notices?status=HIDDEN');
    await user.click(await screen.findByRole('link', { name: '점검 <b>안내</b>' }));
    const remove = await screen.findByRole('button', { name: /삭제$/ });
    await user.click(remove);
    expect(inDialog().getByText(/되돌릴 수 없습니다/)).toBeInTheDocument();
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);

    await user.click(remove);
    await user.click(inDialog().getByRole('button', { name: '삭제' }));
    expect(await screen.findByText('삭제했습니다.')).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: '공지사항 목록' })).toBeInTheDocument();
    expect(sent).toEqual([['delete', '7']]);
    // 목록은 같은 조건으로 다시 받고, 지운 글의 상세는 다시 받지 않는다
    await waitFor(() =>
      expect(queries).toEqual([
        { page: '0', status: 'HIDDEN' },
        { page: '0', status: 'HIDDEN' },
      ]),
    );
    expect(detailCount()).toBe(1);
  });

  it('다른 관리자가 먼저 지웠으면 서버 문구를 알린다', async () => {
    mockApi();
    server.use(
      mock.delete(`${NOTICES}/:id`, () =>
        HttpResponse.json(
          fail({
            code: 'SYSTEM-404-04',
            message: '존재하지 않는 공지사항입니다.',
            displayType: 'TOAST',
          }),
          { status: 404 },
        ),
      ),
    );
    const { user } = renderPage('/notices/7');
    await user.click(await screen.findByRole('button', { name: /삭제$/ }));
    await user.click(inDialog().getByRole('button', { name: '삭제' }));
    expect(await screen.findByText('존재하지 않는 공지사항입니다.')).toBeInTheDocument();
    // 목록으로 넘어가지 않는다
    expect(screen.getByText('게시 설정')).toBeInTheDocument();
  });
});

describe('공지사항 등록·수정', () => {
  it('필수 항목을 채워야 등록하고 상세로 간다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/notices/new');
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(5);
    expect(sent).toHaveLength(0);

    fillRequired();
    await user.click(screen.getByLabelText('목록 맨 위에 고정'));
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(
      await screen.findByText('숨긴 상태로 등록했습니다. 확인한 뒤 공개해 주세요.'),
    ).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: '언어별 내용' })).toBeInTheDocument();
    expect(sent).toEqual([
      [
        'create',
        {
          site: 'NOVA_WEB',
          title: '새 소식',
          titleEn: 'News',
          titleJa: null,
          titleZh: null,
          content: '첫 줄\n둘째 줄',
          contentEn: 'Body',
          contentJa: null,
          contentZh: null,
          pinned: true,
          publishAt: '2026-12-25 09:00:00',
        },
      ],
    ]);
  });

  it('서버가 거절하면 문구를 보여 주고 입력한 값을 지킨다', async () => {
    mockApi();
    server.use(
      mock.post(NOTICES, () =>
        HttpResponse.json(
          fail({ code: 'COMMON-403-01', message: '서버: 권한이 없습니다.', displayType: 'TOAST' }),
          { status: 403 },
        ),
      ),
    );
    const { user } = renderPage('/notices/new');
    fillRequired();
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(await screen.findByText('서버: 권한이 없습니다.')).toBeInTheDocument();
    expect(screen.getByLabelText('한국어 제목*')).toHaveValue('새 소식');
  });

  it('수정은 바꾸지 않은 값까지 모두 보내고 상세로 돌아간다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/notices/7/edit');
    expect(await screen.findByLabelText(/^게시 일시/)).toHaveValue('2026-12-24T10:00');
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
    await user.click(screen.getByLabelText('목록 맨 위에 고정'));
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('수정했습니다.')).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: '언어별 내용' })).toBeInTheDocument();
    expect(sent).toEqual([['update', '7', { ...values, pinned: false }]]);
  });
});
