import { screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { tokenStore } from '@/shared/auth/tokenStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import SignupLimitPage from './SignupLimitPage';

const URL = API('/api/auth/v1/admin/signup-limit');
const APPROVAL_URL = API('/api/auth/v1/admin/signup-approval');
const LIMIT = {
  maxMale: 50,
  maxFemale: 41,
  maxDaily: 20,
  currentMale: 32,
  currentFemale: 41,
  todayCount: 7,
};

/** 조회·저장을 흉내 낸다. 저장 요청 본문은 sent 에 쌓인다 */
function mockApi(put?: () => Response) {
  const sent: unknown[] = [];
  server.use(
    mock.get(APPROVAL_URL, () => HttpResponse.json(ok({ required: false }))),
    mock.get(URL, () => HttpResponse.json(ok(LIMIT))),
    mock.put(URL, async ({ request }) => {
      const { body } = (await request.json()) as { body: object };
      sent.push(body);
      return put?.() ?? HttpResponse.json(ok({ ...LIMIT, ...body }));
    }),
  );
  return sent;
}

function renderPage() {
  return renderWithProviders(
    <>
      <SignupLimitPage />
      <DialogHost />
      <Toaster />
    </>,
  );
}

function signInAs(role: string) {
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });
}

const input = (name: string) => screen.findByRole('textbox', { name });
const saveButton = () => screen.getByRole('button', { name: '저장' });
const confirmSave = async () => within(await screen.findByRole('dialog'));

describe('SignupLimitPage', () => {
  beforeEach(() => signInAs('ROLE_ADMIN'));

  it.each(['ROLE_ADMIN', 'ROLE_MANAGER'])(
    '%s 에게 지금 인원이 회원 목록과 다를 수 있다고 알린다',
    async (role) => {
      signInAs(role);
      mockApi();
      renderPage();
      expect(await screen.findByText(/회원 목록의 인원과 다를 수 있습니다/)).toBeInTheDocument();
    },
  );

  it('변경 권한이 없는 매니저에게는 값만 보여 주고 입력칸과 저장 버튼을 숨긴다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi();
    server.use(mock.get(URL, () => HttpResponse.json(ok({ ...LIMIT, maxDaily: null }))));
    renderPage();
    expect(await screen.findByText('50명')).toBeInTheDocument();
    expect(screen.getByText('지금 32명')).toBeInTheDocument();
    expect(screen.getByText('제한 없음')).toBeInTheDocument();
    expect(screen.getAllByText('마감')).toHaveLength(1);
    expect(screen.getByText(/조회만 할 수 있습니다/)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '저장' })).not.toBeInTheDocument();
  });

  it('제한과 지금 인원을 보여 주고, 다 찬 항목에만 마감을 표시한다', async () => {
    mockApi();
    renderPage();
    expect(await input('남성 정원')).toHaveValue('50');
    expect(screen.getByText('지금 32명')).toBeInTheDocument();
    expect(screen.getByText('오늘 7명')).toBeInTheDocument();
    expect(screen.getAllByText('마감')).toHaveLength(1);
    expect(saveButton()).toBeDisabled();
  });

  it('null 은 제한 없음으로 체크하고 숫자 칸을 숨긴다', async () => {
    mockApi();
    server.use(mock.get(URL, () => HttpResponse.json(ok({ ...LIMIT, maxDaily: null }))));
    renderPage();
    expect(await screen.findByRole('checkbox', { name: '하루 가입자 수 제한 없음' })).toBeChecked();
    expect(screen.queryByRole('textbox', { name: '하루 가입자 수' })).not.toBeInTheDocument();
  });

  it('성별은 남성과 여성 정원만 있다', async () => {
    mockApi();
    renderPage();
    await input('남성 정원');
    expect(screen.getAllByRole('textbox')).toHaveLength(3);
    expect(screen.queryByText(/기타/)).not.toBeInTheDocument();
  });

  it('바뀐 값을 확인받고, 바꾸지 않은 항목까지 세 항목을 모두 보낸다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.clear(await input('남성 정원'));
    await user.type(await input('남성 정원'), '60');
    await user.click(screen.getByRole('checkbox', { name: '하루 가입자 수 제한 없음' }));
    await user.click(saveButton());

    const dialog = await confirmSave();
    expect(dialog.getByText(/남성 정원: 50명 → 60명/)).toHaveTextContent(
      '하루 가입자 수: 20명 → 제한 없음',
    );
    expect(sent).toHaveLength(0);
    await user.click(dialog.getByRole('button', { name: '저장' }));

    expect(await screen.findByText('가입 인원 제한을 저장했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([{ maxMale: 60, maxFemale: 41, maxDaily: null }]);
    await waitFor(() => expect(saveButton()).toBeDisabled());
    expect(await input('남성 정원')).toHaveValue('60');
  });

  it('지금 인원 이하로 줄이면 새 가입이 막힌다고 알리고, 취소하면 보내지 않는다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.clear(await input('남성 정원'));
    await user.type(await input('남성 정원'), '32');
    await user.click(saveButton());

    const dialog = await confirmSave();
    expect(dialog.getByText(/새 가입이 막히는 항목: 남성 정원$/)).toBeInTheDocument();
    await user.click(dialog.getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);
    expect(await input('남성 정원')).toHaveValue('32');
  });

  it('칸을 비우면 제한 없음으로 보내지 않고 오류를 보여 준다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.clear(await input('남성 정원'));
    await user.click(saveButton());
    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it('서버 입력 오류를 해당 칸 아래에 보여 주고 입력값을 유지한다', async () => {
    mockApi(() =>
      HttpResponse.json(
        fail({
          code: 'COMMON-400-01',
          violations: [{ field: 'body.maxMale', message: '가입 인원은 0 이상으로 입력해주세요.' }],
        }),
        { status: 400 },
      ),
    );
    const { user } = renderPage();
    await user.type(await input('남성 정원'), '0');
    await user.click(saveButton());
    await user.click((await confirmSave()).getByRole('button', { name: '저장' }));
    expect(await screen.findByText('가입 인원은 0 이상으로 입력해주세요.')).toBeInTheDocument();
    expect(await input('남성 정원')).toHaveValue('500');
  });

  it('권한이 없으면 서버 문구를 보여 주고, 다시 시도할 수 있다', async () => {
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
    expect(await input('남성 정원')).toHaveValue('50');
  });
});

