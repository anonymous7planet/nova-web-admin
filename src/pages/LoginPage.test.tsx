/** 초기 비밀번호로 로그인한 관리자가 새 비밀번호를 정하는 흐름 테스트 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createQueryClient } from '@/app/queryClient';
import { useAuthStore } from '@/features/auth';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import LoginPage from './LoginPage';

const LOGIN_API = API('/api/auth/v1/login/admin');
const CHANGE_API = API('/api/auth/v1/login/admin/password');

/** 초기 비밀번호로 로그인해 새 비밀번호 화면까지 간다. 바꾸기 요청은 sent 에 쌓인다 */
async function openNewPassword(changeResponse?: () => Response) {
  const sent: unknown[] = [];
  server.use(
    mock.post(LOGIN_API, () =>
      HttpResponse.json(fail({ code: 'AUTH-403-05', displayType: 'ALERT' }), { status: 403 }),
    ),
    mock.post(CHANGE_API, async ({ request }) => {
      sent.push(await request.json());
      return (
        changeResponse?.() ??
        HttpResponse.json(ok({ loginId: 'planet02', name: '김매니저', tokenInfo: tokenInfo() }))
      );
    }),
  );
  const router = createMemoryRouter(
    [
      { path: '/login', element: <LoginPage /> },
      { path: '/settings', element: <p>설정 화면</p> },
    ],
    { initialEntries: ['/login?redirect=/settings'] },
  );
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: /아이디/ }), 'planet02');
  await user.type(screen.getByLabelText(/^비밀번호/, { selector: 'input' }), 'Initial1!');
  await user.click(screen.getByRole('button', { name: '로그인' }));
  await screen.findByRole('heading', { name: '새 비밀번호 설정' });

  const submit = async (password: string, confirm = password) => {
    const inputs = [
      screen.getByLabelText(/^새 비밀번호\*?$/, { selector: 'input' }),
      screen.getByLabelText(/^새 비밀번호 확인/, { selector: 'input' }),
    ];
    for (const [index, value] of [password, confirm].entries()) {
      await user.clear(inputs[index]!);
      if (value) await user.type(inputs[index]!, value);
    }
    await user.click(screen.getByRole('button', { name: '변경하고 로그인' }));
  };
  return { sent, user, submit };
}

describe('초기 비밀번호로 로그인', () => {
  beforeEach(() => useAuthStore.setState({ user: null, status: 'unauthenticated' }));

  it('새 비밀번호를 정하면 로그인되어 원래 가려던 화면으로 간다', async () => {
    const { sent, submit } = await openNewPassword();
    await submit('NewPass1!');
    expect(await screen.findByText('설정 화면')).toBeInTheDocument();
    expect(sent).toEqual([
      {
        body: {
          loginId: 'planet02',
          currentPassword: 'Initial1!',
          newPassword: 'NewPass1!',
          newPasswordConfirm: 'NewPass1!',
        },
      },
    ]);
    expect(useAuthStore.getState().user).toEqual({ loginId: 'planet02', name: '김매니저' });
  });

  it.each([
    ['', '', '필수 입력 항목입니다.'],
    ['short1!', 'short1!', /비밀번호는 8~25자이며/],
    ['Initial1!', 'Initial1!', '초기 비밀번호와 다르게 정해 주세요.'],
    ['NewPass1!', 'NewPass2!', '새 비밀번호가 서로 다릅니다.'],
  ])('잘못 입력하면(%s / %s) 보내지 않고 알린다', async (password, confirm, message) => {
    const { sent, submit } = await openNewPassword();
    await submit(password, confirm);
    expect((await screen.findAllByText(message)).length).toBeGreaterThan(0);
    expect(sent).toHaveLength(0);
  });

  it('초기 비밀번호가 그 사이 바뀌었으면 서버 문구를 보여 주고, 로그인으로 돌아갈 수 있다', async () => {
    const { user, submit } = await openNewPassword(() =>
      HttpResponse.json(
        fail({ code: 'AUTH-400-03', message: '아이디 또는 비밀번호가 올바르지 않습니다.' }),
        { status: 400 },
      ),
    );
    await submit('NewPass1!');
    expect(await screen.findByRole('alert')).toHaveTextContent('올바르지 않습니다.');
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    await user.click(screen.getByRole('button', { name: '로그인으로 돌아가기' }));
    expect(screen.getByRole('heading', { name: '관리자 로그인' })).toBeInTheDocument();
  });
});
