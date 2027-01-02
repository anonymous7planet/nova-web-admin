import { focusManager, onlineManager, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { tokenStore } from '@/shared/auth/tokenStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { readText } from '@/test/readText';
import { renderWithProviders } from '@/test/render';
import HomePage from './HomePage';

const MEMBERS = API('/api/member/v1/admin/statistics/members');
const SIGNUPS = API('/api/member/v1/admin/statistics/signups');

const STATISTICS = {
  todaySignups: 7,
  yesterdaySignups: 5,
  totalMembers: 1200,
  suspendedMembers: 1,
  recentLoginMembers: 40,
  genders: [
    { code: 'M', count: 900 },
    { code: 'F', count: 300 },
    { code: 'O', count: 0 },
  ],
  ageGroups: [
    { code: 'UNDER_20', count: 0 },
    { code: '20S', count: 1100 },
    { code: 'UNKNOWN', count: 100 },
  ],
  serviceModes: [
    { code: 'DATE', count: 300 },
    // 화면에 번역이 없는 새 코드
    { code: 'NEW_MODE', count: 100 },
  ],
};

/** 12월 24일까지 days 일. 마지막 날은 7명, 나머지는 1명 */
const signups = (days: number) =>
  Array.from({ length: days }, (_, index) => ({
    date: new Date(Date.UTC(2026, 11, 24 - (days - 1 - index))).toISOString().slice(0, 10),
    count: index === days - 1 ? 7 : 1,
  }));

/** 통계 API. 요청한 기간이 days 에 쌓인다 */
function mockApi() {
  const days: (string | null)[] = [];
  server.use(
    mock.get(MEMBERS, () => HttpResponse.json(ok(STATISTICS))),
    mock.get(SIGNUPS, ({ request }) => {
      const value = new URL(request.url).searchParams.get('days');
      days.push(value);
      return HttpResponse.json(ok(signups(Number(value))));
    }),
  );
  return days;
}

const forbidden = () =>
  HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
    status: 403,
  });

describe('대시보드 현황', () => {
  afterEach(() => tokenStore.clear());

  const approval = (stage: string, over: Record<string, unknown> = {}) => ({
    stage,
    waiting: 3,
    overdue: 0,
    todayApplied: 2,
    todayApproved: 1,
    todayRejected: 0,
    ...over,
  });
  const memberType = (type: string, total: number | null) => ({
    type,
    total,
    normal: 10,
    dormantSoon: 1,
    dormant: 2,
    suspended: 0,
    todayStarted: 0,
    todayStopped: 0,
    todayWithdrawn: 0,
  });
  const mockStatus = (total: number | null) =>
    server.use(
      mock.get(API('/api/member/v1/admin/statistics/approvals'), () =>
        HttpResponse.json(
          ok([approval('SIGNUP', { overdue: 2 }), approval('MATCH', { waiting: total })]),
        ),
      ),
      mock.get(API('/api/member/v1/admin/statistics/member-types'), () =>
        HttpResponse.json(ok([memberType('DATE', total), memberType('MATCH', 7)])),
      ),
    );

  it('매니저는 대기 인원과 초과를 보고, 볼 수 있는 목록으로만 간다', async () => {
    tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf('ROLE_MANAGER') });
    mockApi();
    mockStatus(20);
    renderWithProviders(<HomePage />);
    expect(await screen.findByRole('link', { name: '심사 대기 3명' })).toHaveAttribute(
      'href',
      '/approvals/signup',
    );
    expect(screen.getByText('24시간 초과 2명')).toBeInTheDocument();
    // 매니저는 맞선을 볼 수 없다
    expect(screen.queryByRole('link', { name: '심사 대기 20명' })).not.toBeInTheDocument();
    const table = within(await screen.findByRole('table', { name: '회원 종류별 현황' }));
    expect(table.getByRole('link', { name: '20명' })).toHaveAttribute('href', '/members/date');
    expect(table.queryByRole('link', { name: '7명' })).not.toBeInTheDocument();
  });

  it('분석가도 보고, 가린 수는 5명 미만으로 보여 준다', async () => {
    tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf('ROLE_ANALYST') });
    mockApi();
    mockStatus(null);
    renderWithProviders(<HomePage />);
    expect(await screen.findByText('승인 대기 현황')).toBeInTheDocument();
    expect(screen.getByText('심사 대기 5명 미만')).toBeInTheDocument();
    const table = within(await screen.findByRole('table', { name: '회원 종류별 현황' }));
    expect(table.getByText('5명 미만')).toBeInTheDocument();
    expect(table.queryByRole('link')).not.toBeInTheDocument();
  });
});

