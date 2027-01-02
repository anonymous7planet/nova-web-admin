import { act, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import type { SanctionResponse } from '@/shared/api/moderation';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { sanction } from '@/test/msw/reports';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import SanctionListPage from './SanctionListPage';

const SANCTIONS = API('/api/member/v1/admin/sanctions');

const ALL = [
  sanction({
    sanctionId: 4,
    type: 'PERMANENT',
    violationCode: 'THREAT',
    totalPoints: 12,
    endsAt: null,
  }),
  sanction({ sanctionId: 3, type: 'PERMANENT_REVIEW', points: 3, totalPoints: 10 }),
  sanction({ sanctionId: 2 }),
  sanction({
    sanctionId: 1,
    type: 'WARNING',
    endsAt: null,
    cancelledAt: '2026-12-26 10:00:00',
    cancelReason: '위반이 <b>아님</b>',
    cancelledByLoginId: 'admin01',
  }),
];

/** 제재 API. 목록 조건은 queries, 변경 요청은 sent 에 쌓인다 */
function mockApi(rows: SanctionResponse[] = ALL) {
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  server.use(
    mock.get(SANCTIONS, ({ request }) => {
      queries.push(Object.fromEntries(new URL(request.url).searchParams));
      return HttpResponse.json(
        ok({
          content: rows,
          page: 0,
          size: 20,
          totalElements: rows.length,
          totalPages: 1,
          first: true,
          last: true,
        }),
      );
    }),
    mock.post(`${SANCTIONS}/:id/:action`, async ({ request, params }) => {
      const { body } = (await request.json()) as { body: unknown };
      sent.push([params.id, params.action, body]);
      return HttpResponse.json(ok(sanction()));
    }),
  );
  return { queries, sent };
}

const renderPage = (role: string, route = '/sanctions') => {
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });
  return renderWithProviders(
    <>
      <SanctionListPage />
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );
};
const inDialog = () => within(screen.getByRole('dialog'));

// 알림창은 전역 상태라 다음 테스트에 남지 않게 닫는다
afterEach(() => act(() => dialog.closeAll()));

it('제재와 취소 내역을 보여 주고, 조건을 요청에 담는다', async () => {
  const { queries } = mockApi();
  const { user } = renderPage('ROLE_MANAGER', '/sanctions?type=WRONG&userUuid=uuid-bad');
  const cancelled = within((await screen.findByText('위반이 <b>아님</b>')).closest('tr')!);
  expect(cancelled.getByText('취소됨')).toBeInTheDocument();
  expect(cancelled.getByText('2026-12-26 10:00 · admin01')).toBeInTheDocument();
  expect(cancelled.getByRole('link', { name: '7번' })).toHaveAttribute('href', '/reports/7');
  expect(screen.getByText('3점 (10점)')).toBeInTheDocument();
  // 종료 일시는 기간 정지와 영구 정지 검토에만 있다
  expect(screen.getAllByText(/~ 2027-01-09 10:00$/)).toHaveLength(2);

  await user.selectOptions(screen.getByLabelText('제재'), 'PERMANENT_REVIEW');
  await user.click(screen.getByRole('button', { name: '검색' }));
  await waitFor(() =>
    expect(queries).toEqual([
      { page: '0', userUuid: 'uuid-bad' },
      { page: '0', userUuid: 'uuid-bad', type: 'PERMANENT_REVIEW' },
    ]),
  );
});

it.each([
  ['ROLE_MANAGER', []],
  ['ROLE_ADMIN', ['3번 제재 취소', '2번 제재 취소']],
  ['ROLE_SYSTEM', ['4번 제재 취소', '3번 영구 정지 결정', '3번 제재 취소', '2번 제재 취소']],
])('%s 가 할 수 있는 일만 버튼으로 보여 준다', async (role, names) => {
  mockApi();
  renderPage(role);
  await screen.findByText('위반이 <b>아님</b>');
  expect(
    screen
      .queryAllByRole('button', { name: /^\d번/ })
      .map((button) => button.getAttribute('aria-label')),
  ).toEqual(names);
});

it('취소: 사유를 적어야 취소하고 목록을 다시 받는다', async () => {
  const { queries, sent } = mockApi();
  const { user } = renderPage('ROLE_ADMIN');
  await user.click(await screen.findByRole('button', { name: '2번 제재 취소' }));
  await user.click(inDialog().getByRole('button', { name: '제재 취소' }));
  expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
  expect(sent).toHaveLength(0);
  await user.type(inDialog().getByLabelText(/^취소 사유/), '위반이 아님');
  await user.click(inDialog().getByRole('button', { name: '제재 취소' }));
  expect(await screen.findByText('제재를 취소했습니다.')).toBeInTheDocument();
  expect(sent).toEqual([['2', 'cancel', { reason: '위반이 아님' }]]);
  expect(queries).toHaveLength(2);
});

it.each([
  ['영구 정지', true, '영구 정지했습니다.'],
  ['30일 정지로 끝내기', false, '30일 정지로 결정했습니다.'],
])('영구 정지 결정: %s', async (choice, permanent, done) => {
  const { sent } = mockApi();
  const { user } = renderPage('ROLE_SYSTEM');
  await user.click(await screen.findByRole('button', { name: '3번 영구 정지 결정' }));
  // 고르지 않으면 보내지 않는다
  await user.type(inDialog().getByLabelText(/^결정 이유/), '반복 위반');
  await user.click(inDialog().getByRole('button', { name: '결정' }));
  expect(await inDialog().findByRole('alert')).toBeInTheDocument();
  expect(sent).toHaveLength(0);

  await user.click(inDialog().getByRole('radio', { name: choice }));
  await user.click(inDialog().getByRole('button', { name: '결정' }));
  expect(await screen.findByText(done)).toBeInTheDocument();
  expect(sent).toEqual([['3', 'permanent', { permanent, reason: '반복 위반' }]]);
});

it('다른 관리자가 먼저 바꿨으면 서버 문구를 알린다', async () => {
  mockApi();
  server.use(
    mock.post(`${SANCTIONS}/:id/cancel`, () =>
      HttpResponse.json(
        fail({
          code: 'MEMBER-409-05',
          message: '이미 취소했거나 결정할 수 없는 제재입니다.',
          displayType: 'ALERT',
        }),
        { status: 409 },
      ),
    ),
  );
  const { user } = renderPage('ROLE_ADMIN');
  await user.click(await screen.findByRole('button', { name: '2번 제재 취소' }));
  await user.type(inDialog().getByLabelText(/^취소 사유/), '취소');
  await user.click(inDialog().getByRole('button', { name: '제재 취소' }));
  expect(await screen.findByText('이미 취소했거나 결정할 수 없는 제재입니다.')).toBeInTheDocument();
});

describe('개인정보가 삭제된 탈퇴 회원의 제재', () => {
  it('닉네임 대신 "(삭제된 회원)" 을 보여 주고, 취소할 때도 그렇게 부른다', async () => {
    mockApi([sanction({ nickname: null, name: null })]);
    const { user } = renderPage('ROLE_ADMIN');
    expect(await screen.findByRole('link', { name: '(삭제된 회원)' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /번 제재 취소$/ }));
    expect(inDialog().getByText(/\(삭제된 회원\)/)).toBeInTheDocument();
  });
});
