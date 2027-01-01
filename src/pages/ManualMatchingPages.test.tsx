/** 수동 매칭 화면 테스트 (후보, 소개, 기록) */
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { memberDetail, memberSummary, pageOf } from '@/test/msw/members';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import ManualMatchingListPage from './ManualMatchingListPage';
import MatchingCandidatesPage from './MatchingCandidatesPage';
import MemberDetailPage from './MemberDetailPage';

const ADMIN = '/api/member/v1/admin';
const MATCHINGS = API(`${ADMIN}/manual-matchings`);
const CANDIDATES = API(`${ADMIN}/members/uuid-1/matching-candidates`);
const PATH = '/members/uuid-1/matching-candidates';

const score = {
  total: 82,
  hobby: 31,
  age: 22,
  region: 19,
  lifestyle: 10,
  survey: 75,
  surveyCount: 12,
};
const candidates = [
  { userUuid: 'uuid-2', nickname: '달토끼', age: 31, city: '서울', score, introduced: false },
  {
    userUuid: 'uuid-3',
    nickname: '바다',
    age: null,
    city: null,
    score: { ...score, total: 60, survey: 88, surveyCount: 4 },
    introduced: true,
  },
];

/** 후보·소개 API. 조회한 페이지는 pages, 보낸 본문은 sent 에 쌓인다 */
function mockApi(post?: () => Response) {
  const pages: (string | null)[] = [];
  const sent: unknown[] = [];
  let rows = candidates;
  server.use(
    mock.get(API(`${ADMIN}/members/uuid-1`), () => HttpResponse.json(ok(memberDetail()))),
    mock.get(CANDIDATES, ({ request }) => {
      const page = new URL(request.url).searchParams.get('page');
      pages.push(page);
      return HttpResponse.json(ok(pageOf(rows as never[], Number(page), 21)));
    }),
    mock.post(MATCHINGS, async ({ request }) => {
      const { body } = (await request.json()) as { body: { targetUserUuid: string } };
      sent.push(body);
      if (post) return post();
      rows = rows.filter(({ userUuid }) => userUuid !== body.targetUserUuid);
      return HttpResponse.json(ok({}));
    }),
  );
  return { pages, sent };
}

const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