describe('회원 현황', () => {
  it('가입자 수와 회원 수를 보여 준다', async () => {
    mockApi();
    renderWithProviders(<HomePage />);
    const today = (await screen.findByText('오늘 가입')).parentElement!;
    expect(today).toHaveTextContent('7명');
    expect(today).toHaveTextContent('어제 5명');
    expect(screen.getByText('전체 회원').parentElement).toHaveTextContent('1,200명');
    expect(screen.getByText('정지 회원').parentElement).toHaveTextContent('1명');
    expect(screen.getByText('최근 로그인 회원').parentElement).toHaveTextContent('40명');
  });

  it('항목별 회원 수와 비율을 보여 주고, UNKNOWN 은 미입력으로 바꾼다', async () => {
    mockApi();
    renderWithProviders(<HomePage />);
    const genders = within(await screen.findByRole('table', { name: '성별' }));
    expect(genders.getAllByRole('row')).toHaveLength(4); // 제목 + 3개
    expect(genders.getByText('900명').closest('tr')).toHaveTextContent('75%');
    expect(genders.getByText('0명').closest('tr')).toHaveTextContent('0%');
    expect(genders.getByRole('rowheader', { name: '남성' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'NEW_MODE' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: '20대' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: '미입력' })).toBeInTheDocument();
  });

  it('이용 서비스는 켠 회원만 센다고 알리고, 비율도 그 합계로 계산한다', async () => {
    mockApi();
    renderWithProviders(<HomePage />);
    const table = await screen.findByRole('table', { name: '이용 서비스' });
    const row = within(table).getByRole('rowheader', { name: '소개팅' }).closest('tr');
    expect(row).toHaveTextContent('300명75%');
    expect(screen.getByText(/켜지 않은 회원은 세지 않아/)).toBeInTheDocument();
  });

  it('회원이 한 명도 없어도 0으로 보여 준다', async () => {
    mockApi();
    server.use(
      mock.get(MEMBERS, () =>
        HttpResponse.json(ok({ ...STATISTICS, genders: [{ code: 'M', count: 0 }] })),
      ),
    );
    renderWithProviders(<HomePage />);
    expect(await screen.findByRole('table', { name: '성별' })).toHaveTextContent('0명0%');
  });

  it('실패하면 서버 문구를 보여 주고, 가입 추이는 그대로 보인다', async () => {
    mockApi();
    server.use(mock.get(MEMBERS, forbidden));
    renderWithProviders(<HomePage />);
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    expect(await screen.findByText('30일 동안 36명 가입')).toBeInTheDocument();
  });
});

describe('일별 가입 추이', () => {
  it('기본은 30일이고, 기간을 바꾸면 다시 조회한다', async () => {
    const days = mockApi();
    const { user } = renderWithProviders(<HomePage />);
    expect(await screen.findByText('30일 동안 36명 가입')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('기간'), '7');
    expect(await screen.findByText('7일 동안 13명 가입')).toBeInTheDocument();
    expect(days).toEqual(['30', '7']);
  });

  it('주소의 기간을 쓰고, 잘못된 기간이면 30일로 조회한다', async () => {
    const days = mockApi();
    const { unmount } = renderWithProviders(<HomePage />, { route: '/?days=90' });
    await waitFor(() => expect(days).toEqual(['90']));
    unmount();
    renderWithProviders(<HomePage />, { route: '/?days=15' });
    await waitFor(() => expect(days).toEqual(['90', '30']));
  });

  it('막대에 올리면 날짜와 가입자 수를 보여 준다', async () => {
    mockApi();
    renderWithProviders(<HomePage />, { route: '/?days=7' });
    const chart = await screen.findByTestId('signup-chart');
    const bars = chart.querySelectorAll('[data-date]');
    expect(bars).toHaveLength(7);
    fireEvent.pointerEnter(bars[6]!);
    expect(within(chart).getByText('2026-12-24 (오늘)')).toBeInTheDocument();
    expect(within(chart).getByText('7명')).toBeInTheDocument();
    fireEvent.pointerEnter(bars[0]!);
    expect(within(chart).getByText('2026-12-18')).toBeInTheDocument();
  });

  it('표에는 최근 날짜부터 나온다', async () => {
    mockApi();
    const { user } = renderWithProviders(<HomePage />, { route: '/?days=7' });
    await user.click(await screen.findByText('표로 보기'));
    const rows = within(screen.getByRole('table', { name: '일별 가입 추이' })).getAllByRole('row');
    expect(rows).toHaveLength(8);
    expect(rows[1]).toHaveTextContent('2026-12-247명');
  });

  it('실패하면 다시 시도할 수 있다', async () => {
    mockApi();
    server.use(mock.get(SIGNUPS, forbidden, { once: true }));
    const { user } = renderWithProviders(<HomePage />);
    await user.click(await screen.findByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText('30일 동안 36명 가입')).toBeInTheDocument();
  });
});

