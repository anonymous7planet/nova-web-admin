import { screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import CommonCodePage from './CommonCodePage';

const CODES = API('/api/system/v1/admin/codes');

const code = (codeId: string, name: string, overrides: Record<string, unknown> = {}) => ({
  codeId,
  groupCode: 'REGION',
  parentCodeId: null,
  name,
  nameEn: `${name} en`,
  nameJa: null,
  nameZh: null,
  sortOrder: 1,
  visible: true,
  children: [],
  ...overrides,
});
const TREE = [
  code('REGION_KOREA', '한국', {
    children: [code('REGION_SEOUL', '서울', { parentCodeId: 'REGION_KOREA', nameJa: 'ソウル' })],
  }),
  code('REGION_JAPAN', '일본', {
    visible: false,
    children: [code('REGION_TOKYO', '도쿄', { parentCodeId: 'REGION_JAPAN' })],
  }),
  code('FOOD_KOREAN', '한식', { groupCode: 'FOOD' }),
];

/** 공통 코드 API. 바꾸는 요청은 sent 에 쌓인다 */
function mockApi() {
  const sent: unknown[] = [];
  const record =
    (name: string) =>
    async ({ request, params }: { request: Request; params: Record<string, unknown> }) => {
      const { body } = (await request.json()) as { body: unknown };
      sent.push([name, params.codeId, body]);
      return HttpResponse.json(ok(TREE[0]));
    };
  server.use(
    mock.get(CODES, () => HttpResponse.json(ok(TREE))),
    mock.post(CODES, record('create')),
    mock.put(`${CODES}/:codeId`, record('update')),
    mock.put(`${CODES}/:codeId/visibility`, record('visibility')),
  );
  return sent;
}

const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

const renderPage = (route = '/codes') =>
  renderWithProviders(
    <>
      <CommonCodePage />
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const button = (name: string) => screen.findByRole('button', { name });
const inDialog = () => within(screen.getByRole('dialog'));
const rowOf = async (codeId: string) => within((await screen.findByText(codeId)).closest('tr')!);

beforeEach(() => signInAs('ROLE_SYSTEM'));

describe('공통 코드 조회', () => {
  it('하위 코드까지 보여 주고, 숨긴 코드와 상위가 숨겨진 코드를 구분한다', async () => {
    mockApi();
    renderPage();
    expect(await screen.findByText('전체 5개')).toBeInTheDocument();
    expect((await rowOf('REGION_SEOUL')).getByText('표시')).toBeInTheDocument();
    expect((await rowOf('REGION_SEOUL')).getByText('ソウル')).toBeInTheDocument();
    expect((await rowOf('REGION_JAPAN')).getByText('숨김', { selector: 'span' })).toBeVisible();
    expect((await rowOf('REGION_TOKYO')).getByText('상위 숨김')).toBeInTheDocument();
  });

  it('그룹을 고르면 그 그룹만 보여 준다', async () => {
    mockApi();
    const { user } = renderPage();
    await screen.findByText('전체 5개');
    await user.selectOptions(screen.getByLabelText('그룹'), 'FOOD');
    expect(screen.getByText('전체 1개')).toBeInTheDocument();
    expect(screen.queryByText('REGION_SEOUL')).not.toBeInTheDocument();
  });

  it('주소의 그룹이 없는 그룹이면 전체를 보여 준다', async () => {
    mockApi();
    renderPage('/codes?group=NOPE');
    expect(await screen.findByText('전체 5개')).toBeInTheDocument();
  });

  it('매니저에게는 추가·수정·숨김 버튼이 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi();
    renderPage();
    await screen.findByText('REGION_SEOUL');
    expect(screen.getByText(/조회만 할 수 있습니다/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('불러오지 못하면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(CODES, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
          status: 403,
        }),
      ),
    );
    renderPage();
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
  });
});

