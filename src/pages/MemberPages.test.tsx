/** 회원 목록·상세 화면 테스트 (목록에서 상세로 오가는 흐름 포함) */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { createQueryClient } from '@/app/queryClient';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { memberDetail, memberSummary, pageOf } from '@/test/msw/members';
import { server } from '@/test/msw/server';
import MemberDetailPage from './MemberDetailPage';
import MemberListPage from './MemberListPage';

const MEMBERS = API('/api/member/v1/admin/members');
const MEMOS = `${MEMBERS}/uuid-1/memos`;
const SESSIONS = API('/api/auth/v1/admin/users/uuid-1/sessions');

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/members', element: <MemberListPage /> },
      { path: '/members/date', element: <MemberListPage type="DATE" /> },
      { path: '/members/:userUuid', element: <MemberDetailPage /> },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
      <DialogHost />
      <Toaster />
    </QueryClientProvider>,
  );
  return { router, user: userEvent.setup() };
}

function signInAs(role: string) {
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });
}

/** 목록 API. 받은 조건은 requests 에 쌓인다 */
function mockList(totalElements = 1) {
  const requests: Record<string, string>[] = [];
  server.use(
    mock.get(MEMBERS, ({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams);
      requests.push(params);
      return HttpResponse.json(ok(pageOf([memberSummary()], Number(params.page), totalElements)));
    }),
  );
  return requests;
}

/** 상세 API. 정지·해제하면 다음 조회부터 바뀐 상태를 준다 */
function mockDetail(detail = memberDetail()) {
  let current = detail;
  const sent: unknown[] = [];
  server.use(
    mock.get(SESSIONS, () => HttpResponse.json(ok([]))),
    mock.get(MEMOS, () => HttpResponse.json(ok(pageOf([], 0, 0)))),
    mock.get(`${MEMBERS}/uuid-1`, () => HttpResponse.json(ok(current))),
    mock.get(
      API('/api/auth/v1/members/uuid-1/profile-images/a.jpg'),
      () => new HttpResponse(new Uint8Array([1]), { headers: { 'Content-Type': 'image/jpeg' } }),
    ),
    mock.post(`${MEMBERS}/uuid-1/suspend`, async ({ request }) => {
      const { body } = (await request.json()) as { body: { reason: string } };
      sent.push(body);
      current = memberDetail({
        summary: memberSummary({ status: 'SUSPENDED' }),
        suspendedReason: body.reason,
        suspendedAt: '2026-12-24T11:00:00',
      });
      return HttpResponse.json(ok(null));
    }),
    mock.post(`${MEMBERS}/uuid-1/resume`, () => {
      sent.push('resume');
      current = memberDetail();
      return HttpResponse.json(ok(null));
    }),
  );
  return sent;
}

const suspended = (suspendedUntil: string | null = null) =>
  memberDetail({
    suspendedUntil,
    summary: memberSummary({ status: 'SUSPENDED' }),
    suspendedReason: '욕설 신고 3회',
    suspendedAt: '2026-12-24T11:00:00',
  });

beforeEach(() => signInAs('ROLE_ADMIN'));

it('프로필 사진 중 대표와 증명사진을 표시한다', async () => {
  const photo = (imageId: number, isMain: 'Y' | 'N', isIdPhoto: 'Y' | 'N') => ({
    ...memberDetail().images[0]!,
    imageId,
    sortOrder: imageId,
    isMain,
    isIdPhoto,
  });
  mockDetail(
    memberDetail({ images: [photo(1, 'Y', 'N'), photo(2, 'N', 'Y'), photo(3, 'N', 'N')] }),
  );
  renderAt('/members/uuid-1');
  const photos = within(await screen.findByRole('region', { name: '프로필 사진' }));
  expect(photos.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    '대표',
    '증명사진',
    '',
  ]);
});

describe('정지 종료일', () => {
  it.each([
    ['2027-01-09T10:00:00', '2027-01-09 10:00'],
    [null, /^기간 없음/],
  ])('%s', async (suspendedUntil, text) => {
    mockDetail(suspended(suspendedUntil));
    renderAt('/members/uuid-1');
    expect(await screen.findByText(text)).toBeInTheDocument();
  });
});