describe('CSV 다운로드', () => {
  afterEach(() => vi.restoreAllMocks());

  it('화면에 받은 가입자 수를 오래된 날부터 저장한다', async () => {
    const calls = mockApi();
    const saved: { name: string; blob: Blob }[] = [];
    let blob: Blob | null = null;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((value) => {
      blob = value as Blob;
      return 'blob:csv';
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      saved.push({ name: this.download, blob: blob! });
    });
    const { user } = renderWithProviders(<HomePage />);
    const button = await screen.findByRole('button', { name: 'CSV 다운로드' });
    expect(button).toBeDisabled(); // 아직 받는 중
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);
    expect(saved[0]?.name).toBe('signups-30days-2026-12-24.csv');
    const text = await readText(saved[0]!.blob);
    const lines = text.trimEnd().split('\r\n');
    expect(lines).toHaveLength(31);
    expect(lines[0]).toBe('날짜,가입자 수');
    expect(lines.at(-1)).toBe('2026-12-24,7');
    // 새로 요청하지 않는다
    expect(calls).toHaveLength(1);
  });

  it('받지 못했으면 누를 수 없다', async () => {
    mockApi();
    server.use(mock.get(SIGNUPS, forbidden));
    renderWithProviders(<HomePage />);
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CSV 다운로드' })).toBeDisabled();
  });
});

