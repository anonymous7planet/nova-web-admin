import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import FaqCreatePage from './FaqCreatePage';
import FaqDetailPage from './FaqDetailPage';
import FaqEditPage from './FaqEditPage';
import FaqListPage from './FaqListPage';

const FAQS = API('/api/system/v1/admin/faqs');

const values = {
  site: 'NOVA_APP',
  category: 'ACCOUNT',
  question: '탈퇴는 <b>어떻게</b> 하나요?',
  questionEn: 'How do I leave?',
  questionJa: '退会方法は?',
  questionZh: null,
  answer: '설정에서 & 할 수 있습니다.',
  answerEn: 'In settings.',
  answerJa: null,
  answerZh: null,
  sortOrder: 10,
};
const HIDDEN = { ...values, faqId: 7, siteName: 'Nova앱', visible: false };

/** FAQ API. 목록 조건은 queries, 바꾸는 요청은 sent 에 쌓인다 */
function mockApi(current = HIDDEN) {
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  const bodyOf = async (request: Request) => ((await request.json()) as { body: object }).body;
  server.use(
    mock.get(FAQS, ({ request }) => {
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
    mock.get(`${FAQS}/:id`, () => HttpResponse.json(ok(current))),
    mock.post(FAQS, async ({ request }) => {
      sent.push(['create', await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${FAQS}/:id`, async ({ request, params }) => {
      sent.push(['update', params.id, await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${FAQS}/:id/visibility`, async ({ request, params }) => {
      const body = await bodyOf(request);
      sent.push(['visibility', params.id, body]);
      return HttpResponse.json(ok({ ...current, ...body }));
    }),
    mock.delete(`${FAQS}/:id`, ({ params }) => {
      sent.push(['delete', params.id]);
      return HttpResponse.json(ok(null));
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
        <Route path="/faqs" element={<FaqListPage />} />
        <Route path="/faqs/new" element={<FaqCreatePage />} />
        <Route path="/faqs/:faqId" element={<FaqDetailPage />} />
        <Route path="/faqs/:faqId/edit" element={<FaqEditPage />} />
      </Routes>
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const inDialog = () => within(screen.getByRole('dialog'));
const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const notFound = () =>
  HttpResponse.json(
    fail({ code: 'SYSTEM-404-05', message: '존재하지 않는 FAQ입니다.', displayType: 'TOAST' }),
    { status: 404 },
  );

beforeEach(() => signInAs('ROLE_ADMIN'));
afterEach(() => act(() => dialog.closeAll()));

describe('FAQ 목록', () => {
  it('HTML 을 글자 그대로 보여 주고, 조건을 요청에 담는다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/faqs?category=WRONG');
    const row = within((await screen.findByText('탈퇴는 <b>어떻게</b> 하나요?')).closest('tr')!);
    for (const text of ['숨김', '가입·계정', 'Nova앱', '10']) {
      expect(row.getByText(text)).toBeInTheDocument();
    }
    await user.selectOptions(screen.getByLabelText('분류'), '매칭');
    await user.selectOptions(screen.getByLabelText('공개 여부'), '숨김');
    await user.selectOptions(screen.getByLabelText('사이트'), 'NOVA_APP');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(queries).toEqual([
        { page: '0' },
        { page: '0', site: 'NOVA_APP', category: 'MATCHING', visible: 'false' },
      ]),
    );
  });

  it('매니저에게는 등록·공개·수정·삭제가 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi();
    const { user } = renderPage('/faqs');
    const link = await screen.findByRole('link', { name: '탈퇴는 <b>어떻게</b> 하나요?' });
    expect(screen.queryByRole('link', { name: '등록' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /공개$/ })).not.toBeInTheDocument();
    await user.click(link);
    expect(await screen.findByText('기본 설정')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '수정' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /(공개|삭제)$/ })).not.toBeInTheDocument();
  });
});

describe('FAQ 상세', () => {
  it('언어별 내용을 보여 주고, 확인한 뒤 공개한다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/faqs/7');
    const table = within(await screen.findByRole('table', { name: '언어별 내용' }));
    expect(table.getByText('설정에서 & 할 수 있습니다.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /공개$/ }));
    await user.click(inDialog().getByRole('button', { name: '공개' }));
    expect(await screen.findByText('공개했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', '7', { visible: true }]]);
  });

  it('숨기라고 안내한 뒤 확인해야 지우고, 보던 목록으로 돌아간다', async () => {
    const { queries, sent } = mockApi();
    const { user } = renderPage('/faqs?category=ACCOUNT');
    await user.click(await screen.findByRole('link', { name: '탈퇴는 <b>어떻게</b> 하나요?' }));
    await user.click(await screen.findByRole('button', { name: /삭제$/ }));
    expect(inDialog().getByText(/잠시 내리려면 숨기기를/)).toBeInTheDocument();
    expect(sent).toHaveLength(0);
    await user.click(inDialog().getByRole('button', { name: '삭제' }));
    expect(await screen.findByText('삭제했습니다.')).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: 'FAQ 목록' })).toBeInTheDocument();
    expect(sent).toEqual([['delete', '7']]);
    await waitFor(() => expect(queries.at(-1)).toEqual({ page: '0', category: 'ACCOUNT' }));
  });

  it('없는 번호면 서버 문구를 보여 준다', async () => {
    server.use(mock.get(`${FAQS}/:id`, notFound));
    renderPage('/faqs/999');
    expect(await screen.findByText('존재하지 않는 FAQ입니다.')).toBeInTheDocument();
  });
});

describe('FAQ 등록·수정', () => {
  it('필수 항목을 채워야 등록하고 상세로 간다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/faqs/new');
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(4);
    // 사이트와 분류
    expect(screen.getAllByText('항목을 선택해 주세요.')).toHaveLength(2);
    expect(sent).toHaveLength(0);

    await user.selectOptions(screen.getByLabelText('사이트*'), 'Nova 광고 사이트');
    await user.selectOptions(screen.getByLabelText('분류*'), '안전·신고');
    fill('한국어 질문*', '새 질문');
    fill('영어 질문*', 'New');
    fill('한국어 답변*', '첫 줄\n둘째 줄');
    fill('영어 답변*', 'Body');
    fill('순서*', '3');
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
          category: 'SAFETY',
          question: '새 질문',
          questionEn: 'New',
          questionJa: null,
          questionZh: null,
          answer: '첫 줄\n둘째 줄',
          answerEn: 'Body',
          answerJa: null,
          answerZh: null,
          sortOrder: 3,
        },
      ],
    ]);
  });

  it('수정은 바꾸지 않은 값까지 모두 보내고 상세로 돌아간다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/faqs/7/edit');
    expect(await screen.findByLabelText('순서*')).toHaveValue('10');
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
    fill('순서*', '1');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('수정했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['update', '7', { ...values, sortOrder: 1 }]]);
  });

  it('서버가 거절하면 문구를 보여 주고 입력한 값을 지킨다', async () => {
    mockApi();
    server.use(mock.put(`${FAQS}/:id`, notFound));
    const { user } = renderPage('/faqs/7/edit');
    await screen.findByLabelText('순서*');
    fill('순서*', '1');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('존재하지 않는 FAQ입니다.')).toBeInTheDocument();
    expect(screen.getByLabelText('순서*')).toHaveValue('1');
  });
});
