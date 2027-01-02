import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http as mock, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Toaster } from 'sonner';
import { createQueryClient } from '@/app/queryClient';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import ApprovalDetailPage from './ApprovalDetailPage';
import ApprovalListPage from './ApprovalListPage';
import { tokenStore } from '@/shared/auth/tokenStore';
import { accessTokenOf, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { memberDetail, memberSummary } from '@/test/msw/members';
import { server } from '@/test/msw/server';

const ADMIN = API('/api/member/v1/admin');
const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

const application = (overrides: Record<string, unknown> = {}) => ({
  attemptNo: 1,
  status: 'WAITING',
  rejectType: null,
  reason: null,
  managerOpinion: null,
  decisionNote: null,
  appliedAt: '2026-12-24T09:00:00',
  decidedAt: null,
  appealContent: null,
  appealStatus: null,
  ...overrides,
});

/** 상세 화면의 API. 결정 요청의 본문을 `sent` 에 쌓는다 */
function mockDetail(latest = application(), editable = true, assignee: string | null = null) {
  const sent: unknown[] = [];
  const save = async ({ request }: { request: Request }) => {
    sent.push(((await request.json()) as { body: unknown }).body);
    return HttpResponse.json(ok(null));
  };
  server.use(
    mock.get(`${ADMIN}/members/uuid-1`, () =>
      HttpResponse.json(
        ok(memberDetail({ summary: memberSummary({ status: 'PENDING', approval: 'WAITING' }) })),
      ),
    ),
    mock.post(`${ADMIN}/members/uuid-1/application/open`, () =>
      HttpResponse.json(ok({ editable, assignee, applications: [latest] })),
    ),
    mock.post(`${ADMIN}/members/uuid-1/reject/decision`, save),
    mock.post(`${ADMIN}/members/uuid-1/appeal`, save),
  );
  return sent;
}

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/approvals/signup', element: <ApprovalListPage kind="signup" /> },
      { path: '/approvals/signup/:userUuid', element: <ApprovalDetailPage stage="signup" /> },
      { path: '/approvals/dating/:userUuid', element: <ApprovalDetailPage stage="dating" /> },
      { path: '/approvals/match/:userUuid', element: <ApprovalDetailPage stage="match" /> },
      { path: '/approvals/appeals', element: <ApprovalListPage kind="appeals" /> },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
      <DialogHost />
      <Toaster />
    </QueryClientProvider>,
  );
  return { user: userEvent.setup() };
}

it('회원가입 승인 목록은 상태별 건수를 보여 주고 상세로 연결한다', async () => {
  signInAs('ROLE_MANAGER');
  server.use(
    mock.get(`${ADMIN}/signup-applications`, () =>
      HttpResponse.json(
        ok({
          counts: { WAITING: 3 },
          totalElements: 1,
          content: [{ ...application(), userUuid: 'uuid-1', nickname: '별빛' }],
        }),
      ),
    ),
  );
  renderAt('/approvals/signup');
  expect(await screen.findByRole('tab', { name: '심사 대기 3' })).toBeInTheDocument();
  expect(await screen.findByRole('link', { name: '별빛' })).toHaveAttribute(
    'href',
    '/approvals/signup/uuid-1',
  );
});

it('다른 관리자가 심사 중이면 처리 버튼이 없다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail(application(), false);
  renderAt('/approvals/signup/uuid-1');
  expect(await screen.findByText(/다른 관리자가 심사 중/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '가입 승인' })).not.toBeInTheDocument();
});

it('관리자는 올라온 반려를 종류를 바꿔 결정한다', async () => {
  signInAs('ROLE_ADMIN');
  const sent = mockDetail(application({ status: 'ESCALATED', rejectType: 'PERMANENT' }));
  const { user } = renderAt('/approvals/signup/uuid-1');
  await user.selectOptions(await screen.findByLabelText('결정'), '종류 바꿔 반려');
  await user.selectOptions(screen.getByLabelText('반려 종류'), '30일 뒤 다시 신청');
  await user.click(screen.getByRole('button', { name: '결정하기' }));
  expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
  await user.type(screen.getByLabelText(/결정 이유/), '근거 부족');
  await user.click(screen.getByRole('button', { name: '결정하기' }));
  expect(await screen.findByText('결정했습니다.')).toBeInTheDocument();
  expect(sent).toEqual([{ decision: 'CHANGE', type: 'DAYS30', note: '근거 부족' }]);
});

