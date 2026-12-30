import { act, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import type { GuestInquiryDetail } from '@/features/inquiry/model/types';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { pageOf } from '@/test/msw/members';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import GuestInquiryDetailPage from './GuestInquiryDetailPage';
import GuestInquiryListPage from './GuestInquiryListPage';

const INQUIRIES = API('/api/member/v1/admin/guest-inquiries');

const RECEIVED: GuestInquiryDetail = {
  inquiryId: 3,
  inquiryNo: 'G-20261225-0001',
  category: 'PARTNERSHIP',
  title: '제휴 <b>문의</b>',
  name: '홍길동',
  status: 'RECEIVED',
  inquiredAt: '2026-12-24 10:00:00',
  answeredAt: null,
  overdue: true,
  email: 'guest@example.com',
  content: '광고를 <i>싣고</i> 싶습니다.',
  answer: null,
  answeredBy: null,
};

/** 비회원 문의 API. `answeredFirst` 를 주면 다른 관리자가 먼저 답변한 것으로 한다 */
function mockApi(answeredFirst?: string) {
  let current = RECEIVED;
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  server.use(
    mock.get(INQUIRIES, ({ request }) => {
      queries.push(Object.fromEntries(new URL(request.url).searchParams));
      const { email: _e, content: _c, answer: _a, answeredBy: _b, ...row } = current;
      return HttpResponse.json(ok(pageOf([row], 0, 1)));
    }),
    mock.get(`${INQUIRIES}/:id`, () => HttpResponse.json(ok(current))),
    mock.post(`${INQUIRIES}/:id/answer`, async ({ request }) => {
      const { body } = (await request.json()) as { body: { answer: string } };
      sent.push(body);
      current = {
        ...RECEIVED,
        status: 'ANSWERED',
        overdue: false,
        answer: answeredFirst ?? body.answer,
        answeredBy: 'manager01',
        answeredAt: '2026-12-25 11:00:00',
      };
      return answeredFirst
        ? HttpResponse.json(
            fail({ code: 'AUTH-409-99', message: '이미 답변한 문의입니다.', displayType: 'ALERT' }),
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
        <Route path="/guest-inquiries" element={<GuestInquiryListPage />} />
        <Route path="/guest-inquiries/:inquiryId" element={<GuestInquiryDetailPage />} />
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

it('목록에서 조건으로 찾고, 24시간 넘은 문의를 표시하고, 이메일은 보여 주지 않는다', async () => {
  const { queries } = mockApi();
  const { user } = renderPage('/guest-inquiries?category=ERROR');
  const link = await screen.findByRole('link', { name: '제휴 <b>문의</b>' });
  const row = within(link.closest('tr')!);
  for (const text of ['G-20261225-0001', '답변 전', '24시간 초과', '제휴·광고', '홍길동']) {
    expect(row.getByText(text)).toBeInTheDocument();
  }
  expect(screen.queryByText('guest@example.com')).not.toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('상태'), '답변 전');
  await user.selectOptions(screen.getByLabelText('종류'), '가입');
  await user.type(screen.getByLabelText('문의일 시작'), '2026-12-01');
  await user.click(screen.getByRole('button', { name: '검색' }));
  await waitFor(() =>
    expect(queries).toEqual([
      { page: '0' },
      { page: '0', status: 'RECEIVED', category: 'SIGNUP', from: '2026-12-01' },
    ]),
  );
});

it('상세에서 확인한 뒤 답변하면 답변을 보여 주고 폼을 없앤다', async () => {
  const { sent } = mockApi();
  const { user } = renderPage('/guest-inquiries/3');
  expect(await screen.findByText('광고를 <i>싣고</i> 싶습니다.')).toBeInTheDocument();
  expect(screen.getByText('guest@example.com')).toBeInTheDocument();
  expect(screen.getByText(/메일로 보내지 않습니다/)).toBeInTheDocument();
  await user.type(screen.getByLabelText(/^답변 내용/), ' 연락드리겠습니다. ');
  await user.click(screen.getByRole('button', { name: '답변 보내기' }));
  expect(sent).toEqual([]);
  await user.click(await inDialog().findByRole('button', { name: '답변 보내기' }));
  expect(await screen.findByText('manager01')).toBeInTheDocument();
  expect(screen.getByText('연락드리겠습니다.')).toBeInTheDocument();
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  expect(sent).toEqual([{ answer: '연락드리겠습니다.' }]);
});

it('다른 관리자가 먼저 답변했으면 알리고 그 답변을 보여 준다', async () => {
  mockApi('먼저 보낸 답변');
  const { user } = renderPage('/guest-inquiries/3');
  await user.type(await screen.findByLabelText(/^답변 내용/), '늦은 답변');
  await user.click(screen.getByRole('button', { name: '답변 보내기' }));
  await user.click(await inDialog().findByRole('button', { name: '답변 보내기' }));
  expect(await screen.findByText('이미 답변한 문의입니다.')).toBeInTheDocument();
  expect(await screen.findByText('먼저 보낸 답변')).toBeInTheDocument();
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
});

it('없는 번호면 서버 문구를 보여 준다', async () => {
  server.use(
    mock.get(`${INQUIRIES}/:id`, () =>
      HttpResponse.json(fail({ code: 'AUTH-404-99', message: '서버: 없는 문의입니다.' }), {
        status: 404,
      }),
    ),
  );
  renderPage('/guest-inquiries/999');
  expect(await screen.findByText('서버: 없는 문의입니다.')).toBeInTheDocument();
});
