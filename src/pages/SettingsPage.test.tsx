import { screen } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import SettingsPage from './SettingsPage';

const PASSWORD = API('/api/auth/v1/members/me/password');

describe('내 비밀번호 변경', () => {
  beforeEach(() => tokenStore.setTokens(tokenInfo('old')));

  /** 요청 본문과 기기 ID 가 쌓인다 */
  function mockApi(
    respond = () => HttpResponse.json(ok({ email: null, tokenInfo: tokenInfo('new') })),
  ) {
    const sent: { body: unknown; deviceId: string | null }[] = [];
    server.use(
      mock.put(PASSWORD, async ({ request }) => {
        const { body } = (await request.json()) as { body: unknown };
        sent.push({ body, deviceId: request.headers.get('X-Device-Id') });
        return respond();
      }),
    );
    return sent;
  }

  async function submit(current: string, next: string, confirm = next) {
    const { user } = renderWithProviders(
      <>
        <SettingsPage />
        <Toaster />
      </>,
    );
    const input = { selector: 'input' };
    await user.type(screen.getByLabelText(/^지금 비밀번호/, input), current);
    await user.type(screen.getByLabelText(/^새 비밀번호(?! 확인)/, input), next);
    await user.type(screen.getByLabelText(/^새 비밀번호 확인/, input), confirm);
    await user.click(screen.getByRole('button', { name: '비밀번호 변경' }));
  }

  it('바꾸면 새 토큰을 저장해 새로고침해도 로그인이 이어진다', async () => {
    const sent = mockApi();
    await submit('Password1!', 'NewPassword1!');
    expect(await screen.findByText('비밀번호를 변경했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([
      {
        body: {
          currentPassword: 'Password1!',
          newPassword: 'NewPassword1!',
          newPasswordConfirm: 'NewPassword1!',
        },
        deviceId: expect.stringMatching(/.+/),
      },
    ]);
    expect(tokenStore.getAccessToken()).toBe('access-new');
    expect(tokenStore.getRefreshToken()).toBe('refresh-new');
    expect(screen.getByLabelText(/^지금 비밀번호/, { selector: 'input' })).toHaveValue('');
  });

  it('지금과 같거나 확인이 다르면 보내지 않는다', async () => {
    const sent = mockApi();
    await submit('Password1!', 'Password1!', 'Password2!');
    expect(await screen.findByText('지금 비밀번호와 다르게 정해 주세요.')).toBeInTheDocument();
    expect(screen.getByText('새 비밀번호가 서로 다릅니다.')).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it.each([
    ['AUTH-400-06', '지금 비밀번호가 올바르지 않습니다.', /^지금 비밀번호/],
    ['AUTH-400-07', '이전과 다른 비밀번호를 정해 주세요.', /^새 비밀번호(?! 확인)/],
  ])('서버 오류 %s 를 알맞은 입력칸에 보여 준다', async (code, message, label) => {
    mockApi(() => HttpResponse.json(fail({ code, message }) as never, { status: 400 }));
    await submit('Password1!', 'NewPassword1!');
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText(label, { selector: 'input' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(tokenStore.getAccessToken()).toBe('access-old');
  });

  it('여러 번 틀려 잠기면 서버 문구를 보여 준다', async () => {
    const message = '10분 동안 잠겼습니다.';
    mockApi(() =>
      HttpResponse.json(fail({ code: 'AUTH-423-01', message }) as never, { status: 423 }),
    );
    await submit('Password1!', 'NewPassword1!');
    expect(await screen.findByText(message)).toBeInTheDocument();
  });
});
