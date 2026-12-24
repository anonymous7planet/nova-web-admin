import { screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import AdminAccountLimitPage from './AdminAccountLimitPage';

const URL = API('/api/auth/v1/admin/account-limit');
const LIMIT = {
  maxSystem: 10,
  maxAdmin: 20,
  maxManager: 3,
  maxAnalyst: null,
  currentSystem: 2,
  currentAdmin: 5,
  currentManager: 3,
  currentAnalyst: 0,
};

/** 조회·저장을 흉내 낸다. 저장 요청 본문은 sent 에 쌓인다 */
function mockApi(put?: () => Response) {
  const sent: unknown[] = [];
  server.use(
    mock.get(URL, () => HttpResponse.json(ok(LIMIT))),
    mock.put(URL, async ({ request }) => {
      const { body } = (await request.json()) as { body: object };
      sent.push(body);
      return put?.() ?? HttpResponse.json(ok({ ...LIMIT, ...body }));
    }),
  );
  return sent;
}

const renderPage = () =>
  renderWithProviders(
    <>
      <AdminAccountLimitPage />
      <DialogHost />
      <Toaster />
    </>,
  );

const input = (name: string) => screen.findByRole('textbox', { name });
const saveButton = () => screen.getByRole('button', { name: '저장' });
const confirmDialog = async () => within(await screen.findByRole('dialog'));

describe('관리자 인원 제한', () => {
  it('제한과 지금 인원을 보여 주고, 최고관리자에는 제한 없음이 없다', async () => {
    mockApi();
    renderPage();
    expect(await input('최고관리자')).toHaveValue('10');
    expect(screen.getByText('지금 5명')).toBeInTheDocument();
    expect(screen.getAllByText('마감')).toHaveLength(1);
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    expect(screen.getByRole('checkbox', { name: '분석가 제한 없음' })).toBeChecked();
    expect(saveButton()).toBeDisabled();
  });

  it('바뀐 값을 확인받고 네 항목을 모두 보낸다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.clear(await input('최고관리자'));
    await user.type(await input('최고관리자'), '2');
    await user.click(screen.getByRole('checkbox', { name: '매니저 제한 없음' }));
    await user.click(saveButton());

    const dialog = await confirmDialog();
    const message = dialog.getByText(/최고관리자: 10명 → 2명/);
    expect(message).toHaveTextContent('매니저: 3명 → 제한 없음');
    expect(message).toHaveTextContent(/더 늘릴 수 없는 권한: 최고관리자$/);
    expect(sent).toHaveLength(0);
    await user.click(dialog.getByRole('button', { name: '저장' }));

    expect(await screen.findByText('관리자 인원 제한을 저장했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([{ maxSystem: 2, maxAdmin: 20, maxManager: null, maxAnalyst: null }]);
    await waitFor(() => expect(saveButton()).toBeDisabled());
  });

  it('최고관리자가 1~10명이 아니면 보내지 않는다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.type(await input('최고관리자'), '0'); // 100
    await user.click(saveButton());
    expect(await screen.findByText('1~10명으로 입력해 주세요.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it('서버 입력 오류를 해당 칸 아래에 보여 준다', async () => {
    const message = '관리자 최대 인원은 0 이상으로 입력해주세요.';
    mockApi(() =>
      HttpResponse.json(
        fail({ code: 'COMMON-400-01', violations: [{ field: 'maxAdmin', message }] }),
        { status: 400 },
      ),
    );
    const { user } = renderPage();
    await user.type(await input('관리자'), '0');
    await user.click(saveButton());
    await user.click((await confirmDialog()).getByRole('button', { name: '저장' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  it('불러오지 못하면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(URL, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
          status: 403,
        }),
      ),
    );
    renderPage();
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
  });
});
