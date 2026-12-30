import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import MatchingWeightPage from './MatchingWeightPage';

const URL = API('/api/member/v1/admin/matching-weights');
const WEIGHT = {
  weightId: 1,
  hobby: 40,
  age: 25,
  region: 20,
  lifestyle: 15,
  startedAt: '2026-12-26 10:00:00',
};

/** 조회·저장을 흉내 낸다. 저장 요청 본문은 sent 에 쌓인다 */
function mockApi(put?: () => Response) {
  const sent: unknown[] = [];
  server.use(
    mock.get(URL, () => HttpResponse.json(ok(WEIGHT))),
    mock.put(URL, async ({ request }) => {
      const { body } = (await request.json()) as { body: object };
      sent.push(body);
      return (
        put?.() ??
        HttpResponse.json(ok({ ...WEIGHT, ...body, weightId: 2, startedAt: '2026-12-27 09:30:00' }))
      );
    }),
  );
  return sent;
}

const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });
const renderPage = () =>
  renderWithProviders(
    <>
      <MatchingWeightPage />
      <DialogHost />
      <Toaster />
    </>,
  );
const input = (name: string) => screen.findByRole('textbox', { name });
const fill = async (name: string, value: string) =>
  fireEvent.change(await input(name), { target: { value } });
const saveButton = () => screen.getByRole('button', { name: '저장' });
const inDialog = async () => within(await screen.findByRole('dialog'));

beforeEach(() => signInAs('ROLE_ADMIN'));
afterEach(() => act(() => dialog.closeAll()));

describe('소개 점수 비율', () => {
  it('매니저에게는 값만 보이고 입력칸과 저장 버튼이 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi();
    renderPage();
    expect((await screen.findByText('관심사')).parentElement).toHaveTextContent('40%');
    expect(screen.getByText(/^2026-12-26 10:00.*부터 쓰고 있습니다/)).toBeInTheDocument();
    expect(screen.getByText(/조회만 할 수 있습니다/)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '저장' })).not.toBeInTheDocument();
  });

  it('합계가 100일 때만 저장할 수 있고, 얼마가 다른지 알려 준다', async () => {
    mockApi();
    renderPage();
    expect(await input('관심사')).toHaveValue('40');
    expect(saveButton()).toBeDisabled(); // 바꾼 것이 없다

    await fill('관심사', '25');
    expect(await screen.findByText('합계 85%')).toBeInTheDocument();
    expect(screen.getByText('15만큼 더 넣어 주세요.')).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();

    await fill('사는 곳', '36');
    expect(await screen.findByText('1만큼 줄여 주세요.')).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();

    await fill('사는 곳', '35');
    expect(await screen.findByText('합계 100%')).toBeInTheDocument();
    expect(saveButton()).toBeEnabled();
  });

  it('숫자가 아니면 그 칸에 이유를 보여 주고 저장할 수 없다', async () => {
    mockApi();
    renderPage();
    await fill('나이', '2.5');
    expect(await screen.findByText('0 이상의 숫자만 입력해 주세요.')).toBeInTheDocument();
    expect(screen.getByText('잘못 입력한 칸을 고쳐 주세요.')).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
  });

  it('바뀌는 값과 적용 시점을 확인받은 뒤 네 값을 모두 보낸다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await fill('관심사', '25');
    await fill('사는 곳', '35');
    await user.click(saveButton());
    let modal = await inDialog();
    expect(modal.getByText(/다음 소개부터 적용됩니다/)).toHaveTextContent(
      '관심사: 40% → 25% 사는 곳: 20% → 35%',
    );
    await user.click(modal.getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);
    expect(await input('관심사')).toHaveValue('25');

    await user.click(saveButton());
    modal = await inDialog();
    await user.click(modal.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('소개 점수 비율을 저장했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([{ hobby: 25, age: 25, region: 35, lifestyle: 15 }]);
    expect(screen.getByText(/^2026-12-27 09:30/)).toBeInTheDocument();
    await waitFor(() => expect(saveButton()).toBeDisabled());
  });

  it('서버가 거절하면 이유를 보여 주고 입력값을 남긴다', async () => {
    mockApi(() =>
      HttpResponse.json(
        fail({
          code: 'COMMON-400-01',
          violations: [{ field: 'body.hobby', message: '비율은 0~100으로 입력해주세요.' }],
        }),
        { status: 400 },
      ),
    );
    const { user } = renderPage();
    await fill('관심사', '25');
    await fill('사는 곳', '35');
    await user.click(saveButton());
    await user.click((await inDialog()).getByRole('button', { name: '저장' }));
    expect(await screen.findByText('비율은 0~100으로 입력해주세요.')).toBeInTheDocument();
    expect(await input('관심사')).toHaveValue('25');
  });

  it('받지 못하면 서버 문구를 보여 주고 다시 시도할 수 있다', async () => {
    server.use(
      mock.get(URL, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
          status: 403,
        }),
      ),
    );
    const { user } = renderPage();
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    mockApi();
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await input('관심사')).toHaveValue('40');
  });
});
