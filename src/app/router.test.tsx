import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { eventBus } from '@/shared/lib/eventBus';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { localStore } from '@/shared/utils/storage';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { pageOf } from '@/test/msw/members';
import { server } from '@/test/msw/server';
import { createQueryClient } from './queryClient';
import { routes } from './router';

function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
      <DialogHost />
    </QueryClientProvider>,
  );
  return { router, user: userEvent.setup() };
}

/** 이미 로그인한 브라우저 상태 (refresh token 과 이름이 남아 있음) */
function signedIn() {
  tokenStore.setTokens(tokenInfo('saved'));
  useAuthStore.setState({ user: { loginId: 'planet01', name: '홍길동' }, status: 'checking' });
}

/** 역할을 정해 로그인한 상태. 앱을 열 때 재발급받는 토큰에 역할이 들어 있다 */
function signedInAs(role: string) {
  signedIn();
  server.use(
    mock.post(API('/api/auth/v1/token/refresh'), () =>
      HttpResponse.json(
        ok({ tokenInfo: { ...tokenInfo('refreshed'), accessToken: accessTokenOf(role) } }),
      ),
    ),
  );
}

describe('화면 오류', () => {
  it('화면을 그리다 예외가 나면 우리 오류 화면을 보여 준다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    signedIn();
    server.use(
      mock.get(API('/api/member/v1/admin/statistics/signups'), () => HttpResponse.json(ok({}))),
    );
    renderApp('/');
    expect(
      await screen.findByRole('heading', { name: '앗, 별 사이에서 길을 잃었어요' }),
    ).toBeInTheDocument();
  });
});