it('관리자는 이의를 확인한 뒤 인정한다', async () => {
  signInAs('ROLE_ADMIN');
  const sent = mockDetail(
    application({ status: 'REJECTED', appealStatus: 'WAITING', appealContent: '본인입니다' }),
    false,
  );
  const { user } = renderAt('/approvals/signup/uuid-1');
  await user.click(await screen.findByRole('button', { name: '이의 인정' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '이의 인정' }));
  expect(await screen.findByText('이의를 인정했습니다.')).toBeInTheDocument();
  expect(sent).toEqual([{ accept: true }]);
});

it('소개팅 심사는 소개팅 API 로 승인한다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail();
  const sent: string[] = [];
  server.use(
    mock.post(`${ADMIN}/members/uuid-1/dating-application/open`, () =>
      HttpResponse.json(ok({ editable: true, applications: [application()] })),
    ),
    mock.post(`${ADMIN}/members/uuid-1/dating-application/approve`, () => {
      sent.push('dating');
      return HttpResponse.json(ok(null));
    }),
  );
  const { user } = renderAt('/approvals/dating/uuid-1');
  await user.click(await screen.findByRole('button', { name: '소개팅 승인' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '소개팅 승인' }));
  expect(await screen.findByText('소개팅을 승인했습니다.')).toBeInTheDocument();
  expect(sent).toEqual(['dating']);
});

it('이의 신청 목록에서 단계를 바꾸면 소개팅 목록을 부른다', async () => {
  signInAs('ROLE_ADMIN');
  const calls: string[] = [];
  const list = (stage: string) =>
    mock.get(`${ADMIN}/${stage}-applications`, () => {
      calls.push(stage);
      return HttpResponse.json(ok({ counts: {}, totalElements: 0, content: [] }));
    });
  server.use(list('signup'), list('dating'));
  const { user } = renderAt('/approvals/appeals');
  await user.selectOptions(await screen.findByLabelText('단계'), '소개팅');
  await waitFor(() => expect(calls).toContain('dating'));
});

it('승인하면 다음 심사 대기 신청으로 넘어간다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail();
  const opened: string[] = [];
  server.use(
    mock.post(`${ADMIN}/members/uuid-1/approve`, () => HttpResponse.json(ok(null))),
    mock.get(`${ADMIN}/signup-applications`, () =>
      HttpResponse.json(
        ok({
          counts: {},
          totalElements: 1,
          content: [{ ...application(), userUuid: 'uuid-2', nickname: '고래' }],
        }),
      ),
    ),
    mock.get(`${ADMIN}/members/uuid-2`, () => HttpResponse.json(ok(memberDetail()))),
    mock.post(`${ADMIN}/members/uuid-2/application/open`, () => {
      opened.push('uuid-2');
      return HttpResponse.json(ok({ editable: true, applications: [application()] }));
    }),
  );
  const { user } = renderAt('/approvals/signup/uuid-1');
  await user.click(await screen.findByRole('button', { name: '가입 승인' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '가입 승인' }));
  await waitFor(() => expect(opened).toEqual(['uuid-2']));
});

it('소개팅 심사는 증명사진을 따로 두고 다른 사진과 비교한다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail();
  server.use(
    mock.get(`${ADMIN}/members/uuid-1`, () =>
      HttpResponse.json(
        ok(
          memberDetail({
            images: [
              { imageId: 1, url: '/a', isMain: 'Y', isIdPhoto: 'N', sortOrder: 1 },
              { imageId: 2, url: '/b', isMain: 'N', isIdPhoto: 'Y', sortOrder: 2 },
            ],
          }),
        ),
      ),
    ),
    mock.post(`${ADMIN}/members/uuid-1/dating-application/open`, () =>
      HttpResponse.json(ok({ editable: true, applications: [application()] })),
    ),
  );
  renderAt('/approvals/dating/uuid-1');
  expect(await screen.findByRole('heading', { name: '다른 사진' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: '증명사진' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '소개팅 반려' })).toBeInTheDocument();
});