describe('회원 목록', () => {
  it('회원을 보여 주고, 조건이 없으면 페이지 값만 보낸다', async () => {
    const requests = mockList();
    renderAt('/members');
    const row = within((await screen.findByRole('link', { name: '별빛여행자' })).closest('tr')!);
    for (const text of ['홍*동', '정상', '소개팅', '남성', '2회', '2026-12-24']) {
      expect(row.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByText('전체 1명')).toBeInTheDocument();
    expect(requests).toEqual([{ page: '0', size: '20' }]);
  });

  it('검색을 누르면 조건을 주소에 담아 첫 페이지부터 조회하고, 지우면 처음으로 돌아간다', async () => {
    const requests = mockList(100);
    const { router, user } = renderAt('/members?page=3');
    await screen.findByText('전체 100명');
    await user.type(screen.getByLabelText('닉네임'), '별빛');
    await user.selectOptions(screen.getByLabelText('상태'), '정지');
    await user.selectOptions(screen.getByLabelText('성별'), '여성');
    expect(requests).toHaveLength(1); // 누르기 전에는 조회하지 않는다
    await user.click(screen.getByRole('button', { name: '검색' }));

    await waitFor(() =>
      expect(requests.at(-1)).toEqual({
        nickname: '별빛',
        status: 'SUSPENDED',
        gender: 'F',
        page: '0',
        size: '20',
      }),
    );
    expect(new URLSearchParams(router.state.location.search).get('nickname')).toBe('별빛');

    await user.click(screen.getByRole('button', { name: '조건 지우기' }));
    await waitFor(() => expect(router.state.location.search).toBe(''));
    expect(screen.getByLabelText('닉네임')).toHaveValue('');
  });

  it('나이·시/도·신고·마지막 로그인 조건과 정렬을 요청에 담는다', async () => {
    const requests = mockList();
    const { user } = renderAt('/members');
    await screen.findByText('전체 1명');
    await user.type(screen.getByLabelText('나이 시작'), '9');
    await user.type(screen.getByLabelText('나이 끝'), '30');
    await user.selectOptions(screen.getByLabelText('사는 시/도'), '서울');
    await user.selectOptions(screen.getByLabelText('신고받은 적'), '없음');
    await user.type(screen.getByLabelText('마지막 로그인 시작'), '2026-12-01');
    await user.type(screen.getByLabelText('마지막 로그인 끝'), '2026-12-31');
    await user.selectOptions(screen.getByLabelText('정렬'), '신고 많은 순');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(requests.at(-1)).toEqual({
        minAge: '9',
        maxAge: '30',
        city: '서울',
        reported: 'false',
        lastLoginFrom: '2026-12-01',
        lastLoginTo: '2026-12-31',
        sort: 'REPORT_COUNT',
        page: '0',
        size: '20',
      }),
    );
  });

  it.each([
    ['121', '', '0~120 사이 숫자로 입력해 주세요.'],
    ['', '1a', '0~120 사이 숫자로 입력해 주세요.'],
    ['100', '30', '시작 나이가 끝 나이보다 많습니다.'],
  ])('나이가 잘못되면 조회하지 않고 알린다 (%s~%s)', async (min, max, message) => {
    const requests = mockList();
    const { user } = renderAt('/members');
    await screen.findByText('전체 1명');
    if (min) await user.type(screen.getByLabelText('나이 시작'), min);
    if (max) await user.type(screen.getByLabelText('나이 끝'), max);
    await user.click(screen.getByRole('button', { name: '검색' }));
    expect(screen.getByText(message)).toBeInTheDocument();
    expect(requests).toHaveLength(1);
  });

  it('가입일 시작이 끝보다 늦으면 조회하지 않고 알린다', async () => {
    const requests = mockList();
    const { user } = renderAt('/members?joinedFrom=2026-12-10&joinedTo=2026-12-20');
    await screen.findByText('전체 1명');
    await user.clear(screen.getByLabelText('가입일 시작'));
    await user.type(screen.getByLabelText('가입일 시작'), '2026-12-25');
    await user.click(screen.getByRole('button', { name: '검색' }));
    expect(await screen.findByText('시작일이 종료일보다 늦습니다.')).toBeInTheDocument();
    expect(requests).toHaveLength(1);
  });

  it('없는 페이지면 마지막 페이지로 옮긴다', async () => {
    const requests = mockList(45);
    renderAt('/members?page=99');
    await waitFor(() => expect(requests.at(-1)?.page).toBe('2'));
  });

  it('조건에 맞는 회원이 없으면 안내한다', async () => {
    server.use(mock.get(MEMBERS, () => HttpResponse.json(ok(pageOf([])))));
    renderAt('/members?nickname=없음');
    expect(await screen.findByText('조건에 맞는 회원이 없습니다.')).toBeInTheDocument();
  });

  it('불러오지 못하면 서버 문구와 다시 시도 버튼을 보여 준다', async () => {
    server.use(
      mock.get(MEMBERS, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
          status: 403,
        }),
      ),
    );
    const { user } = renderAt('/members');
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    mockList();
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByRole('link', { name: '별빛여행자' })).toBeInTheDocument();
  });
});

describe('회원 구분별 목록', () => {
  it('그 구분만 조회하고, 이미 정해진 조건과 전체에서 찾는 칸은 숨긴다', async () => {
    const requests = mockList();
    const { user } = renderAt('/members/date?approval=WAITING&serviceMode=MATCH&gender=F');
    expect(await screen.findByRole('heading', { name: '소개팅 회원' })).toBeInTheDocument();
    await screen.findByText('전체 1명');
    expect(requests).toEqual([{ memberType: 'DATE', gender: 'F', page: '0', size: '20' }]);
    for (const label of ['가입 승인', '이용 서비스', '이메일·휴대폰으로 찾기']) {
      expect(screen.queryByLabelText(label)).not.toBeInTheDocument();
    }
    expect(screen.queryByRole('columnheader', { name: '이용 서비스' })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('상태'), '정지');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(requests.at(-1)).toMatchObject({ memberType: 'DATE', status: 'SUSPENDED' }),
    );
  });

  it('소개팅 회원 목록은 소개 상태와 수락률을 보여 준다', async () => {
    server.use(
      mock.get(MEMBERS, () =>
        HttpResponse.json(
          ok(pageOf([memberSummary({ introductionState: 'INCOMPLETE', acceptRate: 40 })], 0, 1)),
        ),
      ),
    );
    renderAt('/members/date');
    expect(await screen.findByText('제외 · 미완성')).toBeInTheDocument();
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  it('미접속 제외와 휴면을 보여 주고, 미접속·휴면 조건을 요청에 담는다', async () => {
    const requests: Record<string, string>[] = [];
    server.use(
      mock.get(MEMBERS, ({ request }) => {
        requests.push(Object.fromEntries(new URL(request.url).searchParams));
        const member = memberSummary({
          introductionState: 'INACTIVE',
          dormantAt: '2027-01-25T10:00:00',
          lastAccessAt: '2026-12-20T08:00:00',
        });
        return HttpResponse.json(ok(pageOf([member], 0, 1)));
      }),
    );
    const { user } = renderAt('/members/date');
    const row = within((await screen.findByText('제외 · 미접속')).closest('tr')!);
    expect(row.getByText('휴면')).toBeInTheDocument();
    expect(row.getByText('2026-12-20 08:00')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('미접속'), '23일 이상');
    await user.selectOptions(screen.getByLabelText('휴면'), '휴면만');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(requests.at(-1)).toMatchObject({ inactiveDays: '23', dormant: 'true' }),
    );
  });

  it('상세에서 목록으로 가면 보던 구분과 조건으로 돌아온다', async () => {
    mockList();
    mockDetail();
    const { router, user } = renderAt('/members/date?gender=M');
    await user.click(await screen.findByRole('link', { name: '별빛여행자' }));
    await user.click(await screen.findByRole('link', { name: '목록으로' }));
    expect(router.state.location.pathname).toBe('/members/date');
    expect(router.state.location.search).toBe('?gender=M');
  });

  it('매니저는 맞선 조건을 고를 수 없고, 주소에 있어도 보내지 않는다', async () => {
    signInAs('ROLE_MANAGER');
    const requests = mockList();
    renderAt('/members?serviceMode=MATCH');
    await screen.findByText('전체 1명');
    expect(requests).toEqual([{ page: '0', size: '20' }]);
    const options = within(screen.getByLabelText('이용 서비스')).getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      '전체',
      '미승인',
      '소개팅',
      '맞선 승인 대기',
    ]);
    expect(screen.getByText(/맞선 회원은 관리자 이상만/)).toBeInTheDocument();
  });

  it('관리자는 맞선 조건으로 조회할 수 있다', async () => {
    const requests = mockList();
    renderAt('/members?serviceMode=MATCH');
    await screen.findByText('전체 1명');
    expect(requests).toEqual([{ serviceMode: 'MATCH', page: '0', size: '20' }]);
    expect(screen.queryByText(/맞선 회원은 관리자 이상만/)).not.toBeInTheDocument();
  });
});