const renderPage = (route: string) =>
  renderWithProviders(
    <>
      <Routes>
        <Route path="/members/:userUuid" element={<MemberDetailPage />} />
        <Route path="/members/:userUuid/matching-candidates" element={<MatchingCandidatesPage />} />
        <Route path="/manual-matchings" element={<ManualMatchingListPage />} />
      </Routes>
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const rowOf = async (name: string) =>
  within((await screen.findByRole('link', { name })).closest('tr')!);

beforeEach(() => signInAs('ROLE_ADMIN'));
afterEach(() => act(() => dialog.closeAll()));

describe('수동 매칭 버튼', () => {
  const mockDetail = (status: 'NORMAL' | 'SUSPENDED') =>
    server.use(
      mock.get(API(`${ADMIN}/members/uuid-1`), () =>
        HttpResponse.json(ok(memberDetail({ summary: memberSummary({ status }) }))),
      ),
      mock.get(API(`${ADMIN}/members/uuid-1/memos`), () => HttpResponse.json(ok(pageOf([], 0, 0)))),
      mock.get(API(`${ADMIN}/users/uuid-1/sessions`), () => HttpResponse.json(ok([]))),
    );

  it.each([
    ['ROLE_ADMIN', 'NORMAL', 1],
    ['ROLE_MANAGER', 'NORMAL', 0],
    ['ROLE_ADMIN', 'SUSPENDED', 0],
  ] as const)('%s 가 보는 %s 회원: %s개', async (role, status, count) => {
    signInAs(role);
    mockDetail(status);
    renderPage('/members/uuid-1');
    await screen.findByRole('heading', { name: '별빛여행자 (홍*동)' });
    expect(screen.queryAllByRole('link', { name: '수동 매칭' })).toHaveLength(count);
  });
});

describe('수동 매칭 후보', () => {
  it('점수와 근거를 보여 주고, 총점에서 빠진 설문과 이미 소개된 사이를 표시한다', async () => {
    mockApi();
    renderPage(PATH);
    expect(
      await screen.findByRole('heading', { name: '별빛여행자님의 수동 매칭' }),
    ).toBeInTheDocument();
    const first = await rowOf('달토끼');
    for (const text of ['31세', '서울', '82점', '31', '22', '19', '10', '12문항']) {
      expect(first.getByText(text)).toBeInTheDocument();
    }
    expect(first.queryByText('한쪽에게 이미 소개됨')).not.toBeInTheDocument();
    const second = await rowOf('바다');
    expect(second.getByText('한쪽에게 이미 소개됨')).toBeInTheDocument();
    expect(second.getByText('4문항, 총점 제외')).toBeInTheDocument();
  });

  it('페이지를 옮기면 그 페이지를 조회한다', async () => {
    const { pages } = mockApi();
    const { user } = renderPage(PATH);
    await user.click(await screen.findByRole('button', { name: /2/ }));
    await waitFor(() => expect(pages).toEqual(['0', '1']));
  });

  it('이유와 확인을 받은 뒤 소개하고, 후보를 다시 받는다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage(PATH);
    await user.click(await screen.findByRole('button', { name: '달토끼 소개하기' }));
    const submit = () =>
      within(screen.getByLabelText(/고른 이유/).closest('form')!).getByRole('button', {
        name: '소개하기',
      });
    await user.click(submit());
    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/고른 이유/), { target: { value: ' 잘 맞음 ' } });
    await user.click(submit());
    const message = await screen.findByText(/두 회원에게 알림이 갑니다/);
    expect(message).toHaveTextContent('별빛여행자님과 달토끼님');
    const confirm = within(message.closest('dialog')!);
    await user.click(confirm.getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);
    // 적은 이유는 남아 있다
    expect(screen.getByLabelText(/고른 이유/)).toHaveValue(' 잘 맞음 ');

    await user.click(submit());
    const again = within((await screen.findByText(/두 회원에게 알림이/)).closest('dialog')!);
    await user.click(again.getByRole('button', { name: '소개하기' }));
    expect(await screen.findByText('소개했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([{ userUuid: 'uuid-1', targetUserUuid: 'uuid-2', reason: '잘 맞음' }]);
    await waitFor(() =>
      expect(screen.queryByRole('link', { name: '달토끼' })).not.toBeInTheDocument(),
    );
  });

  it('한쪽에게 이미 소개된 사이면 다른 쪽에만 간다고 알리고, 거절되면 이유를 남긴다', async () => {
    mockApi(() =>
      HttpResponse.json(
        fail({
          code: 'MEMBER-409-17',
          message: '이어 줄 수 없는 두 회원입니다.',
          displayType: 'TOAST',
        }),
        { status: 409 },
      ),
    );
    const { user } = renderPage(PATH);
    await user.click(await screen.findByRole('button', { name: '바다 소개하기' }));
    const reason = screen.getByLabelText(/고른 이유/);
    fireEvent.change(reason, { target: { value: '가'.repeat(500) } });
    await user.click(within(reason.closest('form')!).getByRole('button', { name: '소개하기' }));
    const message = await screen.findByText(/아직 소개받지 못한 회원에게만/);
    await user.click(within(message.closest('dialog')!).getByRole('button', { name: '소개하기' }));
    expect(await screen.findByText('이어 줄 수 없는 두 회원입니다.')).toBeInTheDocument();
    expect(screen.getByLabelText(/고른 이유/)).toHaveValue('가'.repeat(500));
  });

  it('소개할 수 없는 회원이면 서버 문구를 보여 준다', async () => {
    mockApi();
    server.use(
      mock.get(CANDIDATES, () =>
        HttpResponse.json(fail({ code: 'MEMBER-409-16', message: '소개할 수 없는 회원입니다.' }), {
          status: 409,
        }),
      ),
    );
    renderPage(PATH);
    expect(await screen.findByText('소개할 수 없는 회원입니다.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});

describe('수동 매칭 기록', () => {
  const matching = {
    manualMatchingId: 1,
    members: [
      {
        userUuid: 'uuid-1',
        nickname: '별빛여행자',
        introduced: true,
        viewed: true,
        requested: true,
      },
      {
        userUuid: 'uuid-2',
        nickname: '달토끼',
        introduced: false,
        viewed: false,
        requested: false,
      },
    ],
    score: 82,
    reason: '<b>관심사</b>가 맞음',
    friends: true,
    matchedBy: 'manager01',
    matchedAt: '2026-12-26 10:00:00',
  };

  it('두 회원의 반응과 결과를 보여 주고, 이유는 글자 그대로 보여 준다', async () => {
    server.use(
      mock.get(MATCHINGS, () => HttpResponse.json(ok(pageOf([matching] as never[], 0, 1)))),
    );
    renderPage('/manual-matchings');
    const row = await rowOf('별빛여행자');
    expect(row.getByText('프로필 봄 · 친구 요청함')).toBeInTheDocument();
    expect(row.getByText('전에 이미 소개받음')).toBeInTheDocument();
    expect(row.getByText('친구가 됨')).toBeInTheDocument();
    expect(row.getByText('82점')).toBeInTheDocument();
    expect(row.getByText('<b>관심사</b>가 맞음')).toBeInTheDocument();
    expect(row.getByText('manager01')).toBeInTheDocument();
    expect(row.getByText('2026-12-26 10:00')).toBeInTheDocument();
  });

  it('개인정보를 지운 회원의 닉네임과 이유는 삭제됐다고 보여 준다', async () => {
    const [first, second] = matching.members;
    server.use(
      mock.get(MATCHINGS, () =>
        HttpResponse.json(
          ok(
            pageOf(
              [
                {
                  ...matching,
                  members: [{ ...first, nickname: null, viewed: false, requested: false }, second],
                  reason: null,
                  friends: false,
                },
              ] as never[],
              0,
              1,
            ),
          ),
        ),
      ),
    );
    renderPage('/manual-matchings');
    const row = await rowOf('(삭제된 회원)');
    expect(row.getByText('(삭제됨)')).toBeInTheDocument();
    expect(row.getByText('프로필 안 봄')).toBeInTheDocument();
    expect(row.getByText('소개함')).toBeInTheDocument();
  });
});
