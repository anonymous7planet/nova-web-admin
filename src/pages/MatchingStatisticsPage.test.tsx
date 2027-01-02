import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { readText } from '@/test/readText';
import { renderWithProviders } from '@/test/render';
import MatchingStatisticsPage from './MatchingStatisticsPage';

const SUMMARY = API('/api/member/v1/admin/statistics/matching');
const DAILY = API('/api/member/v1/admin/statistics/matching/daily');
const WEIGHTS = API('/api/member/v1/admin/statistics/matching/weights');

const weightResults = [
  {
    weight: {
      weightId: 2,
      hobby: 25,
      age: 25,
      region: 35,
      lifestyle: 15,
      startedAt: '2026-12-20 10:00:00',
    },
    recommendations: 1200,
    viewed: 800,
    requests: 300,
    friends: 0,
    viewRate: 66.7,
    requestRate: 25,
    friendRate: 0,
  },
  {
    weight: {
      weightId: 1,
      hobby: 40,
      age: 25,
      region: 20,
      lifestyle: 15,
      startedAt: '2026-12-01 00:00:00',
    },
    recommendations: 3,
    viewed: 1,
    requests: 1,
    friends: 1,
    viewRate: 33.3,
    requestRate: 33.3,
    friendRate: 33.3,
  },
];

const summary = {
  recommendations: { total: 1300, viewed: 180, requested: 60, viewRate: 60, requestRate: 20.5 },
  friendRequests: {
    total: 50,
    accepted: 20,
    rejected: 10,
    pending: 10,
    expired: 5,
    cancelled: 3,
    separated: 2,
    acceptanceRate: 50,
  },
  scores: [
    { from: 0, to: 9, recommendations: 0, requests: 0, friends: 0 },
    { from: 90, to: 100, recommendations: 40, requests: 12, friends: 6 },
  ],
};

/** 12월 24일까지 days 일. 마지막 날만 소개 9, 요청 4, 친구 2 이고 나머지는 1·0·0 */
const daily = (days: number) =>
  Array.from({ length: days }, (_, index) => {
    const last = index === days - 1;
    return {
      date: new Date(Date.UTC(2026, 11, 24 - (days - 1 - index))).toISOString().slice(0, 10),
      recommendations: last ? 9 : 1,
      requests: last ? 4 : 0,
      friends: last ? 2 : 0,
    };
  });

/** 매칭 통계 API. 요청한 기간이 쌓인다 */
function mockApi(response: object = summary) {
  const calls: string[] = [];
  const daysOf = (request: Request) => new URL(request.url).searchParams.get('days');
  server.use(
    mock.get(SUMMARY, ({ request }) => {
      calls.push(`summary ${daysOf(request)}`);
      return HttpResponse.json(ok(response));
    }),
    mock.get(DAILY, ({ request }) => {
      calls.push(`daily ${daysOf(request)}`);
      return HttpResponse.json(ok(daily(Number(daysOf(request)))));
    }),
    mock.get(WEIGHTS, ({ request }) => {
      calls.push(`weights ${daysOf(request)}`);
      return HttpResponse.json(ok(weightResults));
    }),
  );
  return calls;
}

const forbidden = () =>
  HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
    status: 403,
  });

const tiles = async () => within(await screen.findByLabelText('매칭 현황'));