describe('이메일·휴대폰으로 찾기', () => {
  it('본문으로만 보내고 주소에는 남기지 않는다', async () => {
    mockList(100);
    const sent: unknown[] = [];
    server.use(
      mock.post(`${MEMBERS}/search`, async ({ request }) => {
        sent.push(((await request.json()) as { body: unknown }).body);
        expect(request.url).not.toContain('example.com');
        return HttpResponse.json(ok([memberSummary({ nickname: '찾은회원' })]));
      }),
    );
    const { router, user } = renderAt('/members');
    await screen.findByText('전체 100명');
    await user.type(screen.getByLabelText('이메일·휴대폰으로 찾기'), ' user@example.com ');
    await user.click(screen.getByRole('button', { name: '찾기' }));

    expect(await screen.findByRole('link', { name: '찾은회원' })).toBeInTheDocument();
    expect(sent).toEqual([{ contact: 'user@example.com' }]);
    expect(router.state.location.search).toBe('');

    await user.click(screen.getByRole('button', { name: '목록으로' }));
    expect(screen.getByRole('link', { name: '별빛여행자' })).toBeInTheDocument();
  });

  it('비어 있으면 보내지 않고, 일치하는 회원이 없으면 안내한다', async () => {
    mockList();
    const called = vi.fn();
    server.use(
      mock.post(`${MEMBERS}/search`, () => {
        called();
        return HttpResponse.json(ok([]));
      }),
    );
    const { user } = renderAt('/members');
    await screen.findByText('전체 1명');
    await user.click(screen.getByRole('button', { name: '찾기' }));
    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    expect(called).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('이메일·휴대폰으로 찾기'), '01012345678');
    await user.click(screen.getByRole('button', { name: '찾기' }));
    expect(await screen.findByText('일치하는 회원이 없습니다.')).toBeInTheDocument();
  });
});

describe('회원 상세', () => {
  it('목록의 조건을 기억해 돌아가고, 가린 개인정보와 코드 이름을 보여 준다', async () => {
    mockList();
    mockDetail();
    const { router, user } = renderAt('/members?status=NORMAL');
    await user.click(await screen.findByRole('link', { name: '별빛여행자' }));

    expect(await screen.findByRole('heading', { name: '별빛여행자' })).toBeInTheDocument();
    for (const text of ['us**@example.com', '010****5678', '서울 강남구', '카카오', '175.5cm']) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByText('예 (하루 10개비, 전자담배)')).toBeInTheDocument();
    expect(await screen.findByText('일반 직장인')).toBeInTheDocument();
    expect(await screen.findByText('여행')).toBeInTheDocument();
    expect(await screen.findByRole('img', { name: '프로필 사진 1' })).toHaveAttribute(
      'src',
      expect.stringContaining('blob:'),
    );
    expect(screen.queryByText('정지 정보')).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '목록으로' }));
    expect(router.state.location.search).toBe('?status=NORMAL');
  });

  it('코드 이름을 못 받으면 코드 값을 보여 주고 오류 창을 띄우지 않는다', async () => {
    mockDetail();
    server.use(
      mock.get(API('/api/system/v1/codes/enums/:name'), () =>
        HttpResponse.json(fail({ code: 'COMMON-400-00', displayType: 'ALERT' }), { status: 400 }),
      ),
    );
    renderAt('/members/uuid-1');
    expect(await screen.findByText('OFFICE')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('가입할 때 받지 않은 항목은 비어 있어도 "없음" 으로 보여 준다', async () => {
    const filled = memberDetail();
    const { account, birthDate, gender, nickname } = filled.info;
    const empty = Object.fromEntries(Object.keys(filled.info).map((key) => [key, null]));
    mockDetail(
      memberDetail({
        summary: memberSummary({ serviceMode: null }),
        info: { ...empty, account, birthDate, gender, nickname, hobbies: [], introductions: [] },
      }),
    );
    renderAt('/members/uuid-1');
    await screen.findByRole('heading', { name: '별빛여행자' });
    const valueOf = (label: string) => screen.getByText(label).nextElementSibling;
    for (const label of ['키', 'MBTI', '혈액형', '종교', '최종 학력', '직업군', '흡연', '관심사']) {
      expect(valueOf(label)).toHaveTextContent(/^없음$/);
    }
    expect(screen.queryByText(/null|NaN|undefined/)).not.toBeInTheDocument();
  });

  it('MBTI 와 혈액형을 모르면 "모름", 전에 기타로 가입한 회원의 성별은 "기타"로 보여 준다', async () => {
    mockDetail(
      memberDetail({
        info: { ...memberDetail().info, mbti: 'NONE', bloodType: 'UNK', gender: 'O' },
      }),
    );
    renderAt('/members/uuid-1');
    await waitFor(() => expect(screen.getAllByText('모름')).toHaveLength(2));
    expect(screen.getByText('기타')).toBeInTheDocument();
  });

  it('없는 회원이면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(`${MEMBERS}/uuid-1`, () =>
        HttpResponse.json(fail({ code: 'MEMBER-404-01', message: '사용자를 찾을 수 없습니다.' }), {
          status: 404,
        }),
      ),
    );
    renderAt('/members/uuid-1');
    expect(await screen.findByText('사용자를 찾을 수 없습니다.')).toBeInTheDocument();
  });
});

