import { screen, waitFor } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { tokenStore } from '@/shared/auth/tokenStore';
import { API } from '@/test/msw/handlers';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { useAuthStore } from '../model/authStore';
import { LoginForm } from './LoginForm';

const LOGIN_URL = API('/api/auth/v1/login/admin');
const loginIdInput = () => screen.getByRole('textbox', { name: /아이디/ });
const passwordInput = () => screen.getByLabelText(/비밀번호/, { selector: 'input' });
const submitButton = () => screen.getByRole('button', { name: '로그인' });

describe('LoginForm (관리자)', () => {
  beforeEach(() => useAuthStore.setState({ user: null, status: 'unauthenticated' }));

  it('입력하지 않고 제출하면 필수 입력 오류를 보여 준다', async () => {
    const { user } = renderWithProviders(<LoginForm />);
    await user.click(submitButton());
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(2);
  });

  it.each(['abc', '1admin', 'admin@nova.com', 'a'.repeat(21)])(
    '아이디 형식이 틀리면(%s) 요청하지 않고 오류를 보여 준다',
    async (loginId) => {
      const requested = vi.fn();
      server.use(
        mock.post(LOGIN_URL, () => {
          requested();
          return HttpResponse.json(ok(null));
        }),
      );
      const { user } = renderWithProviders(<LoginForm />);
      await user.type(loginIdInput(), loginId);
      await user.type(passwordInput(), 'password1!');
      await user.click(submitButton());
      expect(await screen.findByText(/영문으로 시작하는/)).toBeInTheDocument();
      expect(requested).not.toHaveBeenCalled();
    },
  );

  it.each(['adm1', 'a'.repeat(20)])('경계 길이 아이디(%s)는 로그인된다', async (loginId) => {
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<LoginForm onSuccess={onSuccess} />);
    await user.type(loginIdInput(), loginId);
    await user.type(passwordInput(), 'password1!');
    await user.click(submitButton());
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  });

  it('로그인 성공: 관리자 API 로 요청하고 토큰과 관리자 정보를 저장한다', async () => {
    let sent: unknown;
    let deviceId: string | null = null;
    server.use(
      mock.post(LOGIN_URL, async ({ request }) => {
        sent = await request.json();
        deviceId = request.headers.get('X-Device-Id');
        return HttpResponse.json(
          ok({ loginId: 'planet01', name: '홍길동', tokenInfo: tokenInfo() }),
        );
      }),
    );
    const onSuccess = vi.fn();
    const { user } = renderWithProviders(<LoginForm onSuccess={onSuccess} />);
    await user.type(loginIdInput(), 'planet01');
    await user.type(passwordInput(), 'password1!');
    await user.click(submitButton());

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(sent).toEqual({ body: { loginId: 'planet01', password: 'password1!' } });
    expect(deviceId).toBeTruthy();
    expect(tokenStore.getAccessToken()).toBe('access-1');
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      user: { loginId: 'planet01', name: '홍길동' },
    });
  });

  it('비밀번호가 틀리면 폼 안에 서버 문구를 보여 준다', async () => {
    const { user } = renderWithProviders(<LoginForm />);
    await user.type(loginIdInput(), 'planet01');
    await user.type(passwordInput(), 'wrong');
    await user.click(submitButton());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '아이디 또는 비밀번호가 올바르지 않습니다.',
    );
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('계정이 잠기면(AUTH-423-01) 잠시 후 다시 시도하라고 안내한다', async () => {
    server.use(
      mock.post(LOGIN_URL, () =>
        HttpResponse.json(fail({ code: 'AUTH-423-01', message: '계정이 잠겼습니다.' }), {
          status: 423,
        }),
      ),
    );
    const { user } = renderWithProviders(<LoginForm />);
    await user.type(loginIdInput(), 'planet01');
    await user.type(passwordInput(), 'password1!');
    await user.click(submitButton());
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('계정이 잠겼습니다.');
    expect(alert).toHaveTextContent('잠시 후 다시 시도해 주세요.');
  });

  it('서버 입력 오류(violations)를 입력칸 아래에 보여 준다', async () => {
    server.use(
      mock.post(LOGIN_URL, () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            violations: [{ field: 'body.loginId', message: '아이디를 확인하세요.' }],
          }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<LoginForm />);
    await user.type(loginIdInput(), 'planet01');
    await user.type(passwordInput(), 'password1!');
    await user.click(submitButton());
    expect(await screen.findByText('아이디를 확인하세요.')).toBeInTheDocument();
  });
});
