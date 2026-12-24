import { screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/features/auth';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import AdminAccountPage from './AdminAccountPage';

const ACCOUNTS = API('/api/auth/v1/admin/accounts');

const account = (overrides: Record<string, unknown> = {}) => ({
  userUuid: 'uuid-2',
  loginId: 'planet02',
  name: '김매니저',
  role: 'ROLE_MANAGER',
  status: 'NORMAL',
  passwordChangeRequired: false,
  lastLoginAt: '2026-12-24T10:00:00',
  createdAt: '2026-12-24T09:00:00',
  ...overrides,
});
const me = account({
  userUuid: 'uuid-1',
  loginId: 'planet01',
  name: '홍길동',
  role: 'ROLE_SYSTEM',
});

/** 관리자 계정 API. 변경 요청은 sent 에 쌓이고, 중지·다시 사용하면 목록의 상태도 바뀐다 */
function mockAccounts(rows = [me, account()]) {
  const sent: unknown[] = [];
  let current = rows;
  const setStatus = (loginId: unknown, status: string) => {
    current = current.map((row) => (row.loginId === loginId ? { ...row, status } : row));
  };
  server.use(
    mock.get(ACCOUNTS, () => HttpResponse.json(ok(current))),
    mock.post(ACCOUNTS, async ({ request }) => {
      sent.push(((await request.json()) as { body: unknown }).body);
      return HttpResponse.json(ok({ loginId: 'planet03', initialPassword: 'Example1!pass' }));
    }),
    mock.post(`${ACCOUNTS}/:loginId/password/reset`, ({ params }) => {
      sent.push(`reset ${String(params.loginId)}`);
      return HttpResponse.json(ok({ loginId: params.loginId, initialPassword: 'Reset1!pass' }));
    }),
    mock.put(`${ACCOUNTS}/:loginId/role`, async ({ request, params }) => {
      const { body } = (await request.json()) as { body: { role: string } };
      sent.push([params.loginId, body]);
      current = current.map((row) => (row.loginId === params.loginId ? { ...row, ...body } : row));
      return HttpResponse.json(ok(null));
    }),
    mock.delete(`${ACCOUNTS}/:loginId`, ({ params }) => {
      sent.push(`delete ${String(params.loginId)}`);
      current = current.filter((row) => row.loginId !== params.loginId);
      return HttpResponse.json(ok(null));
    }),
    mock.post(`${ACCOUNTS}/:loginId/suspend`, ({ params }) => {
      sent.push(`suspend ${String(params.loginId)}`);
      setStatus(params.loginId, 'SUSPENDED');
      return HttpResponse.json(ok(null));
    }),
    mock.post(`${ACCOUNTS}/:loginId/resume`, ({ params }) => {
      sent.push(`resume ${String(params.loginId)}`);
      setStatus(params.loginId, 'NORMAL');
      return HttpResponse.json(ok(null));
    }),
  );
  return sent;
}

function renderPage() {
  return renderWithProviders(
    <>
      <AdminAccountPage />
      <DialogHost />
      <Toaster />
    </>,
  );
}

const button = (name: string) => screen.findByRole('button', { name });
const inDialog = () => within(screen.getByRole('dialog'));

beforeEach(() =>
  useAuthStore.setState({ user: { loginId: 'planet01', name: '홍길동' }, status: 'authenticated' }),
);

describe('관리자 목록', () => {
  it('권한과 상태를 보여 주고, 본인 계정에는 버튼이 없다', async () => {
    mockAccounts([me, account({ passwordChangeRequired: true, lastLoginAt: null })]);
    renderPage();
    const row = within((await screen.findByText('planet02')).closest('tr')!);
    for (const text of ['김매니저', '매니저', '사용 중', '초기 비밀번호', '없음', '2026-12-24']) {
      expect(row.getByText(text)).toBeInTheDocument();
    }
    const myRow = within(screen.getByText('planet01').closest('tr')!);
    expect(myRow.getByText('본인')).toBeInTheDocument();
    expect(myRow.queryByRole('button')).not.toBeInTheDocument();
  });

  it('아이디가 없는 예전 관리자는 버튼 없이 보여 준다', async () => {
    mockAccounts([account({ loginId: null, name: null })]);
    renderPage();
    const row = within((await screen.findByText('아이디 없음')).closest('tr')!);
    expect(row.queryByRole('button')).not.toBeInTheDocument();
  });

  it('불러오지 못하면 서버 문구와 다시 시도 버튼을 보여 준다', async () => {
    server.use(
      mock.get(ACCOUNTS, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
          status: 403,
        }),
      ),
    );
    const { user } = renderPage();
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    mockAccounts();
    await user.click(await button('다시 시도'));
    expect(await screen.findByText('planet02')).toBeInTheDocument();
  });
});