describe('매칭 현황', () => {
  it('소개 수와 비율을 보여 준다', async () => {
    mockApi();
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    const list = await tiles();
    expect(list.getByText('자동 소개').parentElement).toHaveTextContent('1,300건');
    expect(list.getByText('자동 소개 열람률').parentElement).toHaveTextContent(
      '60.0%자동 소개 중 180건',
    );
    expect(list.getByText('자동 소개 요청률').parentElement).toHaveTextContent(
      '20.5%자동 소개 중 60건',
    );
    expect(list.getByText('수락률').parentElement).toHaveTextContent('50.0%');
  });

  it('수동 소개는 자동 소개와 나눠 보여 준다', async () => {
    mockApi({
      ...summary,
      manualRecommendations: {
        total: 4,
        viewed: 3,
        requested: 0,
        viewRate: 75,
        requestRate: null,
      },
    });
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    const list = within(await screen.findByLabelText('수동 소개 현황'));
    expect(list.getByText('수동 소개').parentElement).toHaveTextContent('4건');
    expect(list.getByText('수동 소개 열람률').parentElement).toHaveTextContent('75.0%');
    expect(list.getByText('수동 소개 요청률').parentElement).toHaveTextContent('기록 없음');
    expect((await tiles()).getByText('자동 소개').parentElement).toHaveTextContent('1,300건');
  });

  it('예전 서버가 수동 소개를 주지 않으면 그 줄만 숨긴다', async () => {
    mockApi();
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    await tiles();
    expect(screen.queryByLabelText('수동 소개 현황')).not.toBeInTheDocument();
  });

  it('계산할 기록이 없는 비율은 0%가 아니라 기록 없음으로, 진짜 0은 0.0%로 보여 준다', async () => {
    mockApi({
      ...summary,
      recommendations: { total: 0, viewed: 0, requested: 0, viewRate: null, requestRate: null },
      friendRequests: { ...summary.friendRequests, acceptanceRate: 0 },
    });
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    const list = await tiles();
    expect(list.getByText('자동 소개 열람률').parentElement).toHaveTextContent('기록 없음');
    expect(list.getByText('자동 소개 요청률').parentElement).toHaveTextContent('기록 없음');
    expect(list.getByText('수락률').parentElement).toHaveTextContent('0.0%');
  });

  it('친구 요청 결과 6가지와 점수 구간을 높은 점수부터 보여 준다', async () => {
    mockApi();
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    const results = within(await screen.findByRole('table', { name: '친구 요청 결과' }));
    expect(results.getAllByRole('row')).toHaveLength(7); // 제목 + 6개
    expect(results.getByRole('rowheader', { name: '수락' }).closest('tr')).toHaveTextContent(
      '20건40%',
    );
    const rows = within(screen.getByRole('table', { name: '점수 구간별 결과' })).getAllByRole(
      'row',
    );
    expect(rows[1]).toHaveTextContent('90~100점40건12건 (30%)6건 (15%)');
    // 소개가 없는 구간은 비율을 붙이지 않는다
    expect(rows[2]).toHaveTextContent(/^0~9점0건0건0건$/);
  });

  it('실패해도 일별 추이는 보이고, 다시 시도할 수 있다', async () => {
    mockApi();
    server.use(mock.get(SUMMARY, forbidden, { once: true }));
    const { user } = renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    expect(await screen.findByTestId('matching-friends')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByLabelText('매칭 현황')).toBeInTheDocument();
  });
});

describe('소개 점수 비율별 결과', () => {
  it('비율마다 소개한 수와 결과의 수·비율을 함께 보여 준다', async () => {
    mockApi();
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    await screen.findByText('관심사 25 · 나이 25 · 사는 곳 35 · 생활 습관 15');
    const rows = within(screen.getByRole('table', { name: '소개 점수 비율별 결과' })).getAllByRole(
      'row',
    );
    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent('1,200건800건 (66.7%)300건 (25.0%)0건 (0.0%)');
    expect(rows[2]).toHaveTextContent('관심사 40 · 나이 25 · 사는 곳 20 · 생활 습관 15');
  });

  it('소개한 기록이 없으면 안내를 보여 준다', async () => {
    mockApi();
    server.use(mock.get(WEIGHTS, () => HttpResponse.json(ok([]))));
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    expect(await screen.findByText('기간 안에 소개한 기록이 없습니다.')).toBeInTheDocument();
  });

  it('실패해도 다른 통계는 보이고, 다시 시도할 수 있다', async () => {
    mockApi();
    server.use(mock.get(WEIGHTS, forbidden, { once: true }));
    const { user } = renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    expect(await screen.findByLabelText('매칭 현황')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText(/관심사 25/)).toBeInTheDocument();
  });
});