describe('공통 코드 추가', () => {
  it('보고 있던 그룹을 채우고, 같은 그룹의 코드만 상위로 고를 수 있다', async () => {
    const sent = mockApi();
    const { user } = renderPage('/codes?group=REGION');
    await user.click(await button('코드 추가'));
    expect(inDialog().getByLabelText(/^그룹/)).toHaveValue('REGION');
    const parent = inDialog().getByLabelText('상위 코드');
    expect(within(parent).getAllByRole('option')).toHaveLength(5); // 없음 + 4개

    await user.selectOptions(parent, 'REGION_KOREA');
    await user.type(inDialog().getByLabelText(/^코드 ID/), 'region_busan');
    await user.type(inDialog().getByLabelText(/^한국어 이름/), '부산');
    await user.type(inDialog().getByLabelText(/^영어 이름/), 'Busan');
    await user.click(inDialog().getByRole('button', { name: '추가' }));

    expect(await screen.findByText('코드를 추가했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([
      [
        'create',
        undefined,
        {
          codeId: 'REGION_BUSAN',
          groupCode: 'REGION',
          parentCodeId: 'REGION_KOREA',
          name: '부산',
          nameEn: 'Busan',
          nameJa: null,
          nameZh: null,
          sortOrder: 0,
        },
      ],
    ]);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('그룹을 바꾸면 골라 둔 상위 코드를 비운다', async () => {
    mockApi();
    const { user } = renderPage('/codes?group=REGION');
    await user.click(await button('코드 추가'));
    await user.selectOptions(inDialog().getByLabelText('상위 코드'), 'REGION_KOREA');
    await user.clear(inDialog().getByLabelText(/^그룹/));
    await user.type(inDialog().getByLabelText(/^그룹/), 'food');
    const parent = inDialog().getByLabelText('상위 코드');
    expect(parent).toHaveValue('');
    expect(within(parent).getByRole('option', { name: /한식/ })).toBeInTheDocument();
  });

  it('필수 항목이 비었으면 보내지 않는다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.click(await button('코드 추가'));
    await user.click(inDialog().getByRole('button', { name: '추가' }));
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(4);
    expect(sent).toHaveLength(0);
  });

  it.each([
    ['SYSTEM-409-01', 409, '이미 존재하는 코드입니다.'],
    ['SYSTEM-400-02', 400, '상위 코드가 올바르지 않습니다.'],
  ])('서버가 거절하면(%s) 해당 칸 아래에 문구를 보여 준다', async (errorCode, status, message) => {
    mockApi();
    server.use(
      mock.post(CODES, () =>
        HttpResponse.json(fail({ code: errorCode, message, displayType: 'ALERT' }), { status }),
      ),
    );
    const { user } = renderPage('/codes?group=REGION');
    await user.click(await button('코드 추가'));
    await user.type(inDialog().getByLabelText(/^코드 ID/), 'REGION_SEOUL');
    await user.type(inDialog().getByLabelText(/^한국어 이름/), '서울');
    await user.type(inDialog().getByLabelText(/^영어 이름/), 'Seoul');
    await user.click(inDialog().getByRole('button', { name: '추가' }));
    expect(await inDialog().findByText(message)).toBeInTheDocument();
    expect(inDialog().getByLabelText(/^한국어 이름/)).toHaveValue('서울');
  });
});

describe('공통 코드 수정·숨김', () => {
  it('바꾸지 않은 이름까지 모두 보내고, 지운 이름은 null 로 보낸다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.click(await button('서울 수정'));
    expect(inDialog().getByText('REGION_SEOUL')).toBeInTheDocument();
    expect(inDialog().queryByLabelText(/^코드 ID/)).not.toBeInTheDocument();
    expect(inDialog().getByRole('button', { name: '저장' })).toBeDisabled();

    await user.clear(inDialog().getByLabelText(/^일본어 이름/));
    await user.clear(inDialog().getByLabelText(/^순서/));
    await user.type(inDialog().getByLabelText(/^순서/), '7');
    await user.click(inDialog().getByRole('button', { name: '저장' }));
    expect(await screen.findByText('코드를 수정했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([
      [
        'update',
        'REGION_SEOUL',
        { name: '서울', nameEn: '서울 en', nameJa: null, nameZh: null, sortOrder: 7 },
      ],
    ]);
  });

  it('하위 코드도 빠진다고 알리고, 확인한 뒤에만 숨긴다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.click(await button('한국 숨김'));
    expect(inDialog().getByText(/하위 코드 1개도 함께 빠집니다/)).toBeInTheDocument();
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(sent).toHaveLength(0);

    await user.click(await button('한국 숨김'));
    await user.click(inDialog().getByRole('button', { name: '숨김' }));
    expect(await screen.findByText('코드를 숨겼습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', 'REGION_KOREA', { visible: false }]]);
  });

  it('숨긴 코드를 다시 표시한다', async () => {
    const sent = mockApi();
    const { user } = renderPage();
    await user.click(await button('일본 다시 표시'));
    await user.click(inDialog().getByRole('button', { name: '확인' }));
    expect(await screen.findByText('코드를 다시 표시했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', 'REGION_JAPAN', { visible: true }]]);
  });
});

describe('쓰던 내용 지키기', () => {
  it('바꾼 내용이 있으면 확인을 받고 닫고, 없으면 바로 닫는다', async () => {
    mockApi();
    const { user } = renderPage();
    await user.click(await button('코드 추가'));
    await user.click(inDialog().getByRole('button', { name: '취소' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(await button('코드 추가'));
    await user.type(screen.getByLabelText(/^코드 ID/), 'NEW');
    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(await screen.findByText('저장하지 않은 내용이 사라집니다.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '계속 작성' }));
    expect(screen.getByLabelText(/^코드 ID/)).toHaveValue('NEW');

    await user.click(screen.getByRole('button', { name: '닫기' }));
    await user.click(await screen.findByRole('button', { name: '나가기' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