describe('할 일', () => {
  const TODOS = API('/api/member/v1/admin/todos');
  const signInAs = (role: string) =>
    tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

  /** 할 일 API. 부른 횟수를 센다 */
  function mockTodos(counts: number[]) {
    mockApi();
    const called = vi.fn();
    const [
      receivedReports,
      reviewedReports,
      waitingApprovals,
      permanentReviews,
      unansweredInquiries,
      // 주지 않으면 응답에서 빠진다 (예전 서버)
      unansweredGuestInquiries,
    ] = counts;
    server.use(
      mock.get(TODOS, () => {
        called();
        return HttpResponse.json(
          ok({
            receivedReports,
            reviewedReports,
            waitingApprovals,
            permanentReviews,
            unansweredInquiries,
            unansweredGuestInquiries,
          }),
        );
      }),
    );
    return called;
  }

  it('승인은 단계별 건수를 쓰고, 목표 시간을 넘긴 일이 맨 앞에 온다', async () => {
    server.use(
      mock.get(API('/api/member/v1/admin/todos'), () =>
        HttpResponse.json(
          ok({
            receivedReports: 1,
            waitingApprovals: 0,
            unansweredInquiries: 0,
            applications: [
              { stage: 'SIGNUP', waiting: 0, overdue: 0, targetHours: 24, processedToday: 0 },
              { stage: 'DATING', waiting: 7, overdue: 2, targetHours: 24, processedToday: 4 },
            ],
          }),
        ),
      ),
    );
    mockApi();
    signInAs('ROLE_MANAGER');
    renderWithProviders(<HomePage />);
    const card = within(await screen.findByRole('region', { name: '할 일' }));
    const [first] = card.getAllByRole('link');
    expect(first).toHaveAttribute('href', '/approvals/dating');
    expect(first).toHaveTextContent('7건');
    expect(first).toHaveTextContent('목표 시간 초과 2건');
    expect(first).toHaveTextContent('오늘 4건 처리');
  });

  it('개수를 보여 주고, 누르면 조건이 걸린 목록으로 간다', async () => {
    signInAs('ROLE_SYSTEM');
    mockTodos([1234, 1, 5, 0, 2, 3]);
    renderWithProviders(<HomePage />);
    const card = within(await screen.findByRole('region', { name: '할 일' }));
    const links = card.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/reports?status=RECEIVED',
      '/reports?status=REVIEWED',
      '/approvals/signup',
      '/sanctions?type=PERMANENT_REVIEW',
      '/inquiries?status=RECEIVED',
      '/guest-inquiries?status=RECEIVED',
    ]);
    expect(links[0]).toHaveTextContent('신고 1차 검토1,234건');
    expect(links[3]).toHaveTextContent('영구 정지 결정0건');
    expect(links[4]).toHaveTextContent('미답변 문의2건');
    expect(links[5]).toHaveTextContent('미답변 비회원 문의3건');
  });

  it('서버가 비회원 문의 개수를 주지 않으면 그 칸만 뺀다', async () => {
    signInAs('ROLE_SYSTEM');
    mockTodos([1, 1, 1, 1, 1]);
    renderWithProviders(<HomePage />);
    const card = within(await screen.findByRole('region', { name: '할 일' }));
    expect(card.getAllByRole('link')).toHaveLength(5);
    expect(card.queryByText('미답변 비회원 문의')).not.toBeInTheDocument();
  });

  it.each([
    ['ROLE_ADMIN', ['영구 정지 결정']],
    ['ROLE_MANAGER', ['신고 2차 확인', '영구 정지 결정']],
  ])('%s 에게는 처리할 수 없는 일을 숨긴다', async (role, hidden) => {
    signInAs(role);
    mockTodos([1, 1, 1, 1, 1, 1]);
    renderWithProviders(<HomePage />);
    const card = within(await screen.findByRole('region', { name: '할 일' }));
    expect(card.getAllByRole('link')).toHaveLength(6 - hidden.length);
    for (const name of hidden) expect(card.queryByText(name)).not.toBeInTheDocument();
  });

  it('처리할 수 없는 일만 남았으면 처리할 일이 없다고 안내한다', async () => {
    signInAs('ROLE_MANAGER');
    mockTodos([0, 3, 0, 2, 0, 0]);
    renderWithProviders(<HomePage />);
    expect(await screen.findByText('처리할 일이 없습니다.')).toBeInTheDocument();
  });

  it('모두 0이면 처리할 일이 없다고 안내한다', async () => {
    signInAs('ROLE_ADMIN');
    mockTodos([0, 0, 0, 0, 0]);
    renderWithProviders(<HomePage />);
    expect(await screen.findByText('처리할 일이 없습니다.')).toBeInTheDocument();
  });

  it('분석가에게는 보이지 않고 API 도 부르지 않는다', async () => {
    signInAs('ROLE_ANALYST');
    const called = mockTodos([1, 1, 1, 1, 1]);
    renderWithProviders(<HomePage />);
    expect(await screen.findByText('30일 동안 36명 가입')).toBeInTheDocument();
    expect(screen.queryByText('할 일')).not.toBeInTheDocument();
    expect(called).not.toHaveBeenCalled();
  });

  it('창으로 돌아와도 다시 부르지 않고, 홈을 다시 열면 새로 받는다', async () => {
    signInAs('ROLE_MANAGER');
    const called = mockTodos([1, 0, 0, 0, 0]);
    const { queryClient, unmount } = renderWithProviders(<HomePage />);
    await screen.findByRole('region', { name: '할 일' });
    act(() => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
      onlineManager.setOnline(false);
      onlineManager.setOnline(true);
    });
    await screen.findByText('30일 동안 36명 가입');
    expect(called).toHaveBeenCalledTimes(1);
    focusManager.setFocused(undefined);
    unmount();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(called).toHaveBeenCalledTimes(2));
  });

  it('실패해도 회원 통계는 그대로 보인다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi();
    server.use(mock.get(TODOS, forbidden));
    renderWithProviders(<HomePage />);
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    expect((await screen.findByText('전체 회원')).parentElement).toHaveTextContent('1,200명');
  });
});

describe('숫자를 누르면 회원 목록', () => {
  afterEach(() => tokenStore.clear());

  const open = async (role: string) => {
    tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });
    mockApi();
    renderWithProviders(<HomePage />);
    await screen.findByText('오늘 가입');
  };

  it('관리자는 숫자와 이용 서비스를 눌러 조건에 맞는 목록으로 간다', async () => {
    await open('ROLE_ADMIN');
    expect(screen.getByRole('link', { name: '1명' })).toHaveAttribute(
      'href',
      '/members?status=SUSPENDED',
    );
    expect(screen.getByRole('link', { name: '1,200명' })).toHaveAttribute('href', '/members');
    expect(screen.getByRole('link', { name: '소개팅' })).toHaveAttribute('href', '/members/date');
  });

  it('분석가에게는 링크가 없다', async () => {
    await open('ROLE_ANALYST');
    expect(screen.queryByRole('link', { name: '1,200명' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '소개팅' })).not.toBeInTheDocument();
  });
});