describe('회원 정지·해제', () => {
  it('사유를 적어야 정지할 수 있고, 정지하면 화면이 바로 바뀐다', async () => {
    const sent = mockDetail();
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '회원 정지' }));
    const modal = within(screen.getByRole('dialog'));
    await user.click(modal.getByRole('button', { name: '회원 정지' }));
    expect(await modal.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    expect(sent).toHaveLength(0);

    await user.type(modal.getByLabelText(/정지 사유/), '욕설 신고 3회');
    await user.click(modal.getByRole('button', { name: '회원 정지' }));
    expect(await screen.findByText('회원을 정지했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([{ reason: '욕설 신고 3회' }]);
    expect(await screen.findByRole('button', { name: '정지 해제' })).toBeInTheDocument();
    expect(screen.getByText('욕설 신고 3회')).toBeInTheDocument();
  });

  it('확인한 뒤에만 정지를 해제한다', async () => {
    const sent = mockDetail(suspended());
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '정지 해제' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '정지 해제' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '정지 해제' }));
    expect(await screen.findByText('정지를 해제했습니다.')).toBeInTheDocument();
    expect(sent).toEqual(['resume']);
    expect(await screen.findByRole('button', { name: '회원 정지' })).toBeInTheDocument();
  });

  it('매니저는 정지 사유까지 볼 수 있지만 버튼은 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockDetail(suspended());
    renderAt('/members/uuid-1');
    expect(await screen.findByText('욕설 신고 3회')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '정지 해제' })).not.toBeInTheDocument();
  });

  it('탈퇴한 회원에게는 버튼이 없다', async () => {
    mockDetail(
      memberDetail({
        summary: memberSummary({ status: 'WITHDRAWN' }),
        withdrawnAt: '2026-12-24T12:00:00',
      }),
    );
    renderAt('/members/uuid-1');
    expect(await screen.findByText('탈퇴 일시')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '회원 정지' })).not.toBeInTheDocument();
  });
});

describe('로그인 기기', () => {
  /** 기기 API. 로그아웃하면 목록에서도 빠진다 */
  function mockSessions() {
    const sent: unknown[] = [];
    let current = [
      { deviceId: 'phone-1', lastIssuedAt: '2026-12-24T10:30:00' },
      { deviceId: 'web/2', lastIssuedAt: null },
    ];
    const reasonOf = async (request: Request) =>
      ((await request.json()) as { body: { reason: string } }).body.reason;
    server.use(
      mock.get(SESSIONS, () => HttpResponse.json(ok(current))),
      mock.post(`${SESSIONS}/logout`, async ({ request }) => {
        sent.push(['all', await reasonOf(request)]);
        current = [];
        return HttpResponse.json(ok(null));
      }),
      mock.post(`${SESSIONS}/:deviceId/logout`, async ({ request, params }) => {
        sent.push([params.deviceId, await reasonOf(request)]);
        current = current.filter(({ deviceId }) => deviceId !== params.deviceId);
        return HttpResponse.json(ok(null));
      }),
    );
    return sent;
  }

  it('매니저도 사유를 적어 한 기기만 로그아웃시킬 수 있다', async () => {
    signInAs('ROLE_MANAGER');
    mockDetail();
    const sent = mockSessions();
    const { user } = renderAt('/members/uuid-1');
    expect(await screen.findByText('마지막 사용 2026-12-24 10:30')).toBeInTheDocument();
    expect(screen.getByText('마지막 사용 없음')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'web/2 로그아웃' }));
    const modal = within(screen.getByRole('dialog'));
    await user.click(modal.getByRole('button', { name: '로그아웃' }));
    expect(await modal.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    expect(sent).toHaveLength(0);

    await user.type(modal.getByLabelText(/로그아웃 사유/), '분실 신고');
    await user.click(modal.getByRole('button', { name: '로그아웃' }));
    expect(await screen.findByText('로그아웃시켰습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['web/2', '분실 신고']]);
    await waitFor(() => expect(screen.queryByText('web/2')).not.toBeInTheDocument());
    expect(screen.getByText('phone-1')).toBeInTheDocument();
  });

  it('모든 기기를 로그아웃시키면 빈 목록이 되고 버튼이 사라진다', async () => {
    mockDetail();
    const sent = mockSessions();
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '모든 기기 로그아웃' }));
    const modal = within(screen.getByRole('dialog'));
    await user.type(modal.getByLabelText(/로그아웃 사유/), '도용 의심');
    await user.click(modal.getByRole('button', { name: '로그아웃' }));
    expect(await screen.findByText('로그인한 기기가 없습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['all', '도용 의심']]);
    expect(screen.queryByRole('button', { name: '모든 기기 로그아웃' })).not.toBeInTheDocument();
  });

  it('기기 목록만 실패하면 회원 정보는 그대로 보여 준다', async () => {
    mockDetail();
    server.use(
      mock.get(SESSIONS, () =>
        HttpResponse.json(fail({ code: 'COMMON-400-00', message: '기기 조회 실패' }), {
          status: 400,
        }),
      ),
    );
    renderAt('/members/uuid-1');
    expect(await screen.findByText('기기 조회 실패')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '별빛여행자' })).toBeInTheDocument();
  });
});

