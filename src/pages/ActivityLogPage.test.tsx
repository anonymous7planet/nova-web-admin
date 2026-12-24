import { screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Toaster } from 'sonner';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { downloadBlob } from '@/shared/utils/file';
import { fail, ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { pageOf } from '@/test/msw/members';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import ActivityLogPage from './ActivityLogPage';

vi.mock('@/shared/utils/file', async (original) => ({
  ...(await original<object>()),
  downloadBlob: vi.fn(),
}));

const LOGS = API('/api/auth/v1/admin/activity-logs');

const activity = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  occurredAt: '2026-12-24T14:03:00',
  loginId: 'planet01',
  userUuid: 'admin-1',
  role: 'ROLE_ADMIN',
  action: 'MEMBER_SUSPEND',
  actionName: '회원 정지',
  target: 'uuid-1',
  reason: '욕설 신고 3회',
  changes: [{ field: '상태', before: '정상 이용 중', after: '이용 정지' }],
  success: true,
  httpStatus: 200,
  errorCode: null,
  method: 'POST',
  path: '/v1/admin/members/uuid-1/suspend',
  ipAddress: '203.0.113.10',
  ...overrides,
});

/** 목록 API. 받은 조건은 requests 에 쌓인다 */
function mockLogs(rows = [activity()], totalElements = rows.length) {
  const requests: Record<string, string>[] = [];
  server.use(
    mock.get(LOGS, ({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams);
      requests.push(params);
      return HttpResponse.json(ok(pageOf(rows, Number(params.page), totalElements)));
    }),
  );
  return requests;
}

const renderPage = (route = '/activity-logs') =>
  renderWithProviders(
    <>
      <ActivityLogPage />
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const rowOf = async (text: string) => within((await screen.findByText(text)).closest('tr')!);
const exportButton = () => screen.findByRole('button', { name: 'CSV 다운로드' });

beforeEach(() => vi.mocked(downloadBlob).mockClear());

describe('활동 기록 목록', () => {
  it('바뀐 값과 사유를 보여 주고, 회원은 상세로 이어 준다', async () => {
    const requests = mockLogs();
    renderPage();
    const row = await rowOf('planet01');
    for (const text of [
      '2026-12-24 14:03',
      '관리자',
      '회원 정지',
      '상태: 정상 이용 중 → 이용 정지',
      '사유: 욕설 신고 3회',
      '성공',
      '203.0.113.10',
    ]) {
      expect(row.getByText(text)).toBeInTheDocument();
    }
    expect(row.getByRole('link', { name: 'uuid-1' })).toHaveAttribute('href', '/members/uuid-1');
    expect(requests).toEqual([{ page: '0', size: '20' }]);
  });

  it('실패한 로그인은 상태와 오류 코드를 보여 주고, 관리자 대상은 링크로 만들지 않는다', async () => {
    mockLogs([
      activity({
        loginId: 'nobody',
        userUuid: null,
        role: null,
        action: 'ADMIN_LOGIN',
        actionName: '관리자 로그인',
        target: 'nobody2',
        reason: null,
        changes: [],
        success: false,
        httpStatus: 400,
        errorCode: 'AUTH-400-03',
        ipAddress: null,
      }),
    ]);
    renderPage();
    const row = await rowOf('nobody');
    expect(row.getByText('실패 400')).toBeInTheDocument();
    expect(row.getByText('AUTH-400-03')).toBeInTheDocument();
    expect(row.queryByRole('link')).not.toBeInTheDocument();
  });

  it('권한 변경은 권한 이름으로 보여 준다', async () => {
    mockLogs([
      activity({
        action: 'ADMIN_ROLE_CHANGE',
        actionName: '관리자 권한 변경',
        changes: [{ field: '권한', before: 'ROLE_MANAGER', after: 'ROLE_ADMIN' }],
      }),
    ]);
    renderPage();
    expect(await screen.findByText('권한: 매니저 → 관리자')).toBeInTheDocument();
  });

  it('검색하면 조건을 보내고, 지우면 처음으로 돌아간다', async () => {
    const requests = mockLogs([activity()], 100);
    const { user } = renderPage('/activity-logs?page=3');
    await screen.findByText('전체 100건');
    await user.type(screen.getByLabelText('관리자 아이디'), 'planet01');
    await user.selectOptions(screen.getByLabelText('한 일'), '회원 정지');
    await user.type(screen.getByLabelText('시작일'), '2026-12-01');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(requests.at(-1)).toEqual({
        loginId: 'planet01',
        action: 'MEMBER_SUSPEND',
        from: '2026-12-01',
        page: '0',
        size: '20',
      }),
    );
    await user.click(screen.getByRole('button', { name: '조건 지우기' }));
    await waitFor(() => expect(requests.at(-1)).toEqual({ page: '0', size: '20' }));
    expect(screen.getByLabelText('관리자 아이디')).toHaveValue('');
  });

  it('시작일이 종료일보다 늦으면 조회하지 않는다', async () => {
    const requests = mockLogs();
    const { user } = renderPage();
    await screen.findByText('전체 1건');
    await user.type(screen.getByLabelText('시작일'), '2026-12-25');
    await user.type(screen.getByLabelText('종료일'), '2026-12-24');
    await user.click(screen.getByRole('button', { name: '검색' }));
    expect(await screen.findByText('시작일이 종료일보다 늦습니다.')).toBeInTheDocument();
    expect(requests).toHaveLength(1);
  });

  it('기록이 없으면 안내하고 다운로드를 막는다', async () => {
    mockLogs([]);
    renderPage();
    expect(await screen.findByText('조건에 맞는 기록이 없습니다.')).toBeInTheDocument();
    expect(await exportButton()).toBeDisabled();
  });

  it('불러오지 못하면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(LOGS, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
          status: 403,
        }),
      ),
    );
    renderPage();
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
  });
});

describe('CSV 다운로드', () => {
  it('지금 목록에 적용된 조건으로 받아 파일로 저장한다', async () => {
    mockLogs([activity()], 100);
    let params: Record<string, string> = {};
    server.use(
      mock.get(`${LOGS}/export`, ({ request }) => {
        params = Object.fromEntries(new URL(request.url).searchParams);
        return new HttpResponse('id\n1', {
          headers: {
            'Content-Type': 'text/csv;charset=UTF-8',
            'Content-Disposition': 'attachment; filename="admin-activity-logs.csv"',
          },
        });
      }),
    );
    const { user } = renderPage('/activity-logs?action=MEMBER_SUSPEND&page=2');
    await screen.findByText('전체 100건');
    await user.click(await exportButton());
    expect(await screen.findByText('CSV 파일을 내려받았습니다.')).toBeInTheDocument();
    expect(params).toEqual({ action: 'MEMBER_SUSPEND' });
    expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'admin-activity-logs.csv');
  });

  it('10,000건을 넘으면 저장하지 않고 서버 문구를 보여 준다', async () => {
    mockLogs();
    const message = '한 번에 10,000건까지 받을 수 있습니다. 기간을 줄여주세요.';
    server.use(
      mock.get(`${LOGS}/export`, () =>
        HttpResponse.json(fail({ code: 'AUTH-400-11', message, displayType: 'ALERT' }), {
          status: 400,
        }),
      ),
    );
    const { user } = renderPage();
    await screen.findByText('전체 1건');
    await user.click(await exportButton());
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(downloadBlob).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: '확인' }));
  });
});