it('심사 상세에서 같은 상태의 이전·다음 신청으로 바로 넘어간다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail();
  server.use(
    mock.get(`${ADMIN}/signup-applications`, () =>
      HttpResponse.json(
        ok({
          counts: {},
          totalElements: 3,
          content: ['uuid-0', 'uuid-1', 'uuid-2'].map((userUuid) => ({
            ...application(),
            userUuid,
            nickname: userUuid,
          })),
        }),
      ),
    ),
  );
  renderAt('/approvals/signup/uuid-1');
  expect(await screen.findByRole('link', { name: '이전 신청' })).toHaveAttribute(
    'href',
    '/approvals/signup/uuid-0',
  );
  expect(screen.getByRole('link', { name: '다음 신청' })).toHaveAttribute(
    'href',
    '/approvals/signup/uuid-2',
  );
});

function mockAssigneeList(assignee: string) {
  const sent: unknown[] = [];
  server.use(
    mock.get(`${ADMIN}/signup-applications`, () =>
      HttpResponse.json(
        ok({
          counts: { WAITING: 1 },
          totalElements: 1,
          content: [{ ...application(), userUuid: 'uuid-1', nickname: '별빛', assignee }],
        }),
      ),
    ),
    mock.get(`${ADMIN}/signup-applications/assignees`, () =>
      HttpResponse.json(ok([{ loginId: 'manager02', name: '이매니저', role: 'ROLE_MANAGER' }])),
    ),
    mock.put(`${ADMIN}/members/uuid-1/application/assignee`, async ({ request }) => {
      sent.push(((await request.json()) as { body: unknown }).body);
      return HttpResponse.json(ok(null));
    }),
  );
  return sent;
}

it('최고관리자는 목록에서 담당자를 바로 바꾸고 상세로 넘어가지 않는다', async () => {
  signInAs('ROLE_SYSTEM');
  const sent = mockAssigneeList('김매니저(manager01)');
  const { user } = renderAt('/approvals/signup');
  const input = await screen.findByLabelText('담당자 변경');
  await user.type(input, '이매니저(manager02)');
  expect(await screen.findByText('담당자를 바꿨습니다.')).toBeInTheDocument();
  expect(sent).toEqual([{ loginId: 'manager02' }]);
  expect(screen.getByRole('tab', { name: '심사 대기 1' })).toBeInTheDocument();
});

it('다른 등급에게 담당자는 글자로만 보인다', async () => {
  signInAs('ROLE_ADMIN');
  mockAssigneeList('김매니저(manager01)');
  renderAt('/approvals/signup');
  expect(await screen.findByText('김매니저(manager01)')).toBeInTheDocument();
  expect(screen.queryByLabelText('담당자 변경')).not.toBeInTheDocument();
});

it('담당자가 아니면 누구 담당인지 알려 주고 처리 버튼이 없다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail(application(), false, '김매니저(manager01)');
  renderAt('/approvals/signup/uuid-1');
  expect(await screen.findByText(/김매니저\(manager01\) 관리자 담당/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '가입 승인' })).not.toBeInTheDocument();
});

it('같은 단계의 3번째 반려는 바로 재신청 사유여도 30일이 된다', async () => {
  signInAs('ROLE_ADMIN');
  mockDetail();
  server.use(
    mock.post(`${ADMIN}/members/uuid-1/application/open`, () =>
      HttpResponse.json(
        ok({
          editable: true,
          assignee: null,
          applications: [
            application({ attemptNo: 3 }),
            application({ attemptNo: 2, status: 'REJECTED' }),
            application({ status: 'REJECTED' }),
          ],
        }),
      ),
    ),
  );
  const { user } = renderAt('/approvals/signup/uuid-1');
  await user.click(await screen.findByRole('button', { name: '가입 반려' }));
  const modal = within(screen.getByRole('dialog'));
  await user.selectOptions(modal.getByLabelText(/^반려 사유/), '얼굴이 안 보임');
  expect(modal.getByLabelText('반려 종류')).toHaveValue('DAYS30');
  expect(modal.getByText(/3번째 반려부터/)).toBeInTheDocument();
});