describe('가입 승인·반려', () => {
  const waiting = () =>
    memberDetail({ summary: memberSummary({ status: 'PENDING', approval: 'WAITING' }) });
  const rejected = (rejectedReason = '얼굴이 보이는 사진으로 바꿔 주세요') =>
    memberDetail({
      summary: memberSummary({ status: 'PENDING', approval: 'REJECTED' }),
      rejectedReason,
      rejectedAt: '2026-12-25T10:00:00',
    });

  /** 승인·반려하면 다음 조회부터 바뀐 상태를 준다 */
  function mockApproval(detail = waiting()) {
    mockDetail(detail);
    let current = detail;
    const sent: unknown[] = [];
    server.use(
      mock.get(`${MEMBERS}/uuid-1`, () => HttpResponse.json(ok(current))),
      mock.post(`${MEMBERS}/uuid-1/approve`, () => {
        sent.push('approve');
        current = memberDetail();
        return HttpResponse.json(ok(null));
      }),
      mock.post(`${MEMBERS}/uuid-1/reject`, async ({ request }) => {
        const { body } = (await request.json()) as { body: { reason: string } };
        sent.push(body);
        current = rejected(body.reason);
        return HttpResponse.json(ok(null));
      }),
    );
    return sent;
  }

  // 매니저도 할 수 있다
  beforeEach(() => signInAs('ROLE_MANAGER'));

  it('확인한 뒤에만 승인하고, 승인하면 버튼이 사라진다', async () => {
    const sent = mockApproval();
    const { user } = renderAt('/members/uuid-1');
    expect(await screen.findByText('가입 대기')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '가입 승인' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '가입 승인' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '가입 승인' }));
    expect(await screen.findByText('가입을 승인했습니다.')).toBeInTheDocument();
    expect(await screen.findByText('정상')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '가입 승인' })).not.toBeInTheDocument();
    expect(sent).toEqual(['approve']);
  });

  it('사유가 회원에게 보인다고 알리고, 사유를 적어야 반려한다', async () => {
    const sent = mockApproval();
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '가입 반려' }));
    const modal = within(screen.getByRole('dialog'));
    expect(modal.getByText(/회원에게 그대로 보입니다/)).toBeInTheDocument();
    expect(modal.queryByText(/회원에게는 보이지 않습니다/)).not.toBeInTheDocument();
    await user.click(modal.getByRole('button', { name: '가입 반려' }));
    // 사유와 설명을 모두 채워야 한다
    expect(await modal.findAllByText('필수 입력 항목입니다.')).toHaveLength(2);
    expect(sent).toHaveLength(0);

    await user.selectOptions(modal.getByLabelText(/^반려 사유/), '얼굴이 안 보임');
    await user.type(modal.getByLabelText(/회원에게 보일 설명/), '사진을 바꿔 주세요');
    await user.click(modal.getByRole('button', { name: '가입 반려' }));
    expect(await screen.findByText('가입을 반려했습니다.')).toBeInTheDocument();
    expect(await screen.findByText('사진을 바꿔 주세요')).toBeInTheDocument();
    expect(screen.getByText('가입 반려')).toBeInTheDocument(); // 상태 배지
    expect(sent).toEqual([
      { type: 'RETRY', reason: '사진을 바꿔 주세요', category: expect.any(String) },
    ]);
  });

  it('관리자는 영구 반려를 바로 정할 수 있다', async () => {
    signInAs('ROLE_ADMIN');
    const sent = mockApproval();
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '가입 반려' }));
    const modal = within(screen.getByRole('dialog'));
    await user.selectOptions(modal.getByLabelText(/^반려 사유/), '다른 사람의 사진 사용');
    expect(modal.getByLabelText('반려 종류')).toHaveValue('PERMANENT');
    expect(modal.queryByLabelText(/관리자에게 전할 의견/)).not.toBeInTheDocument();
    await user.type(modal.getByLabelText(/회원에게 보일 설명/), '도용');
    await user.click(modal.getByRole('button', { name: '가입 반려' }));
    expect(await screen.findByText('가입을 반려했습니다.')).toBeInTheDocument();
    expect(sent.at(-1)).toMatchObject({ type: 'PERMANENT', reason: '도용' });
  });

  it('매니저가 30일 반려를 고르면 의견을 적어 관리자에게 올린다', async () => {
    signInAs('ROLE_MANAGER');
    const sent = mockApproval();
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '가입 반려' }));
    const modal = within(screen.getByRole('dialog'));
    await user.selectOptions(modal.getByLabelText(/^반려 사유/), '기타 (직접 씀)');
    await user.selectOptions(modal.getByLabelText('반려 종류'), '30일 뒤 다시 신청');
    await user.type(modal.getByLabelText(/회원에게 보일 설명/), '사진 도용 의심');
    await user.click(modal.getByRole('button', { name: '관리자에게 올리기' }));
    expect(await modal.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    await user.type(modal.getByLabelText(/관리자에게 전할 의견/), '확인 부탁드립니다');
    await user.click(modal.getByRole('button', { name: '관리자에게 올리기' }));
    expect(await screen.findByText('관리자에게 올렸습니다.')).toBeInTheDocument();
    expect(sent.at(-1)).toMatchObject({ type: 'DAYS30', opinion: '확인 부탁드립니다' });
  });

  it('반려한 회원은 사유를 바꾸거나 승인할 수 있다', async () => {
    mockApproval(rejected());
    renderAt('/members/uuid-1');
    expect(await screen.findByText('얼굴이 보이는 사진으로 바꿔 주세요')).toBeInTheDocument();
    expect(screen.getByText('2026-12-25 10:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '반려 사유 변경' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '가입 승인' })).toBeInTheDocument();
  });

  it('다른 관리자가 먼저 처리했으면 서버 문구를 알리고 바뀐 상태를 보여 준다', async () => {
    mockApproval();
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '가입 승인' }));
    server.use(
      mock.get(`${MEMBERS}/uuid-1`, () => HttpResponse.json(ok(memberDetail()))),
      mock.post(`${MEMBERS}/uuid-1/approve`, () =>
        HttpResponse.json(
          fail({
            code: 'MEMBER-409-08',
            message: '승인을 기다리는 회원이 아닙니다.',
            displayType: 'TOAST',
          }),
          { status: 409 },
        ),
      ),
    );
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '가입 승인' }));
    expect(await screen.findByText('승인을 기다리는 회원이 아닙니다.')).toBeInTheDocument();
    expect(await screen.findByText('정상')).toBeInTheDocument();
  });

  it('승인 전인 회원은 관리자도 정지할 수 없고, 승인된 회원에게는 승인 버튼이 없다', async () => {
    signInAs('ROLE_ADMIN');
    mockApproval();
    const { user } = renderAt('/members/uuid-1');
    const approve = await screen.findByRole('button', { name: '가입 승인' });
    expect(screen.queryByRole('button', { name: '회원 정지' })).not.toBeInTheDocument();
    await user.click(approve);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '가입 승인' }));
    expect(await screen.findByRole('button', { name: '회원 정지' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '가입 승인' })).not.toBeInTheDocument();
  });

  it('목록은 승인 상태로 검색하고, 반려한 회원을 구분해 보여 준다', async () => {
    const requests: (string | null)[] = [];
    server.use(
      mock.get(MEMBERS, ({ request }) => {
        requests.push(new URL(request.url).searchParams.get('approval'));
        return HttpResponse.json(
          ok(pageOf([memberSummary({ status: 'PENDING', approval: 'REJECTED' })])),
        );
      }),
    );
    const { user } = renderAt('/members?approval=WAITING');
    const link = await screen.findByRole('link', { name: '별빛여행자' });
    expect(within(link.closest('tr')!).getByText('가입 반려')).toBeInTheDocument();
    expect(screen.getByLabelText('가입 승인')).toHaveValue('WAITING');
    await user.selectOptions(screen.getByLabelText('가입 승인'), '반려');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() => expect(requests).toEqual(['WAITING', 'REJECTED']));
  });
});