describe('가입 승인제', () => {
  /** 설정 API. 저장 요청 본문은 sent 에 쌓인다 */
  function mockApproval(required: boolean, put?: () => Response) {
    mockApi();
    const sent: unknown[] = [];
    server.use(
      mock.get(APPROVAL_URL, () => HttpResponse.json(ok({ required }))),
      mock.put(APPROVAL_URL, async ({ request }) => {
        const { body } = (await request.json()) as { body: object };
        sent.push(body);
        return put?.() ?? HttpResponse.json(ok(body));
      }),
    );
    return sent;
  }
  const approvalSwitch = () => screen.findByRole('switch', { name: /가입 승인제 사용/ });

  beforeEach(() => signInAs('ROLE_ADMIN'));

  it('켤 때는 회원 화면을 확인하라고 알리고, 확인한 뒤에만 켠다', async () => {
    const sent = mockApproval(false);
    const { user } = renderPage();
    await user.click(await approvalSwitch());
    const modal = within(screen.getByRole('dialog'));
    expect(modal.getByText(/회원 화면에 승인 대기 안내가 있는지/)).toBeInTheDocument();
    await user.click(modal.getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);
    expect(await approvalSwitch()).not.toBeChecked();

    await user.click(await approvalSwitch());
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '켜기' }));
    expect(await screen.findByText('가입 승인제를 켰습니다.')).toBeInTheDocument();
    expect(sent).toEqual([{ required: true }]);
    expect(await approvalSwitch()).toBeChecked();
  });

  it('끌 때는 기다리는 회원이 남는다고 알린다', async () => {
    const sent = mockApproval(true);
    const { user } = renderPage();
    await user.click(await approvalSwitch());
    const modal = within(screen.getByRole('dialog'));
    expect(modal.getByText(/자동으로 승인되지 않으니/)).toBeInTheDocument();
    await user.click(modal.getByRole('button', { name: '끄기' }));
    await waitFor(() => expect(sent).toEqual([{ required: false }]));
    await waitFor(async () => expect(await approvalSwitch()).not.toBeChecked());
  });

  it('저장하지 못하면 스위치가 서버 값 그대로 남는다', async () => {
    mockApproval(false, () =>
      HttpResponse.json(
        fail({ code: 'COMMON-403-01', message: '승인제: 권한이 없습니다.', displayType: 'TOAST' }),
        { status: 403 },
      ),
    );
    const { user } = renderPage();
    await user.click(await approvalSwitch());
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '켜기' }));
    expect(await screen.findByText('승인제: 권한이 없습니다.')).toBeInTheDocument();
    expect(await approvalSwitch()).not.toBeChecked();
  });

  it('매니저에게는 상태와 승인 대기 회원 링크만 보인다', async () => {
    signInAs('ROLE_MANAGER');
    mockApproval(true);
    renderPage();
    expect(await screen.findByText('켜짐')).toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: '승인 대기 회원 보기' })).toHaveAttribute(
      'href',
      '/members?approval=WAITING',
    );
  });
});