describe('일별 매칭 추이', () => {
  it('기간을 바꾸면 현황, 비율별 결과, 추이를 함께 다시 조회한다', async () => {
    const calls = mockApi();
    const { user } = renderWithProviders(<MatchingStatisticsPage />, {
      route: '/?days=15&service=DATE',
    });
    await screen.findByTestId('matching-requests');
    expect(calls.toSorted()).toEqual(['daily 30', 'summary 30', 'weights 30']);
    await user.selectOptions(screen.getByLabelText('기간'), '7');
    await waitFor(() =>
      expect(calls.toSorted()).toEqual([
        'daily 30',
        'daily 7',
        'summary 30',
        'summary 7',
        'weights 30',
        'weights 7',
      ]),
    );
  });

  it('소개·요청·친구를 따로 그리고, 막대에 올리면 값을 보여 준다', async () => {
    mockApi();
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?days=7&service=DATE' });
    const chart = await screen.findByTestId('matching-recommendations');
    const bars = chart.querySelectorAll('[data-date]');
    expect(bars).toHaveLength(7);
    fireEvent.pointerEnter(bars[6]!);
    expect(within(chart).getByText('9건')).toBeInTheDocument();
    expect(within(chart).getByText('2026-12-24 (오늘)')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '소개' }).parentElement).toHaveTextContent('15건');
    expect(screen.getByRole('heading', { name: '친구가 됨' }).parentElement).toHaveTextContent(
      '2건',
    );
  });

  it('표에는 최근 날짜부터 나온다', async () => {
    mockApi();
    const { user } = renderWithProviders(<MatchingStatisticsPage />, {
      route: '/?days=7&service=DATE',
    });
    await user.click(await screen.findByText('표로 보기'));
    const rows = within(screen.getByRole('table', { name: '일별 매칭 추이' })).getAllByRole('row');
    expect(rows).toHaveLength(8);
    expect(rows[1]).toHaveTextContent('2026-12-249건4건2건');
  });
});

describe('CSV 다운로드', () => {
  afterEach(() => vi.restoreAllMocks());

  it('화면에 받은 소개·요청·친구 수를 저장한다', async () => {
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
    const { user } = renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    const button = await screen.findByRole('button', { name: 'CSV 다운로드' });
    expect(button).toBeDisabled(); // 아직 받는 중
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);
    expect(saved[0]?.name).toBe('matching-30days-2026-12-24.csv');
    const text = await readText(saved[0]!.blob);
    const lines = text.trimEnd().split('\r\n');
    expect(lines).toHaveLength(31);
    expect(lines[0]).toBe('날짜,소개,친구 요청,친구가 됨');
    expect(lines.at(-1)).toBe('2026-12-24,9,4,2');
    // 새로 요청하지 않는다
    expect(calls).toHaveLength(3);
  });

  it('받지 못했으면 누를 수 없다', async () => {
    mockApi();
    server.use(mock.get(DAILY, forbidden));
    renderWithProviders(<MatchingStatisticsPage />, { route: '/?service=DATE' });
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CSV 다운로드' })).toBeDisabled();
  });
});

describe('비교 보기', () => {
  it('소개팅과 맞선을 나란히 보여 주고, 하나를 고르면 그 서비스만 조회한다', async () => {
    const services: (string | null)[] = [];
    mockApi();
    server.use(
      mock.get(SUMMARY, ({ request }) => {
        services.push(new URL(request.url).searchParams.get('service'));
        return HttpResponse.json(ok(summary));
      }),
    );
    const { user } = renderWithProviders(<MatchingStatisticsPage />);
    const table = within(await screen.findByRole('table', { name: '소개팅·맞선 비교' }));
    expect(table.getByRole('columnheader', { name: '맞선' })).toBeInTheDocument();
    expect(services.toSorted()).toEqual(['DATE', 'MATCH']);

    await user.selectOptions(screen.getByLabelText('보기'), '맞선만');
    await waitFor(() => expect(screen.getByLabelText('매칭 현황')).toBeInTheDocument());
    expect(services.at(-1)).toBe('MATCH');
  });
});
