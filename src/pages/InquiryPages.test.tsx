import { act, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { answeredInquiry, inquiry } from '@/test/msw/inquiries';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import InquiryDetailPage from './InquiryDetailPage';
import InquiryListPage from './InquiryListPage';

const INQUIRIES = API('/api/member/v1/admin/inquiries');

/** 문의 API. 답변하면 상세 응답도 바뀐다. `answeredFirst` 를 주면 다른 관리자가 먼저 답변한 것으로 한다 */
function mockApi(initial = inquiry(), answeredFirst?: string) {
  let current = initial;
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  server.use(
    mock.get(INQUIRIES, ({ request }) => {
      queries.push(Object.fromEntries(new URL(request.url).searchParams));
      const { member, overdue } = current;
      return HttpResponse.json(
        ok({
          content: [{ inquiry: current.inquiry.summary, member, overdue }],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        }),
      );
    }),
    mock.get(`${INQUIRIES}/:id`, () => HttpResponse.json(ok(current))),
    mock.post(`${INQUIRIES}/:id/answer`, async ({ request }) => {
      const { body } = (await request.json()) as { body: { answer: string } };
      sent.push(body);
      current = answeredInquiry(answeredFirst ?? body.answer);
      return answeredFirst
        ? HttpResponse.json(
            fail({
              code: 'MEMBER-409-11',
              message: '이미 답변한 문의입니다.',
              displayType: 'ALERT',
            }),
            { status: 409 },
          )
        : HttpResponse.json(ok(current));
    }),
  );
  return { queries, sent };
}

const renderPage = (route: string) =>
  renderWithProviders(
    <>
      <Routes>
        <Route path="/inquiries" element={<InquiryListPage />} />
        <Route path="/inquiries/:inquiryId" element={<InquiryDetailPage />} />
      </Routes>
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const inDialog = () => within(screen.getByRole('dialog'));

beforeEach(() =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf('ROLE_MANAGER') }),
);
afterEach(() => act(() => dialog.closeAll()));

describe('문의 목록', () => {
  it('문의를 보여 주고, 24시간 넘게 답변하지 않은 문의를 표시한다', async () => {
    const { queries } = mockApi(inquiry({ overdue: true }));
    renderPage('/inquiries?status=WRONG');
    const link = await screen.findByRole('link', { name: '사진이 <b>안</b> 올라가요' });
    expect(link).toHaveAttribute('href', '/inquiries/3');
    const row = within(link.closest('tr')!);
    for (const text of ['답변 전', '24시간 초과', '오류', '별빛여행자']) {
      expect(row.getByText(text)).toBeInTheDocument();
    }
    expect(queries).toEqual([{ page: '0' }]);
  });

  it('조건을 요청에 담는다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/inquiries');
    await screen.findByText('전체 1건');
    expect(screen.queryByText('24시간 초과')).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('상태'), '답변 전');
    await user.selectOptions(screen.getByLabelText('종류'), '오류');
    await user.type(screen.getByLabelText('문의일 시작'), '2026-12-01');
    await user.type(screen.getByLabelText('문의일 끝'), '2026-12-31');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(queries.at(-1)).toEqual({
        page: '0',
        status: 'RECEIVED',
        category: 'ERROR',
        from: '2026-12-01',
        to: '2026-12-31',
      }),
    );
  });

  it('시작일이 종료일보다 늦으면 조회하지 않고 알린다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/inquiries?to=2026-12-01');
    await screen.findByText('전체 1건');
    await user.type(screen.getByLabelText('문의일 시작'), '2026-12-25');
    await user.click(screen.getByRole('button', { name: '검색' }));
    expect(screen.getByText('시작일이 종료일보다 늦습니다.')).toBeInTheDocument();
    expect(queries).toHaveLength(1);
  });
});

describe('문의 상세', () => {
  it('HTML 을 글자 그대로 보여 주고, 회원 상세로 갈 수 있다', async () => {
    mockApi();
    renderPage('/inquiries/3');
    expect(await screen.findByText('올리면 <i>오류</i>가 나옵니다.')).toBeInTheDocument();
    expect(screen.getByText('사진이 <b>안</b> 올라가요')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '회원 상세' })).toHaveAttribute(
      'href',
      '/members/uuid-1',
    );
  });

  it('첨부 파일은 토큰을 보내 받고, 이미지만 미리 보여 준다', async () => {
    const requested: unknown[] = [];
    server.use(
      mock.get(`${INQUIRIES}/3/files/:id`, ({ request, params }) => {
        requested.push([params.id, request.headers.get('authorization')?.startsWith('Bearer ')]);
        return new HttpResponse('file');
      }),
    );
    const url = '/api/member/v1/admin/inquiries/3/files';
    mockApi(
      inquiry(
        {},
        {
          files: [
            { fileId: 1, fileName: '오류.png', image: true, size: 2048, url: `${url}/1` },
            { fileId: 2, fileName: '기록.pdf', image: false, size: 2048, url: `${url}/2` },
          ],
        },
      ),
    );
    renderPage('/inquiries/3');
    expect(await screen.findByRole('button', { name: '오류.png 크게 보기' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '오류.png 다운로드' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '기록.pdf 다운로드' })).toBeInTheDocument();
    expect(requested).toEqual([['1', true]]);
  });

  it('없는 번호면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(`${INQUIRIES}/:id`, () =>
        HttpResponse.json(fail({ code: 'MEMBER-404-09', message: '존재하지 않는 문의입니다.' }), {
          status: 404,
        }),
      ),
    );
    renderPage('/inquiries/999');
    expect(await screen.findByText('존재하지 않는 문의입니다.')).toBeInTheDocument();
  });
});

describe('문의 답변', () => {
  it('확인한 뒤에만 보내고, 보내면 답변을 보여 주고 폼을 없앤다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/inquiries/3');
    await user.type(await screen.findByLabelText(/^답변 내용/), ' 최신 버전으로 올려 주세요. ');
    await user.click(screen.getByRole('button', { name: '답변 보내기' }));
    await user.click(await inDialog().findByRole('button', { name: '취소' }));
    expect(sent).toEqual([]);

    await user.click(screen.getByRole('button', { name: '답변 보내기' }));
    await user.click(await inDialog().findByRole('button', { name: '답변 보내기' }));
    expect(await screen.findByText('manager01')).toBeInTheDocument();
    expect(screen.getByText('최신 버전으로 올려 주세요.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(sent).toEqual([{ answer: '최신 버전으로 올려 주세요.' }]);
  });

  it('비어 있으면 확인 창을 띄우지 않는다', async () => {
    mockApi();
    const { user } = renderPage('/inquiries/3');
    await user.type(await screen.findByLabelText(/^답변 내용/), '   ');
    await user.click(screen.getByRole('button', { name: '답변 보내기' }));
    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('다른 관리자가 먼저 답변했으면 알리고 그 답변을 보여 준다', async () => {
    mockApi(inquiry(), '먼저 보낸 답변');
    const { user } = renderPage('/inquiries/3');
    await user.type(await screen.findByLabelText(/^답변 내용/), '늦은 답변');
    await user.click(screen.getByRole('button', { name: '답변 보내기' }));
    await user.click(await inDialog().findByRole('button', { name: '답변 보내기' }));
    expect(await screen.findByText('이미 답변한 문의입니다.')).toBeInTheDocument();
    expect(await screen.findByText('먼저 보낸 답변')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