/** 접힌 묶음의 메뉴까지 찾으려면 `hidden: true` 를 준다 */
describe('역할별 메뉴 권한', () => {
  const LIMIT_API = API('/api/auth/v1/admin/signup-limit');

  it.each([
    ['ROLE_SYSTEM', true],
    ['ROLE_ADMIN', true],
    ['ROLE_MANAGER', true],
    ['ROLE_ANALYST', false],
  ])(
    '%s 의 전체 회원·일반회원·소개팅 회원·신고·제재·문의·비회원 문의·FAQ·공지사항·팝업·배너·맞선 설문·소개 점수 비율 메뉴 표시: %s',
    async (role, visible) => {
      signedInAs(role);
      renderApp('/');
      expect(await screen.findByRole('link', { name: '설정' })).toBeInTheDocument();
      // 통계는 모든 관리자가 본다
      expect(screen.getByRole('link', { name: '매칭 통계', hidden: true })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: '설문 통계', hidden: true })).toBeInTheDocument();
      expect(screen.queryAllByRole('link', { name: '소개 점수 비율', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      for (const name of ['전체 회원', '일반회원', '소개팅 회원']) {
        expect(screen.queryAllByRole('link', { name, hidden: true })).toHaveLength(visible ? 1 : 0);
      }
      expect(screen.queryAllByRole('link', { name: '팝업·배너', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: '공지사항', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: '신고 관리', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: '제재 관리', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: '문의 관리', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: '비회원 문의', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: 'FAQ', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: '맞선 설문', hidden: true })).toHaveLength(
        visible ? 1 : 0,
      );
    },
  );

  it.each([
    ['ROLE_SYSTEM', 1],
    ['ROLE_ADMIN', 1],
    ['ROLE_MANAGER', 0],
  ])('%s 의 수동 매칭·맞선 회원 메뉴 개수: %s', async (role, count) => {
    signedInAs(role);
    renderApp('/');
    await screen.findByRole('link', { name: '설정' });
    expect(screen.queryAllByRole('link', { name: '수동 매칭', hidden: true })).toHaveLength(count);
    expect(screen.queryAllByRole('link', { name: '맞선 회원', hidden: true })).toHaveLength(count);
  });

  it.each([
    '/manual-matchings',
    '/members/uuid-1/matching-candidates',
    '/members/match',
    '/approvals/match',
  ])('매니저가 관리자 이상 주소(%s)로 바로 들어오면 권한 안내를 보여 준다', async (path) => {
    signedInAs('ROLE_MANAGER');
    renderApp(path);
    expect(await screen.findByText(/권한이 없/)).toBeInTheDocument();
  });

  it.each([
    ['ROLE_SYSTEM', 1],
    ['ROLE_ADMIN', 0],
    ['ROLE_MANAGER', 0],
  ])(
    '%s 의 시스템 메뉴(가입 인원 제한·공통 코드·관리자 계정·인원 제한·활동 기록) 개수: %s',
    async (role, count) => {
      signedInAs(role);
      renderApp('/');
      await screen.findByRole('link', { name: '설정' });
      expect(screen.queryAllByRole('link', { name: '관리자 계정', hidden: true })).toHaveLength(
        count,
      );
      expect(screen.queryAllByRole('link', { name: '활동 기록', hidden: true })).toHaveLength(
        count,
      );
      for (const name of ['가입 인원 제한', '공통 코드']) {
        expect(screen.queryAllByRole('link', { name, hidden: true })).toHaveLength(count);
      }
      expect(
        screen.queryAllByRole('link', { name: '관리자 인원 제한', hidden: true }),
      ).toHaveLength(count);
    },
  );

  it('매니저는 공지사항·FAQ·팝업·배너·맞선 설문 등록·수정 화면을 주소로도 열 수 없다', async () => {
    signedInAs('ROLE_MANAGER');
    const { router } = renderApp('/displays/new');
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    for (const path of [
      '/displays/7/edit',
      '/notices/new',
      '/notices/7/edit',
      '/faqs/new',
      '/faqs/7/edit',
      '/survey-questions/new',
      '/survey-questions/7/edit',
    ]) {
      await act(() => router.navigate('/settings'));
      expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument();
      await act(() => router.navigate(path));
      expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    }
  });

  it('관리자 계정 화면은 최고관리자가 아니면 주소로도 열 수 없다', async () => {
    signedInAs('ROLE_ADMIN');
    renderApp('/admin-accounts');
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
  });

  it.each(['/signup-limit', '/codes'])(
    '관리자가 시스템 메뉴 주소(%s)로 바로 들어오면 권한 안내를 보여 준다',
    async (path) => {
      signedInAs('ROLE_ADMIN');
      renderApp(path);
      expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    },
  );

  it('권한이 없으면 주소를 직접 입력해도 막고, 서버에 요청하지 않는다', async () => {
    const called = vi.fn();
    server.use(
      mock.get(LIMIT_API, () => {
        called();
        return HttpResponse.json(ok(null));
      }),
    );
    signedInAs('ROLE_ANALYST');
    renderApp('/signup-limit');
    expect(await screen.findByRole('heading', { name: '접근 권한이 없습니다.' })).toBeVisible();
    expect(called).not.toHaveBeenCalled();
  });

  it('토큰이 재발급되어 역할이 바뀌면 메뉴도 바로 바뀐다', async () => {
    signedInAs('ROLE_SYSTEM');
    renderApp('/');
    expect(
      await screen.findByRole('link', { name: '가입 인원 제한', hidden: true }),
    ).toBeInTheDocument();
    act(() =>
      tokenStore.setTokens({ ...tokenInfo('new'), accessToken: accessTokenOf('ROLE_ANALYST') }),
    );
    expect(
      screen.queryByRole('link', { name: '가입 인원 제한', hidden: true }),
    ).not.toBeInTheDocument();
  });
});

describe('관리자 화면 흐름', () => {
  beforeEach(() => useAuthStore.setState({ user: null, status: 'checking' }));

  it('로그인하지 않으면 로그인 화면으로 보내고, 로그인하면 원래 화면으로 돌아온다', async () => {
    const { router, user } = renderApp('/settings');
    expect(await screen.findByRole('heading', { name: '관리자 로그인' })).toBeInTheDocument();
    expect(screen.getByText('Nova Admin')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: /아이디/ }), 'planet01');
    await user.type(screen.getByLabelText(/비밀번호/, { selector: 'input' }), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/settings');
  });

  it('외부 주소로는 이동시키지 않는다', async () => {
    signedIn();
    const { router } = renderApp('/login?redirect=//evil.example');
    expect(await screen.findByText('홍길동님, 환영합니다')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('메뉴 버튼으로 펼치고, 메뉴를 고르면 이동한 뒤 닫힌다', async () => {
    signedIn();
    const { router, user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: '메뉴 열기' }));
    expect(screen.getByRole('button', { name: '메뉴 닫기' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await user.click(screen.getByRole('link', { name: '설정' }));
    expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/settings');
    expect(screen.getByRole('button', { name: '메뉴 열기' })).toBeInTheDocument();
  });

  it('로그아웃하면 토큰을 지우고 로그인 화면으로 간다 (서버 요청이 실패해도)', async () => {
    server.use(
      mock.post(API('/api/auth/v1/logout'), () =>
        HttpResponse.json(fail({ code: 'COMMON-500-00' }), { status: 500 }),
      ),
    );
    signedIn();
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: '로그아웃' }));
    expect(await screen.findByRole('heading', { name: '관리자 로그인' })).toBeInTheDocument();
    expect(tokenStore.getRefreshToken()).toBeNull();
  });

  it('세션이 만료되면 로그인 화면으로 간다', async () => {
    signedIn();
    const { router } = renderApp('/');
    await screen.findByText('홍길동님, 환영합니다');
    act(() => eventBus.emit('auth:sessionExpired', undefined as never));
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
  });

  it('없는 주소와 /error 는 같은 화면이고, 로그인했으면 메뉴가 보인다', async () => {
    signedIn();
    const { router } = renderApp('/nope');
    const title = { name: '앗, 별 사이에서 길을 잃었어요' };
    expect(await screen.findByRole('heading', title)).toBeInTheDocument();
    expect(await screen.findByRole('navigation', { name: '메뉴' })).toBeInTheDocument();
    expect(screen.queryByText('404')).not.toBeInTheDocument();

    await act(() =>
      router.navigate('/error', { state: { message: '서버 문구', traceId: 'abc-123' } }),
    );
    expect(await screen.findByRole('heading', title)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /문의 번호: abc-123/ })).toBeInTheDocument();
    expect(screen.queryByText('서버 문구')).not.toBeInTheDocument();
  });

  it('로그인하지 않았으면 오류 화면에 메뉴가 없다', async () => {
    renderApp('/nope');
    expect(
      await screen.findByRole('heading', { name: '앗, 별 사이에서 길을 잃었어요' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: '메뉴' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /문의 번호/ })).not.toBeInTheDocument();
  });
});