describe('회원 기록 바로가기', () => {
  it.each([
    ['ROLE_SYSTEM', 1],
    ['ROLE_ADMIN', 0],
  ])('%s 의 활동 기록 링크 개수: %s', async (role, count) => {
    signInAs(role);
    mockDetail();
    renderAt('/members/uuid-1');
    const links = within(await screen.findByRole('navigation', { name: '이 회원의 기록' }));
    expect(links.getByRole('link', { name: '받은 신고' })).toHaveAttribute(
      'href',
      '/reports?reportedUserUuid=uuid-1',
    );
    expect(links.getByRole('link', { name: '제재 이력' })).toHaveAttribute(
      'href',
      '/sanctions?userUuid=uuid-1',
    );
    const logs = links.queryAllByRole('link', { name: '관리자 활동 기록' });
    expect(logs.map((link) => link.getAttribute('href'))).toEqual(
      Array.from({ length: count }, () => '/activity-logs?target=uuid-1'),
    );
  });
});

describe('이용 서비스', () => {
  const off = memberSummary({ serviceMode: null });

  it('소개팅으로 검색하면 DATE 를 보낸다', async () => {
    const requests = mockList();
    const { user } = renderAt('/members');
    await screen.findByText('전체 1명');
    await user.selectOptions(screen.getByLabelText('이용 서비스'), '소개팅');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() => expect(requests.at(-1)?.serviceMode).toBe('DATE'));
  });

  it('소개팅/맞선을 켜지 않은 회원은 목록에 그렇게 표시하고, 삭제된 회원은 "-" 로 둔다', async () => {
    server.use(
      mock.get(MEMBERS, () =>
        HttpResponse.json(ok(pageOf([off, { ...off, userUuid: 'uuid-2', nickname: null }], 0, 2))),
      ),
    );
    renderAt('/members');
    const row = async (name: string) => (await screen.findByRole('link', { name })).closest('tr');
    expect(await row('별빛여행자')).toHaveTextContent('소개팅/맞선 안 함');
    expect(await row('(삭제된 회원)')).not.toHaveTextContent('소개팅/맞선 안 함');
  });

  it('켜지 않은 회원의 상세도 그대로 보인다', async () => {
    mockDetail(memberDetail({ summary: off }));
    renderAt('/members/uuid-1');
    expect(await screen.findByText('소개팅/맞선 안 함')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '별빛여행자' })).toBeInTheDocument();
  });
});

describe('개인정보가 삭제된 탈퇴 회원', () => {
  const summary = memberSummary({
    status: 'WITHDRAWN',
    nickname: null,
    name: null,
    birthDate: null,
    serviceMode: null,
  });

  it('상세에 안내와 삭제 일시를 보여 주고, 빈 값은 "없음" 으로 보여 준다', async () => {
    const { info } = memberDetail();
    const empty = Object.fromEntries(Object.keys(info).map((key) => [key, null]));
    mockDetail(
      memberDetail({
        summary,
        withdrawnAt: '2026-06-25T04:00:00',
        purgedAt: '2026-12-25T04:50:00',
        info: {
          ...empty,
          account: {
            ...info.account,
            email: null,
            name: null,
            phoneNumber: null,
            city: null,
            district: null,
          },
          gender: 'M',
          height: 0,
          hobbies: [],
          introductions: [],
        },
        images: [],
      }),
    );
    renderAt('/members/uuid-1');
    const notice = await screen.findByRole('region', { name: '개인정보가 삭제된 탈퇴 회원입니다' });
    expect(notice).toHaveTextContent('삭제 일시2026-12-25 04:50');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('(삭제된 회원)');
    for (const label of ['이름', '이메일', '휴대폰', '사는 곳', '생년월일', '키']) {
      expect(screen.getByText(label, { selector: 'dt' }).nextElementSibling).toHaveTextContent(
        /^없음$/,
      );
    }
    expect(screen.queryByText('소개팅/맞선 안 함')).not.toBeInTheDocument();
    expect(screen.getByText(/새로 쓸 수 없습니다/)).toBeInTheDocument();
    expect(screen.queryByLabelText('새 메모*')).not.toBeInTheDocument();
    expect(screen.queryByText('프로필 사진')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '회원 정지' })).not.toBeInTheDocument();
  });

  it('지우지 않은 회원에게는 안내가 없다', async () => {
    mockDetail();
    renderAt('/members/uuid-1');
    expect(await screen.findByText('175.5cm')).toBeInTheDocument();
    expect(screen.queryByText(/개인정보가 삭제된/)).not.toBeInTheDocument();
  });

  it('목록에서도 눌러서 상세로 갈 수 있다', async () => {
    server.use(mock.get(MEMBERS, () => HttpResponse.json(ok(pageOf([summary])))));
    renderAt('/members');
    expect(await screen.findByRole('link', { name: '(삭제된 회원)' })).toHaveAttribute(
      'href',
      '/members/uuid-1',
    );
  });
});