describe('계정 추가', () => {
  it('아이디를 비우면 보내지 않고, 초기 비밀번호를 한 번만 보여 준다', async () => {
    const sent = mockAccounts();
    const { user } = renderPage();
    await user.click(await button('계정 추가'));
    await user.type(inDialog().getByLabelText(/이름/), ' 새관리자 ');
    await user.click(inDialog().getByRole('radio', { name: '관리자' }));
    await user.click(inDialog().getByRole('button', { name: '추가' }));

    expect(await screen.findByText('Example1!pass')).toBeInTheDocument();
    expect(sent).toEqual([{ name: '새관리자', role: 'ROLE_ADMIN' }]);

    await user.click(inDialog().getByRole('button', { name: '비밀번호 복사' }));
    expect(await navigator.clipboard.readText()).toBe('Example1!pass');
    await user.click(inDialog().getAllByRole('button', { name: '닫기' }).at(-1)!);
    await waitFor(() => expect(screen.queryByText('Example1!pass')).not.toBeInTheDocument());
  });

  it('이름이 없거나 아이디 형식이 틀리면 보내지 않는다', async () => {
    const sent = mockAccounts();
    const { user } = renderPage();
    await user.click(await button('계정 추가'));
    await user.type(inDialog().getByLabelText('아이디'), '1ab');
    await user.click(inDialog().getByRole('button', { name: '추가' }));
    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    expect(screen.getByText('아이디는 영문으로 시작하는 영문·숫자 4~20자입니다.')).toBeVisible();
    expect(sent).toHaveLength(0);
  });

  it.each([
    ['AUTH-409-07', '이미 사용 중인 아이디입니다.'],
    ['AUTH-409-08', '이 권한의 관리자 인원이 가득 찼습니다.'],
  ])('서버가 거절하면(%s) 문구를 보여 주고 입력값을 남긴다', async (code, message) => {
    mockAccounts();
    server.use(
      mock.post(ACCOUNTS, () =>
        HttpResponse.json(fail({ code, message, displayType: 'ALERT' }), { status: 409 }),
      ),
    );
    const { user } = renderPage();
    await user.click(await button('계정 추가'));
    await user.type(inDialog().getByLabelText(/이름/), '새관리자');
    await user.type(inDialog().getByLabelText('아이디'), 'planet02');
    await user.click(inDialog().getByRole('button', { name: '추가' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByDisplayValue('새관리자')).toBeInTheDocument();
    // 인원 초과는 안내 창으로 뜬다. 다음 테스트로 넘어가지 않게 닫는다
    const confirm = screen.queryByRole('button', { name: '확인' });
    if (confirm) await user.click(confirm);
  });
});

describe('계정 관리', () => {
  it('확인한 뒤에만 비밀번호를 초기화하고 새 비밀번호를 보여 준다', async () => {
    const sent = mockAccounts();
    const { user } = renderPage();
    await user.click(await button('김매니저 비밀번호 초기화'));
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);

    await user.click(await button('김매니저 비밀번호 초기화'));
    await user.click(inDialog().getByRole('button', { name: '비밀번호 초기화' }));
    expect(await screen.findByText('Reset1!pass')).toBeInTheDocument();
    expect(sent).toEqual(['reset planet02']);
  });

  it('사용을 중지했다가 다시 사용하게 한다', async () => {
    const sent = mockAccounts();
    const { user } = renderPage();
    await user.click(await button('김매니저 사용 중지'));
    await user.click(inDialog().getByRole('button', { name: '사용 중지' }));
    expect(await screen.findByText('사용을 중지했습니다.')).toBeInTheDocument();

    await user.click(await button('김매니저 다시 사용'));
    await user.click(inDialog().getByRole('button', { name: '다시 사용' }));
    expect(await screen.findByText('다시 사용할 수 있습니다.')).toBeInTheDocument();
    expect(await button('김매니저 사용 중지')).toBeInTheDocument();
    expect(sent).toEqual(['suspend planet02', 'resume planet02']);
  });

  it('권한을 바꾼다. 지금 권한과 같으면 누를 수 없다', async () => {
    const sent = mockAccounts();
    const { user } = renderPage();
    await user.click(await button('김매니저 권한 변경'));
    const submit = inDialog().getByRole('button', { name: '권한 변경' });
    expect(inDialog().getByRole('radio', { name: '매니저' })).toBeChecked();
    expect(submit).toBeDisabled();

    await user.click(inDialog().getByRole('radio', { name: '분석가' }));
    await user.click(submit);
    expect(await screen.findByText('권한을 바꿨습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['planet02', { role: 'ROLE_ANALYST' }]]);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('분석가')).toBeInTheDocument();
  });

  it('권한을 바꾸지 못하면 서버 문구를 보여 주고 창을 닫지 않는다', async () => {
    mockAccounts();
    const message = '이 권한의 관리자 인원이 가득 찼습니다.';
    server.use(
      mock.put(`${ACCOUNTS}/:loginId/role`, () =>
        HttpResponse.json(fail({ code: 'AUTH-409-08', message, displayType: 'ALERT' }), {
          status: 409,
        }),
      ),
    );
    const { user } = renderPage();
    await user.click(await button('김매니저 권한 변경'));
    await user.click(inDialog().getByRole('radio', { name: '최고관리자' }));
    await user.click(inDialog().getByRole('button', { name: '권한 변경' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '확인' }));
    expect(inDialog().getByRole('radio', { name: '최고관리자' })).toBeChecked();
  });

  it('되돌릴 수 없다고 알리고, 확인한 뒤에만 삭제한다', async () => {
    const sent = mockAccounts();
    const { user } = renderPage();
    await user.click(await button('김매니저 삭제'));
    expect(inDialog().getByText(/되돌릴 수 없고/)).toBeInTheDocument();
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);

    await user.click(await button('김매니저 삭제'));
    await user.click(inDialog().getByRole('button', { name: '삭제' }));
    expect(await screen.findByText('관리자를 삭제했습니다.')).toBeInTheDocument();
    expect(sent).toEqual(['delete planet02']);
    await waitFor(() => expect(screen.queryByText('planet02')).not.toBeInTheDocument());
  });
});