describe('메뉴 묶음', () => {
  const TODOS = API('/api/member/v1/admin/todos');
  const group = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}`) });
  const linksOf = (name: string) =>
    within(screen.getByRole('list', { name: new RegExp(`^${name}`) }))
      .getAllByRole('link')
      .map((link) => link.textContent);

  /** 할 일 API. 부를 때마다 calls 가 늘고, 신고는 부를 때마다 하나씩 준다 */
  function mockTodos() {
    const calls = vi.fn();
    server.use(
      mock.get(TODOS, () => {
        calls();
        return HttpResponse.json(
          ok({
            receivedReports: 121 - calls.mock.calls.length,
            reviewedReports: 3,
            waitingApprovals: 5,
            permanentReviews: 2,
            unansweredInquiries: 1,
            unansweredGuestInquiries: 0,
          }),
        );
      }),
    );
    return calls;
  }

  it('홈에서는 모두 접혀 있고, 누른 묶음만 펼친다', async () => {
    signedInAs('ROLE_SYSTEM');
    const { user } = renderApp('/');
    const members = await group('회원');
    for (const name of ['통계', '회원', '매칭 운영', '신고·제재', '고객센터', '콘텐츠', '시스템']) {
      expect(await group(name)).toHaveAttribute('aria-expanded', 'false');
    }
    expect(screen.getByRole('link', { name: '홈' })).toBeInTheDocument();
    await user.click(members);
    expect(members).toHaveAttribute('aria-expanded', 'true');
    expect(linksOf('회원')).toEqual(['전체 회원', '일반회원', '소개팅 회원', '맞선 회원']);
    await user.click(await group('통계'));
    expect(linksOf('통계')).toEqual(['매칭 통계', '설문 통계', '심사 통계']);
    expect(members).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: '전체 회원' })).not.toBeInTheDocument();
    await user.click(await group('통계'));
    expect(await group('통계')).toHaveAttribute('aria-expanded', 'false');
  });

  it('소개에 영향을 주는 메뉴는 매칭 운영에, 신고와 제재는 신고·제재에, 가입 인원 제한은 시스템에 있다', async () => {
    signedInAs('ROLE_SYSTEM');
    const { user } = renderApp('/');
    await user.click(await group('매칭 운영'));
    expect(linksOf('매칭 운영')).toEqual(['수동 매칭', '소개 점수 비율', '맞선 설문']);
    await user.click(await group('신고·제재'));
    expect(linksOf('신고·제재')).toEqual(['신고 관리', '제재 관리']);
    await user.click(await group('콘텐츠'));
    expect(linksOf('콘텐츠')).toEqual(['공지사항', 'FAQ', '팝업·배너']);
    await user.click(await group('시스템'));
    expect(linksOf('시스템')[0]).toBe('가입 인원 제한');
  });

  it('키보드로 열고 닫는다', async () => {
    signedInAs('ROLE_SYSTEM');
    const { user } = renderApp('/');
    const members = await group('회원');
    act(() => members.focus());
    await user.keyboard('{Enter}');
    expect(members).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    expect(screen.getByRole('link', { name: '전체 회원' })).toHaveFocus();
    act(() => members.focus());
    await user.keyboard(' ');
    expect(members).toHaveAttribute('aria-expanded', 'false');
  });

  it('지금 화면이 든 묶음을 펼치고, 상세 화면이나 다른 묶음으로 옮기면 따라간다', async () => {
    server.use(
      mock.get(API('/api/*'), () => HttpResponse.json(fail({ code: 'X' }), { status: 404 })),
    );
    signedInAs('ROLE_SYSTEM');
    const { router, user } = renderApp('/members/uuid-1');
    expect(await group('회원')).toHaveAttribute('aria-expanded', 'true');
    await user.click(await group('시스템'));
    await act(() => router.navigate('/reports/12'));
    expect(await group('신고·제재')).toHaveAttribute('aria-expanded', 'true');
    expect(await group('회원')).toHaveAttribute('aria-expanded', 'false');
    await act(() => router.navigate('/admin-account-limit'));
    expect(await group('시스템')).toHaveAttribute('aria-expanded', 'true');
    expect(await group('신고·제재')).toHaveAttribute('aria-expanded', 'false');
    await act(() => router.navigate('/'));
    expect(await group('시스템')).toHaveAttribute('aria-expanded', 'false');
  });

  it('회원 구분별 메뉴를 옮기면 그 구분만 조회하고, 메뉴도 하나만 선택된다', async () => {
    const types: (string | null)[] = [];
    server.use(
      mock.get(API('/api/member/v1/admin/members'), ({ request }) => {
        types.push(new URL(request.url).searchParams.get('memberType'));
        return HttpResponse.json(ok(pageOf([])));
      }),
    );
    signedInAs('ROLE_ADMIN');
    const { user } = renderApp('/members');
    for (const [name, type] of [
      ['전체 회원', null],
      ['일반회원', 'GENERAL'],
      ['소개팅 회원', 'DATE'],
      ['맞선 회원', 'MATCH'],
    ] as const) {
      await user.click(await screen.findByRole('link', { name }));
      expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
      await waitFor(() => expect(types.at(-1)).toBe(type));
      const current = within(screen.getByRole('list', { name: '회원' }))
        .getAllByRole('link')
        .filter((link) => link.getAttribute('aria-current') === 'page');
      expect(current.map((link) => link.textContent)).toEqual([name]);
    }
  });

  it('접힌 묶음에는 합계, 펼친 묶음에는 메뉴별 건수를 보여 준다', async () => {
    const calls = mockTodos();
    signedInAs('ROLE_SYSTEM');
    const { router, user } = renderApp('/');
    // 신고 120 + 3, 영구 정지 2
    const moderation = await screen.findByRole('button', { name: /^신고·제재.*처리할 일 125건$/ });
    expect(moderation).toHaveTextContent('99+');
    const members = screen.getByRole('button', { name: /^승인 관리.*처리할 일 5건$/ });
    expect(screen.getByRole('button', { name: /^고객센터.*처리할 일 1건$/ })).toBeInTheDocument();
    expect(await group('콘텐츠')).toHaveAccessibleName('콘텐츠');
    await user.click(moderation);
    expect(moderation).toHaveAccessibleName('신고·제재');
    expect(screen.getByRole('link', { name: /^신고 관리.*처리할 일 123건$/ })).toBeInTheDocument();
    await user.click(members);
    expect(members).toHaveAccessibleName('승인 관리');
    expect(
      screen.getByRole('link', { name: /^회원가입 승인.*처리할 일 5건$/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '반려 승인 요청' })).toBeInTheDocument();
    // 홈의 할 일과 한 번만 조회하고, 화면을 옮겨도 다시 부르지 않는다
    await act(() => router.navigate('/settings'));
    await act(() => router.navigate('/survey-statistics'));
    expect(calls).toHaveBeenCalledTimes(1);
  });

  it('홈이 아닌 화면을 바로 열어도 한 번 조회하고, 처리할 수 없는 일은 세지 않는다', async () => {
    const calls = mockTodos();
    signedInAs('ROLE_MANAGER');
    renderApp('/settings');
    // 2차 확인 3건과 영구 정지 2건은 매니저가 처리할 수 없다
    expect(
      await screen.findByRole('button', { name: /^신고·제재.*처리할 일 120건$/ }),
    ).toBeInTheDocument();
    expect(calls).toHaveBeenCalledTimes(1);
  });

  it('건수를 받지 못해도 메뉴는 그대로 쓴다', async () => {
    const calls = vi.fn();
    server.use(
      mock.get(TODOS, () => {
        calls();
        return HttpResponse.json(fail({ code: 'X', message: '오류' }), { status: 403 });
      }),
    );
    signedInAs('ROLE_MANAGER');
    renderApp('/settings');
    await waitFor(() => expect(calls).toHaveBeenCalledTimes(1));
    expect(await group('회원')).toHaveAccessibleName('회원');
    expect(screen.queryByText('오류')).not.toBeInTheDocument();
  });

  it('볼 메뉴가 없는 묶음은 제목도 숨기고, 분석가는 건수를 조회하지 않는다', async () => {
    const calls = mockTodos();
    signedInAs('ROLE_ANALYST');
    renderApp('/settings');
    expect(await group('통계')).toBeInTheDocument();
    for (const name of ['회원', '매칭 운영', '신고·제재', '고객센터', '콘텐츠', '시스템']) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    }
    expect(calls).not.toHaveBeenCalled();
  });
});

describe('브라우저 탭 제목', () => {
  it('화면을 옮기면 바로 바뀌고, 회원 상세에는 uuid 를 넣지 않는다', async () => {
    server.use(
      mock.get(API('/api/*'), () => HttpResponse.json(fail({ code: 'X' }), { status: 404 })),
    );
    signedInAs('ROLE_SYSTEM');
    const { router } = renderApp('/');
    await waitFor(() => expect(document.title).toBe('홈 - Nova Admin'));
    for (const [path, title] of [
      ['/members', '전체 회원'],
      ['/members/general', '일반회원'],
      ['/members/date', '소개팅 회원'],
      ['/members/match', '맞선 회원'],
      ['/members/uuid-1', '회원 상세'],
      ['/reports/12', '신고 12번'],
      ['/notices/7/edit', '공지사항 7번 수정'],
      ['/faqs/7/edit', 'FAQ 7번 수정'],
      ['/survey-questions/7/edit', '설문 문항 7번 수정'],
      ['/nope', '오류'],
    ] as const) {
      await act(() => router.navigate(path));
      await waitFor(() => expect(document.title).toBe(`${title} - Nova Admin`));
    }
  });
});

describe('저장하지 않은 입력', () => {
  const QUESTION = '저장하지 않은 내용이 사라집니다.';
  const titleInput = () => screen.findByLabelText(/^한국어 제목/);
  const reload = () => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };

  it('바꾼 내용이 없으면 묻지 않고, 있으면 확인을 받아야 나간다', async () => {
    signedInAs('ROLE_ADMIN');
    const { router, user } = renderApp('/notices/new');
    await titleInput();
    expect(reload()).toBe(false);
    await user.click(screen.getByRole('link', { name: '설정' }));
    expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument();

    await act(() => router.navigate('/notices/new'));
    await user.type(await titleInput(), '새 소식');
    expect(reload()).toBe(true);
    await user.click(screen.getByRole('link', { name: '설정' }));
    expect(await screen.findByText(QUESTION)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '계속 작성' }));
    expect(await titleInput()).toHaveValue('새 소식');
    expect(router.state.location.pathname).toBe('/notices/new');

    await user.click(screen.getByRole('link', { name: '설정' }));
    await user.click(await screen.findByRole('button', { name: '나가기' }));
    expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument();
    expect(reload()).toBe(false);
  });

  it('저장에 성공해 상세로 갈 때는 묻지 않는다', async () => {
    const NOTICE = {
      noticeId: 7,
      site: 'NOVA_APP',
      siteName: 'Nova앱',
      status: 'HIDDEN',
      visible: false,
      title: '새 소식',
      content: '내용',
      pinned: false,
      publishAt: '2026-12-24 10:00:00',
    };
    const NOTICES = API('/api/system/v1/admin/notices');
    server.use(
      mock.get(`${NOTICES}/7`, () => HttpResponse.json(ok(NOTICE))),
      mock.put(`${NOTICES}/7`, () => HttpResponse.json(ok(NOTICE))),
    );
    signedInAs('ROLE_ADMIN');
    const { router, user } = renderApp('/notices/7/edit');
    await user.type(await titleInput(), '!');
    // 영어 등 다른 필수 칸
    for (const field of screen.queryAllByRole('textbox')) {
      if (!(field as HTMLInputElement).value) fireEvent.change(field, { target: { value: 'a' } });
    }
    await user.click(screen.getByRole('button', { name: '저장' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/notices/7'));
    expect(screen.queryByText(QUESTION)).not.toBeInTheDocument();
  });

  it('로그아웃 버튼도 확인을 받고, 세션 만료는 막지 않는다', async () => {
    signedInAs('ROLE_ADMIN');
    const { router, user } = renderApp('/notices/new');
    await user.type(await titleInput(), '새 소식');
    await user.click(screen.getByRole('button', { name: '로그아웃' }));
    await user.click(await screen.findByRole('button', { name: '계속 작성' }));
    expect(router.state.location.pathname).toBe('/notices/new');

    act(() => eventBus.emit('auth:sessionExpired', {}));
    expect(await screen.findByRole('heading', { name: '관리자 로그인' })).toBeInTheDocument();
    expect(screen.queryByText(QUESTION)).not.toBeInTheDocument();
  });
});

describe('자동 로그아웃', () => {
  const KEY = 'auth.lastActiveAt';
  /** 마지막으로 쓴 시각을 min 분 전으로 바꾼다. 다른 탭에서 바꾼 것과 같다 */
  const usedBefore = (min: number) => localStore.set(KEY, Date.now() - min * 60_000);
  const WARNING = '곧 로그아웃됩니다';
  const NOTICE = '오래 쓰지 않아 로그아웃되었습니다.';
  const findWarning = () => screen.findByText(WARNING, undefined, { timeout: 2500 });

  beforeEach(() => {
    useAuthStore.setState({ signOutReason: null });
    signedInAs('ROLE_ADMIN');
  });

  it('1분 전에 알리고, 마우스 움직임이 아니라 "계속 사용" 을 눌러야 이어 쓴다', async () => {
    const { user } = renderApp('/settings');
    await screen.findByRole('heading', { name: '설정' });
    usedBefore(29.5);
    expect(await findWarning()).toBeInTheDocument();
    expect(screen.getByText(/(29|30)초 뒤에 로그아웃됩니다/)).toBeInTheDocument();
    fireEvent.pointerMove(document.body);
    expect(screen.getByText(WARNING)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '계속 사용' }));
    expect(screen.queryByText(WARNING)).not.toBeInTheDocument();
    expect(Date.now() - localStore.get<number>(KEY)!).toBeLessThan(5000);
  });

  it('다른 탭에서 쓰기 시작하면 알림을 닫는다', async () => {
    renderApp('/settings');
    await screen.findByRole('heading', { name: '설정' });
    usedBefore(29.5);
    await findWarning();
    usedBefore(0);
    await waitFor(() => expect(screen.queryByText(WARNING)).not.toBeInTheDocument(), {
      timeout: 2500,
    });
  });

  it('글을 쓰면 사용으로 센다', async () => {
    renderApp('/settings');
    await screen.findByRole('heading', { name: '설정' });
    usedBefore(20);
    fireEvent.keyDown(screen.getByLabelText(/지금 비밀번호/), { key: 'a' });
    expect(Date.now() - localStore.get<number>(KEY)!).toBeLessThan(5000);
  });

  it('30분이 지났으면 절전에서 깨우는 움직임으로 이어지지 않고, 안내와 함께 로그아웃한다', async () => {
    const loggedOut = vi.fn();
    server.use(
      mock.post(API('/api/auth/v1/logout'), () => {
        loggedOut();
        return HttpResponse.json(ok(null));
      }),
    );
    const { user, router } = renderApp('/settings');
    await screen.findByRole('heading', { name: '설정' });
    usedBefore(31);
    fireEvent.pointerMove(document.body);
    expect(await screen.findByText(NOTICE)).toBeInTheDocument();
    expect(tokenStore.getRefreshToken()).toBeNull();
    await waitFor(() => expect(loggedOut).toHaveBeenCalledTimes(1));

    // 다시 로그인하면 바로 로그아웃되지 않고, 보던 화면으로 돌아온다
    await user.type(screen.getByRole('textbox', { name: /아이디/ }), 'planet01');
    await user.type(screen.getByLabelText(/비밀번호/, { selector: 'input' }), 'password1!');
    await user.click(screen.getByRole('button', { name: '로그인' }));
    expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/settings');
    expect(useAuthStore.getState().signOutReason).toBeNull();
  });

  it('30분이 지난 뒤 브라우저를 다시 열면 화면을 보여 주지 않고 로그아웃한다', async () => {
    const called = vi.fn();
    server.use(
      mock.get(API('/api/member/v1/admin/statistics/members'), () => {
        called();
        return HttpResponse.json(ok(null));
      }),
    );
    usedBefore(31);
    renderApp('/');
    expect(await screen.findByText(NOTICE)).toBeInTheDocument();
    expect(called).not.toHaveBeenCalled();
  });

  it('쓰던 글이 있어도 로그아웃하고, 확인창을 남기지 않는다', async () => {
    const { user } = renderApp('/notices/new');
    await user.type(await screen.findByLabelText(/^한국어 제목/), '새 소식');
    await user.click(screen.getByRole('link', { name: '설정' }));
    await screen.findByText('저장하지 않은 내용이 사라집니다.');
    usedBefore(31);
    expect(await screen.findByText(NOTICE, undefined, { timeout: 2500 })).toBeInTheDocument();
    expect(screen.queryByText('저장하지 않은 내용이 사라집니다.')).not.toBeInTheDocument();
  });
});