describe('회원 메모', () => {
  const memo = (memoId: number, overrides: Record<string, unknown> = {}) => ({
    memoId,
    content: `메모 ${memoId}`,
    writtenBy: 'manager01',
    writtenAt: '2026-12-25T10:00:00',
    deletable: true,
    ...overrides,
  });

  /** 메모 API. 한 페이지에 2개씩 준다 */
  function mockMemos(initial: ReturnType<typeof memo>[]) {
    let current = initial;
    const sent: unknown[] = [];
    mockDetail();
    server.use(
      mock.get(MEMOS, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        return HttpResponse.json(
          ok({
            ...pageOf(current.slice(page * 2, page * 2 + 2), page, current.length),
            totalPages: Math.ceil(current.length / 2),
          }),
        );
      }),
      mock.post(MEMOS, async ({ request }) => {
        const { body } = (await request.json()) as { body: { content: string } };
        sent.push(body);
        const saved = memo(99, body);
        current = [saved, ...current];
        return HttpResponse.json(ok(saved));
      }),
      mock.delete(`${MEMOS}/:id`, ({ params }) => {
        sent.push(['delete', params.id]);
        current = current.filter(({ memoId }) => String(memoId) !== params.id);
        return HttpResponse.json(ok(null));
      }),
    );
    return sent;
  }

  const inDialog = () => within(screen.getByRole('dialog'));

  beforeEach(() => signInAs('ROLE_MANAGER'));

  it('HTML 을 글자 그대로 보여 주고, 지울 수 있는 메모에만 삭제 버튼이 있다', async () => {
    mockMemos([
      memo(2, { content: '<b>첫 줄</b>\n둘째 줄' }),
      memo(1, { writtenBy: null, deletable: false }),
    ]);
    renderAt('/members/uuid-1');
    const items = within(await screen.findByRole('list', { name: '메모 목록' })).getAllByRole(
      'listitem',
    );
    expect(items[0]).toHaveTextContent('manager01 · 2026-12-25 10:00삭제<b>첫 줄</b> 둘째 줄');
    expect(items[1]).toHaveTextContent(/^없음 · 2026-12-25 10:00/);
    expect(within(items[0]!).getByRole('button')).toBeInTheDocument();
    expect(within(items[1]!).queryByRole('button')).not.toBeInTheDocument();
  });

  it('앞뒤 빈칸을 빼고 저장한 뒤, 첫 페이지와 빈 입력칸을 보여 준다', async () => {
    const sent = mockMemos([memo(3), memo(2), memo(1)]);
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '2 페이지' }));
    expect(await screen.findByText('메모 1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '메모 저장' }));
    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('새 메모*'), ' 사진 교체 안내함 ');
    expect(screen.getByText('11/500')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '메모 저장' }));
    expect(await screen.findByText('사진 교체 안내함')).toBeInTheDocument();
    expect(screen.getByLabelText('새 메모*')).toHaveValue('');
    expect(screen.getByText('0/500')).toBeInTheDocument();
    expect(sent).toEqual([{ content: '사진 교체 안내함' }]);
  });

  it('100개가 넘으면 서버 문구를 알리고 입력한 글을 지킨다', async () => {
    mockMemos([]);
    server.use(
      mock.post(MEMOS, () =>
        HttpResponse.json(
          fail({
            code: 'MEMBER-409-12',
            message: '서버: 메모가 가득 찼습니다.',
            displayType: 'TOAST',
          }),
          { status: 409 },
        ),
      ),
    );
    const { user } = renderAt('/members/uuid-1');
    expect(await screen.findByText('메모가 없습니다.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('새 메모*'), '새 글');
    await user.click(screen.getByRole('button', { name: '메모 저장' }));
    expect(await screen.findByText('서버: 메모가 가득 찼습니다.')).toBeInTheDocument();
    expect(screen.getByLabelText('새 메모*')).toHaveValue('새 글');
  });

  it('확인한 뒤에만 지우고, 마지막 페이지가 비면 앞 페이지로 간다', async () => {
    const sent = mockMemos([memo(3), memo(2), memo(1)]);
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '2 페이지' }));
    await screen.findByText('메모 1');
    const remove = () => user.click(screen.getByRole('button', { name: /메모 삭제$/ }));
    await remove();
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(sent).toEqual([]);
    await remove();
    await user.click(inDialog().getByRole('button', { name: '삭제' }));
    expect(await screen.findByText('메모 3')).toBeInTheDocument();
    expect(sent).toEqual([['delete', '1']]);
  });

  it('이미 지운 메모면 알리고 목록을 다시 받는다', async () => {
    mockMemos([memo(1)]);
    const { user } = renderAt('/members/uuid-1');
    const remove = await screen.findByRole('button', { name: /메모 삭제$/ });
    server.use(
      mock.get(MEMOS, () => HttpResponse.json(ok(pageOf([], 0, 0)))),
      mock.delete(`${MEMOS}/:id`, () =>
        HttpResponse.json(
          fail({ code: 'MEMBER-404-10', message: '서버: 없는 메모입니다.', displayType: 'TOAST' }),
          { status: 404 },
        ),
      ),
    );
    await user.click(remove);
    await user.click(inDialog().getByRole('button', { name: '삭제' }));
    expect(await screen.findByText('서버: 없는 메모입니다.')).toBeInTheDocument();
    expect(await screen.findByText('메모가 없습니다.')).toBeInTheDocument();
  });
});

