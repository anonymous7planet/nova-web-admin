import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { eventBus } from '@/shared/lib/eventBus';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { createQueryClient } from './queryClient';
import { routes } from './router';

function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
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

describe('역할별 메뉴 권한', () => {
  const LIMIT_API = API('/api/auth/v1/admin/signup-limit');

  it.each([
    ['ROLE_SYSTEM', true],
    ['ROLE_ADMIN', true],
    ['ROLE_MANAGER', true],
    ['ROLE_ANALYST', false],
  ])(
    '%s 의 회원 관리·가입 인원 제한·신고·제재·공지사항·팝업·배너·공통 코드 메뉴 표시: %s',
    async (role, visible) => {
      signedInAs(role);
      renderApp('/');
      expect(await screen.findByRole('link', { name: '설정' })).toBeInTheDocument();
      // 통계는 모든 관리자가 본다
      expect(screen.getByRole('link', { name: '매칭 통계' })).toBeInTheDocument();
      expect(screen.queryAllByRole('link', { name: '가입 인원 제한' })).toHaveLength(
        visible ? 1 : 0,
      );
      expect(screen.queryAllByRole('link', { name: '회원 관리' })).toHaveLength(visible ? 1 : 0);
      expect(screen.queryAllByRole('link', { name: '공통 코드' })).toHaveLength(visible ? 1 : 0);
      expect(screen.queryAllByRole('link', { name: '팝업·배너' })).toHaveLength(visible ? 1 : 0);
      expect(screen.queryAllByRole('link', { name: '공지사항' })).toHaveLength(visible ? 1 : 0);
      expect(screen.queryAllByRole('link', { name: '신고 관리' })).toHaveLength(visible ? 1 : 0);
      expect(screen.queryAllByRole('link', { name: '제재 관리' })).toHaveLength(visible ? 1 : 0);
    },
  );

  it.each([
    ['ROLE_SYSTEM', 1],
    ['ROLE_ADMIN', 0],
    ['ROLE_MANAGER', 0],
  ])('%s 의 관리자 계정·인원 제한·활동 기록 메뉴 개수: %s', async (role, count) => {
    signedInAs(role);
    renderApp('/');
    await screen.findByRole('link', { name: '설정' });
    expect(screen.queryAllByRole('link', { name: '관리자 계정' })).toHaveLength(count);
    expect(screen.queryAllByRole('link', { name: '활동 기록' })).toHaveLength(count);
    expect(screen.queryAllByRole('link', { name: '관리자 인원 제한' })).toHaveLength(count);
  });

  it('매니저는 공지사항·팝업·배너 등록·수정 화면을 주소로도 열 수 없다', async () => {
    signedInAs('ROLE_MANAGER');
    const { router } = renderApp('/displays/new');
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    for (const path of ['/displays/7/edit', '/notices/new', '/notices/7/edit']) {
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
    signedInAs('ROLE_MANAGER');
    renderApp('/');
    expect(await screen.findByRole('link', { name: '가입 인원 제한' })).toBeInTheDocument();
    act(() =>
      tokenStore.setTokens({ ...tokenInfo('new'), accessToken: accessTokenOf('ROLE_ANALYST') }),
    );
    expect(screen.queryByRole('link', { name: '가입 인원 제한' })).not.toBeInTheDocument();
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

  it('없는 주소면 안내 화면을 보여 준다', async () => {
    renderApp('/nope');
    expect(await screen.findByText('페이지를 찾을 수 없습니다.')).toBeInTheDocument();
  });
});