it('담당자로 검색하고, 열어 보고 있는 신청은 "심사 중"으로 보여 준다', async () => {
  signInAs('ROLE_MANAGER');
  const asked: (string | null)[] = [];
  server.use(
    mock.get(`${ADMIN}/signup-applications`, ({ request }) => {
      asked.push(new URL(request.url).searchParams.get('assignee'));
      return HttpResponse.json(
        ok({
          counts: { WAITING: 1 },
          totalElements: 1,
          content: [{ ...application(), userUuid: 'uuid-1', nickname: '별빛', inReview: true }],
        }),
      );
    }),
  );
  const { user } = renderAt('/approvals/signup');
  expect(await screen.findByText('심사 중')).toBeInTheDocument();
  await user.selectOptions(screen.getByRole('combobox', { name: '담당자' }), 'ME');
  await waitFor(() => expect(asked.at(-1)).toBe('ME'));
});

it('다시 신청한 회원은 바뀐 항목을 보여 준다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail();
  server.use(
    mock.post(`${ADMIN}/members/uuid-1/application/open`, () =>
      HttpResponse.json(
        ok({
          editable: true,
          assignee: null,
          changedItems: ['PHOTO', 'INTRODUCTION'],
          applications: [application({ attemptNo: 2 })],
        }),
      ),
    ),
  );
  renderAt('/approvals/signup/uuid-1');
  const card = (await screen.findByRole('heading', { name: '바뀐 항목' })).closest('section')!;
  expect(within(card).getByText('사진')).toBeInTheDocument();
  expect(within(card).getByText('자기소개')).toBeInTheDocument();
});

it('관리자는 맞선 신청을 승인하고, 서류 위조 사유를 고르면 영구 반려다', async () => {
  signInAs('ROLE_ADMIN');
  mockDetail();
  const sent: string[] = [];
  server.use(
    mock.post(`${ADMIN}/members/uuid-1/match-application/open`, () =>
      HttpResponse.json(ok({ editable: true, assignee: null, applications: [application({})] })),
    ),
    mock.post(`${ADMIN}/members/uuid-1/match-application/approve`, () => {
      sent.push('approve');
      return HttpResponse.json(ok(null));
    }),
    mock.get(`${ADMIN}/match-applications`, () =>
      HttpResponse.json(ok({ counts: {}, totalElements: 0, content: [] })),
    ),
  );
  const { user } = renderAt('/approvals/match/uuid-1');
  await user.click(await screen.findByRole('button', { name: '맞선 반려' }));
  const dialogs = () => within(screen.getByRole('dialog'));
  await user.selectOptions(dialogs().getByLabelText(/^반려 사유/), '서류 위조');
  expect(dialogs().getByText(/맞선을 다시 신청할 수 없습니다/)).toBeInTheDocument();
  expect(dialogs().queryByRole('option', { name: '얼굴이 안 보임' })).not.toBeInTheDocument();
  await user.click(dialogs().getByRole('button', { name: '취소' }));
  await user.click(screen.getByRole('button', { name: '맞선 승인' }));
  await user.click(dialogs().getByRole('button', { name: '맞선 승인' }));
  await waitFor(() => expect(sent).toEqual(['approve']));
});

it('같은 본인인증의 과거 계정 기록과 지난 반려 때 사진을 보여 준다', async () => {
  signInAs('ROLE_MANAGER');
  mockDetail();
  server.use(
    mock.post(`${ADMIN}/members/uuid-1/application/open`, () =>
      HttpResponse.json(
        ok({
          editable: false,
          assignee: null,
          applications: [application({})],
          previousPhotos: ['old.jpg'],
          pastAccounts: [
            {
              joinedAt: '2026-01-05T09:00:00',
              withdrawnAt: '2026-03-10T09:00:00',
              applications: [application({ status: 'REJECTED', reason: '예전 반려 사유' })],
            },
          ],
        }),
      ),
    ),
    mock.get(`${ADMIN}/members/uuid-1/previous-images/old.jpg`, () => new HttpResponse('x')),
  );
  renderAt('/approvals/signup/uuid-1');
  expect(
    await screen.findByRole('heading', { name: '과거 계정 (2026-01-05 가입, 2026-03-10 탈퇴)' }),
  ).toBeInTheDocument();
  expect(screen.getByText('예전 반려 사유')).toBeInTheDocument();
  expect(await screen.findByRole('img', { name: '지난 사진 1' })).toBeInTheDocument();
});