describe('회원 상세의 활동 정보와 비밀번호 초기화', () => {
  const activities = {
    preference: { minAge: 24, maxAge: 30, cities: ['서울'] },
    preferenceRequired: true,
    signupApplications: [],
    datingApplications: [],
    counts: {
      recommendations: 3,
      friendRequestsSent: 1,
      friendRequestsReceived: 2,
      friends: 1,
      blocks: 0,
    },
    reportsMade: [],
    reportsReceived: [
      {
        reportId: 5,
        reason: 'SPAM',
        description: '<b>광고</b>',
        status: 'RECEIVED',
        reportedAt: '2026-12-01T10:00:00',
      },
    ],
    sanctions: [],
    inquiries: [],
    surveyAnswers: null,
  };
  const withProvider = (loginProvider: string) => {
    const detail = memberDetail();
    return {
      ...detail,
      info: { ...detail.info, account: { ...detail.info.account, loginProvider } },
    };
  };
  const mockActivities = () =>
    server.use(mock.get(`${MEMBERS}/uuid-1/activities`, () => HttpResponse.json(ok(activities))));

  it('승인 기록이 없으면 없다고 알리고, 맞선 승인 기록이 있으면 보여 준다', async () => {
    signInAs('ROLE_ADMIN');
    mockDetail();
    mockActivities();
    renderAt('/members/uuid-1?tab=approvals');
    expect(await screen.findByText('승인 기록이 없습니다.')).toBeInTheDocument();
  });

  it('맞선 승인 기록을 보여 준다', async () => {
    signInAs('ROLE_ADMIN');
    mockDetail();
    server.use(
      mock.get(`${MEMBERS}/uuid-1/activities`, () =>
        HttpResponse.json(
          ok({
            ...activities,
            matchApplications: [
              {
                attemptNo: 1,
                status: 'APPROVED',
                rejectType: null,
                reason: null,
                managerOpinion: null,
                decisionNote: null,
                appliedAt: '2026-12-01T10:00:00',
                decidedAt: '2026-12-02T09:00:00',
                appealContent: null,
                appealStatus: null,
              },
            ],
          }),
        ),
      ),
    );
    renderAt('/members/uuid-1?tab=approvals');
    expect(await screen.findByRole('heading', { name: '맞선 승인 기록' })).toBeInTheDocument();
    expect(screen.queryByText('승인 기록이 없습니다.')).not.toBeInTheDocument();
  });

  it('활동 정보를 보여 주고, 매니저에게는 설문과 초기화 버튼이 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockDetail(withProvider('LOCAL'));
    mockActivities();
    renderAt('/members/uuid-1');
    expect(await screen.findByRole('link', { name: '스팸·광고' })).toHaveAttribute(
      'href',
      '/reports/5',
    );
    expect(screen.getByText('<b>광고</b>')).toBeInTheDocument();
    expect(screen.getByText('24~30세')).toBeInTheDocument();
    expect(screen.queryByText('설문 답')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '비밀번호 초기화' })).not.toBeInTheDocument();
  });

  it('관리자는 이유를 적고 확인하면 비밀번호를 초기화한다', async () => {
    signInAs('ROLE_ADMIN');
    mockDetail(withProvider('LOCAL'));
    mockActivities();
    const sent: unknown[] = [];
    server.use(
      mock.post(API('/api/auth/v1/admin/users/uuid-1/password/reset'), async ({ request }) => {
        sent.push(((await request.json()) as { body: unknown }).body);
        return HttpResponse.json(ok(null));
      }),
    );
    const { user } = renderAt('/members/uuid-1');
    await user.click(await screen.findByRole('button', { name: '비밀번호 초기화' }));
    await user.type(screen.getByLabelText(/^초기화 이유/), '도용 의심');
    await user.click(
      within(screen.getByRole('dialog', { name: '비밀번호 초기화' })).getByRole('button', {
        name: '비밀번호 초기화',
      }),
    );
    expect(sent).toHaveLength(0);
    const confirm = await screen.findByRole('dialog', { name: '비밀번호를 초기화할까요?' });
    await user.click(within(confirm).getByRole('button', { name: '비밀번호 초기화' }));
    expect(await screen.findByText('비밀번호를 초기화했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([{ reason: '도용 의심' }]);
  });

  it('소셜 로그인 회원은 초기화 버튼이 없다', async () => {
    signInAs('ROLE_ADMIN');
    mockDetail(withProvider('KAKAO'));
    mockActivities();
    renderAt('/members/uuid-1');
    await screen.findByRole('link', { name: '스팸·광고' });
    expect(screen.queryByRole('button', { name: '비밀번호 초기화' })).not.toBeInTheDocument();
  });

  it('매니저가 맞선 회원을 열면 안내한다', async () => {
    signInAs('ROLE_MANAGER');
    server.use(
      mock.get(`${MEMBERS}/uuid-1`, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01' }), { status: 403 }),
      ),
    );
    renderAt('/members/uuid-1');
    expect(
      await screen.findByText('맞선 회원의 상세는 관리자 이상만 볼 수 있습니다.'),
    ).toBeInTheDocument();
  });
});

describe('회원 상세의 탭', () => {
  it('처음에는 전체를 보여 주고, 탭을 고르면 그 구역만 보여 준다', async () => {
    signInAs('ROLE_MANAGER');
    mockDetail();
    server.use(
      mock.get(`${MEMBERS}/uuid-1/status-history`, () =>
        HttpResponse.json(
          ok([
            {
              changedAt: '2026-12-02T09:00:00',
              from: 'PENDING',
              to: 'NORMAL',
              reason: null,
              actorLoginId: 'admin01',
            },
          ]),
        ),
      ),
    );
    const { user, router } = renderAt('/members/uuid-1');
    expect(await screen.findByText('가입 대기 → 정상')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '전체' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('region', { name: '계정' })).toBeInTheDocument();
    // 설문 답은 관리자 이상만 본다
    expect(screen.queryByRole('tab', { name: '설문' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: '상태 이력' }));
    expect(router.state.location.search).toBe('?tab=history');
    expect(screen.queryByRole('region', { name: '계정' })).not.toBeInTheDocument();
  });

  it('접속 기록은 날짜를 누르면 그날의 기록을 창으로 보여 준다', async () => {
    signInAs('ROLE_ADMIN');
    mockDetail();
    server.use(
      mock.get(`${MEMBERS}/uuid-1/access-days`, () =>
        HttpResponse.json(
          ok({
            content: [{ date: '2026-12-20', count: 2, lastAt: '2026-12-20T18:00:00' }],
            page: 0,
            size: 5,
            totalElements: 1,
            totalPages: 1,
          }),
        ),
      ),
      mock.get(`${MEMBERS}/uuid-1/access-days/2026-12-20`, () =>
        HttpResponse.json(
          ok([
            {
              loggedAt: '2026-12-20T18:00:00',
              deviceId: 'phone-9',
              deviceType: 'ANDROID',
              appVersion: '1.0.0',
              ipAddress: '10.0.0.1',
            },
          ]),
        ),
      ),
    );
    const { user } = renderAt('/members/uuid-1?tab=access');
    await user.click(await screen.findByRole('button', { name: /2026.*2회/ }));
    const dialog = await screen.findByRole('dialog', { name: /접속 기록$/ });
    expect(await within(dialog).findByText('IP 10.0.0.1')).toBeInTheDocument();
  });
});
