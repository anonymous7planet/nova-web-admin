import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Route, Routes, useLocation } from 'react-router';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/features/auth';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { report, reviewedReport, sanction } from '@/test/msw/reports';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import ReportDetailPage from './ReportDetailPage';
import ReportListPage from './ReportListPage';

const REPORTS = API('/api/member/v1/admin/reports');

/** 신고 API. 검토하면 상세 응답도 바뀐다. 목록 조건은 queries, 검토 요청은 sent 에 쌓인다 */
function mockApi(initial = report()) {
  let current = initial;
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  server.use(
    mock.get(REPORTS, ({ request }) => {
      queries.push(Object.fromEntries(new URL(request.url).searchParams));
      return HttpResponse.json(
        ok({
          content: [current.summary],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        }),
      );
    }),
    mock.get(`${REPORTS}/:id`, () => HttpResponse.json(ok(current))),
    mock.post(`${REPORTS}/:id/handle`, async ({ request }) => {
      const { body } = (await request.json()) as { body: { accepted: boolean; memo: string } };
      sent.push(['handle', body]);
      current = body.accepted
        ? reviewedReport({ handledMemo: body.memo })
        : report(
            { handledMemo: body.memo, handledByLoginId: 'manager01' },
            { status: 'REJECTED', handledAt: '2026-12-24 11:00:00' },
          );
      return HttpResponse.json(ok(current));
    }),
    mock.post(`${REPORTS}/:id/confirm`, async ({ request }) => {
      const { body } = (await request.json()) as { body: { approved: boolean; memo: string } };
      sent.push(['confirm', body]);
      current = {
        ...current,
        summary: { ...current.summary, status: body.approved ? 'ACCEPTED' : 'RECEIVED' },
        confirmedMemo: body.memo,
        confirmedByLoginId: 'admin01',
        confirmedAt: '2026-12-25 10:00:00',
        sanction: body.approved ? sanction() : null,
      };
      return HttpResponse.json(ok(current));
    }),
  );
  return {
    queries,
    sent,
    set: (next: typeof initial) => {
      current = next;
    },
  };
}

/** 지금 주소의 조건 */
function Search() {
  return <output data-testid="search">{useLocation().search}</output>;
}

const renderPage = (route: string) =>
  renderWithProviders(
    <>
      <Routes>
        <Route path="/reports" element={<ReportListPage />} />
        <Route path="/reports/:reportId" element={<ReportDetailPage />} />
      </Routes>
      <DialogHost />
      <Toaster />
      <Search />
    </>,
    { route },
  );

const inDialog = () => within(screen.getByRole('dialog'));

const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

const conflict = (code: string, message: string, status = 409) =>
  HttpResponse.json(fail({ code, message, displayType: 'ALERT' }), { status });

// 매니저도 조회와 1차 검토를 할 수 있다
beforeEach(() => signInAs('ROLE_MANAGER'));

describe('신고 목록', () => {
  it('건수를 50건으로 바꾸면 1쪽부터 그 건수로 요청하고, 20건이 기본이다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/reports?page=1');
    const select = await screen.findByRole('combobox', { name: '한 쪽에 볼 건수' });
    expect(select).toHaveValue('20');
    await waitFor(() => expect(queries.at(-1)).toEqual({ page: '1' }));
    await user.selectOptions(select, '50');
    await waitFor(() => expect(queries.at(-1)).toMatchObject({ size: '50' }));
    expect(queries.at(-1)).toMatchObject({ page: '0' });
  });

  it('닉네임·이름으로 찾고, 이름은 주소에 남기지 않는다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/reports');
    await user.type(await screen.findByLabelText('신고당한 회원 닉네임'), '달빛');
    await user.type(screen.getByLabelText('신고당한 회원 이름'), ' 홍길동 ');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(queries.at(-1)).toEqual({ page: '0', nickname: '달빛', name: '홍길동' }),
    );
    const search = new URLSearchParams(screen.getByTestId('search').textContent!);
    expect(search.get('nickname')).toBe('달빛');
    expect(search.has('name')).toBe(false);
    expect(screen.getByLabelText('신고당한 회원 이름')).toHaveValue('홍길동');

    await user.click(screen.getByRole('button', { name: '조건 지우기' }));
    await waitFor(() => expect(screen.getByLabelText('신고당한 회원 이름')).toHaveValue(''));
  });

  it('신고를 보여 주고, 조건을 요청에 담는다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/reports?status=WRONG');
    const row = within((await screen.findByText('별빛여행자')).closest('tr')!);
    expect(row.getByText('접수')).toBeInTheDocument();
    expect(row.getByText('3회')).toBeInTheDocument();
    expect(row.getByText('달토끼')).toBeInTheDocument();
    expect(row.getByRole('link', { name: '욕설·비속어' })).toHaveAttribute('href', '/reports/7');

    // 상태는 검색 칸이 아니라 탭에서 고른다
    expect(screen.queryByRole('combobox', { name: '상태' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /^접수/ }));
    await waitFor(() => expect(queries).toHaveLength(2));
    await user.selectOptions(screen.getByLabelText('신고 사유'), 'ABUSE');
    await user.type(screen.getByLabelText('신고당한 회원 UUID'), ' uuid-bad ');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(queries).toEqual([
        { page: '0' },
        { page: '0', status: 'RECEIVED' },
        { page: '0', status: 'RECEIVED', reasonCode: 'ABUSE', reportedUserUuid: 'uuid-bad' },
      ]),
    );
  });

  it('링크가 아닌 칸을 눌러도 상세로 간다', async () => {
    mockApi();
    const { user } = renderPage('/reports');
    await user.click(await screen.findByText('달토끼'));
    expect(await screen.findByText('채팅에서 <b>욕설</b> & 비방')).toBeInTheDocument();
  });
});

describe('신고 상세', () => {
  it('HTML 을 글자 그대로 보여 주고, 회원 상세와 같은 회원의 신고로 갈 수 있다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/reports/7');
    expect(await screen.findByText('채팅에서 <b>욕설</b> & 비방')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '신고당한 회원 회원 상세' })).toHaveAttribute(
      'href',
      '/members/uuid-bad',
    );
    expect(screen.getByText('최근 2년 2점')).toBeInTheDocument();
    expect(screen.getByText('첨부한 파일이 없습니다.')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: '이 회원이 받은 신고 모두 보기' }));
    await waitFor(() => expect(queries).toEqual([{ page: '0', reportedUserUuid: 'uuid-bad' }]));
  });

  it('확정한 신고는 두 번의 검토 내용과 받은 제재를 보여 주고, 더 처리할 수 없다', async () => {
    signInAs('ROLE_ADMIN');
    const confirmed = reviewedReport({
      confirmedMemo: '증거 확인함',
      confirmedByLoginId: 'admin01',
      confirmedAt: '2026-12-25 10:00:00',
      sanction: sanction({ cancelledAt: '2026-12-26 10:00:00' }),
    });
    mockApi({
      ...confirmed,
      description: null,
      summary: { ...confirmed.summary, status: 'ACCEPTED' },
    });
    renderPage('/reports/7');
    expect(await screen.findByText('적은 내용이 없습니다.')).toBeInTheDocument();
    expect(screen.getByText('욕설 <i>3회</i> 확인')).toBeInTheDocument();
    expect(screen.getByText('증거 확인함')).toBeInTheDocument();
    expect(screen.getByText('기간 정지 (취소됨)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '이 회원의 제재 보기' })).toHaveAttribute(
      'href',
      '/sanctions?userUuid=uuid-bad',
    );
    // 이름 보기 말고는 처리 버튼이 없다
    expect(screen.queryByRole('button', { name: /^(?!.*이름 보기)/ })).not.toBeInTheDocument();
  });

  it('보관 기간이 지나 증거를 지웠으면 안내하고, 처리 결과와 회원은 그대로 보여 준다', async () => {
    mockApi(
      report(
        {
          description: null,
          handledMemo: '증거 부족',
          handledByLoginId: 'manager01',
          evidencePurgedAt: '2028-12-25 05:10:00',
        },
        { status: 'REJECTED', handledAt: '2026-12-24 11:00:00' },
      ),
    );
    renderPage('/reports/7');
    // 신고 내용 자리와 증거 파일·대화 자리
    expect(await screen.findAllByText('보관 기간이 지나 삭제됨 (2028-12-25 05:10)')).toHaveLength(
      2,
    );
    expect(screen.queryByText('적은 내용이 없습니다.')).not.toBeInTheDocument();
    expect(screen.queryByText('첨부한 파일이 없습니다.')).not.toBeInTheDocument();
    expect(screen.getByText('증거 부족')).toBeInTheDocument();
    expect(screen.getByText('별빛여행자 (홍*동)')).toBeInTheDocument();
  });

  it('없는 번호면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(`${REPORTS}/:id`, () =>
        HttpResponse.json(fail({ code: 'MEMBER-404-03', message: '존재하지 않는 신고입니다.' }), {
          status: 404,
        }),
      ),
    );
    renderPage('/reports/999');
    expect(await screen.findByText('존재하지 않는 신고입니다.')).toBeInTheDocument();
  });
});

describe('증거 파일', () => {
  const FILES = [
    { fileId: 1, fileName: '대화.png', image: true, size: 204800, url: '/api/files/1' },
    { fileId: 2, fileName: '녹음.mp3', image: false, size: 1536, url: '/api/files/2' },
  ];

  it('이미지만 미리 받아 보여 주고, 다운로드할 때 이미지를 다시 받지 않는다', async () => {
    const requested: unknown[] = [];
    server.use(
      mock.get(API('/api/files/:id'), ({ request, params }) => {
        requested.push([params.id, request.headers.get('authorization')?.startsWith('Bearer ')]);
        return new HttpResponse('file');
      }),
    );
    const saved: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      saved.push(this.download);
    });
    mockApi(report({ files: FILES }));
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '대화.png 크게 보기' }));
    expect(inDialog().getByRole('img', { name: '대화.png' })).toHaveAttribute(
      'src',
      expect.stringMatching(/^blob:/),
    );
    await user.keyboard('{Escape}');
    expect(screen.getByText('200 KB')).toBeInTheDocument();
    expect(requested).toEqual([['1', true]]);

    await user.click(screen.getByRole('button', { name: '대화.png 다운로드' }));
    await waitFor(() => expect(saved).toEqual(['대화.png']));
    await user.click(screen.getByRole('button', { name: '녹음.mp3 다운로드' }));
    await waitFor(() => expect(saved).toEqual(['대화.png', '녹음.mp3']));
    expect(requested).toEqual([
      ['1', true],
      ['2', true],
    ]);
    click.mockRestore();
  });

  it('이미지를 받지 못하면 안내한다', async () => {
    server.use(
      mock.get(API('/api/files/:id'), () =>
        conflict('MEMBER-404-04', '존재하지 않는 파일입니다.', 404),
      ),
    );
    mockApi(report({ files: FILES }));
    renderPage('/reports/7');
    expect(await screen.findByText('이미지를 불러오지 못했습니다.')).toBeInTheDocument();
  });
});

describe('1차 검토', () => {
  it('위반: 판단 근거와 기타 점수를 적어야 2차 확인으로 넘긴다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '위반' }));
    const submit = () => user.click(inDialog().getByRole('button', { name: '2차 확인 요청' }));
    // 신고 사유로 채워져 있고, 점수는 기타일 때만 고른다
    expect(inDialog().getByLabelText(/^위반 항목/)).toHaveValue('ABUSE');
    expect(inDialog().queryByLabelText(/^점수/)).not.toBeInTheDocument();
    await user.selectOptions(inDialog().getByLabelText(/^위반 항목/), 'OTHER');
    await submit();
    expect(await inDialog().findAllByRole('alert')).toHaveLength(2);
    expect(sent).toHaveLength(0);

    await user.selectOptions(inDialog().getByLabelText(/^점수/), '3');
    await user.type(inDialog().getByLabelText(/^판단 근거/), '대화 확인함');
    await submit();
    expect(await screen.findByText(/^위반으로 판단했습니다/)).toBeInTheDocument();
    expect(await screen.findByText('관리자의 2차 확인을 기다리고 있습니다.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '확정' })).not.toBeInTheDocument();
    expect(sent).toEqual([
      [
        'handle',
        {
          accepted: true,
          memo: '대화 확인함',
          violationCode: 'OTHER',
          points: 3,
          sameIncidentReportId: null,
        },
      ],
    ]);
  });

  it('같은 사건으로 묶을 수 없는 번호면 그 입력칸에 서버 문구를 보여 준다', async () => {
    mockApi();
    const message = '같은 회원의 확정된 신고만 같은 사건으로 묶을 수 있습니다.';
    server.use(mock.post(`${REPORTS}/:id/handle`, () => conflict('MEMBER-400-19', message, 400)));
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '위반' }));
    await user.type(inDialog().getByLabelText(/^같은 사건/), '999');
    await user.type(inDialog().getByLabelText(/^판단 근거/), '확인함');
    await user.click(inDialog().getByRole('button', { name: '2차 확인 요청' }));
    expect(await inDialog().findByText(message)).toBeInTheDocument();
    expect(inDialog().getByLabelText(/^같은 사건/)).toHaveFocus();
  });

  it('기각: 이유를 적어야 하고, 기각하면 끝난다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '기각' }));
    await user.type(inDialog().getByLabelText(/^기각 이유/), '  ');
    await user.click(inDialog().getByRole('button', { name: '기각' }));
    expect(await screen.findByText('필수 입력 항목입니다.')).toBeInTheDocument();
    await user.type(inDialog().getByLabelText(/^기각 이유/), '근거 없음');
    await user.click(inDialog().getByRole('button', { name: '기각' }));
    expect(await screen.findByText('신고를 기각했습니다.')).toBeInTheDocument();
    expect(await screen.findByText('근거 없음')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '기각' })).not.toBeInTheDocument();
    expect(sent).toEqual([
      [
        'handle',
        {
          accepted: false,
          memo: '근거 없음',
          violationCode: null,
          points: null,
          sameIncidentReportId: null,
        },
      ],
    ]);
  });

  it('다른 관리자가 먼저 처리했으면 서버 문구를 알리고 그 결과를 보여 준다', async () => {
    const api = mockApi();
    server.use(
      mock.post(`${REPORTS}/:id/handle`, () => {
        api.set(reviewedReport({ handledMemo: '먼저 처리함' }));
        return conflict('MEMBER-409-03', '이미 처리한 신고입니다.');
      }),
    );
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '기각' }));
    fireEvent.change(inDialog().getByLabelText(/^기각 이유/), { target: { value: '기각함' } });
    await user.click(inDialog().getByRole('button', { name: '기각' }));
    expect(await screen.findByText('이미 처리한 신고입니다.')).toBeInTheDocument();
    expect(await screen.findByText('먼저 처리함')).toBeInTheDocument();
    expect(screen.queryByLabelText(/^기각 이유/)).not.toBeInTheDocument();
    // 알림창은 전역이라 닫지 않으면 다음 테스트에 남는다
    await user.click(screen.getByRole('button', { name: '확인' }));
  });
});

describe('2차 확인', () => {
  beforeEach(() => signInAs('ROLE_ADMIN'));
  afterEach(() => useAuthStore.setState({ user: null }));

  it('확정: 바뀔 점수를 알리고, 확정하면 받은 제재를 보여 준다', async () => {
    const { sent } = mockApi(reviewedReport());
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '확정' }));
    expect(inDialog().getByText(/2점에서 3점이 되고/)).toBeInTheDocument();
    await user.type(inDialog().getByLabelText(/^확인 의견/), '증거 확인함');
    await user.click(inDialog().getByRole('button', { name: '확정' }));
    expect(await screen.findByText('신고를 확정했습니다.')).toBeInTheDocument();
    expect(await screen.findByText('기간 정지')).toBeInTheDocument();
    expect(sent).toEqual([['confirm', { approved: true, memo: '증거 확인함' }]]);
  });

  it('확정: 심각한 위반으로 표시하면 결과 안내가 바뀌고 serious 를 보낸다', async () => {
    const { sent } = mockApi(reviewedReport());
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '확정' }));
    await user.click(inDialog().getByRole('checkbox', { name: /심각한 위반/ }));
    expect(inDialog().getByText(/최고관리자가 영구 정지를 결정/)).toBeInTheDocument();
    await user.type(inDialog().getByLabelText(/^확인 의견/), '협박 확인');
    await user.click(inDialog().getByRole('button', { name: '확정' }));
    expect(await screen.findByText('신고를 확정했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['confirm', { approved: true, memo: '협박 확인', serious: true }]]);
  });

  it('돌려보내기: 접수로 돌아가 이유와 함께 다시 검토한다', async () => {
    const { sent } = mockApi(reviewedReport());
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '돌려보내기' }));
    await user.type(inDialog().getByLabelText(/^돌려보내는 이유/), '증거 부족');
    await user.click(inDialog().getByRole('button', { name: '돌려보내기' }));
    expect(await screen.findByText(/^2차 확인에서 돌려보낸 신고입니다/)).toBeInTheDocument();
    expect(screen.getByText('증거 부족')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '위반' })).toBeInTheDocument();
    expect(sent).toEqual([['confirm', { approved: false, memo: '증거 부족' }]]);
  });

  it('같은 사건으로 묶은 신고는 점수를 더하지 않는다고 알린다', async () => {
    mockApi(reviewedReport({ violationPoints: 0, sameIncidentReportId: 5 }));
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '확정' }));
    expect(inDialog().getByText(/^같은 사건으로 묶은 신고라서/)).toBeInTheDocument();
  });

  it('1차 검토한 사람에게는 버튼 대신 이유를 보여 준다', async () => {
    useAuthStore.setState({ user: { loginId: 'Manager01', name: '홍길동' } });
    mockApi(reviewedReport());
    renderPage('/reports/7');
    expect(await screen.findByText(/^직접 1차 검토한 신고라서/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '확정' })).not.toBeInTheDocument();
  });
});

describe('신고된 대화', () => {
  const messages = [
    { messageId: 1, fromReported: true, content: '<b>욕설</b> & 비방', imageUrl: null },
    {
      messageId: 2,
      fromReported: false,
      content: null,
      imageUrl: '/api/member/v1/admin/reports/7/messages/2/image',
    },
  ].map((message) => ({ ...message, sentAt: '2026-12-25 10:00:00' }));

  /** 대화 API. 부른 순서가 쌓인다 */
  function mockChat(image = () => new HttpResponse('jpg')) {
    mockApi(report({ chatMessageCount: 2 }));
    const calls: string[] = [];
    server.use(
      mock.get(`${REPORTS}/7/messages`, () => {
        calls.push('messages');
        return HttpResponse.json(ok(messages));
      }),
      mock.get(`${REPORTS}/7/messages/2/image`, () => {
        calls.push('image');
        return image();
      }),
    );
    return calls;
  }

  it('버튼을 눌렀을 때만 대화와 사진을 받고, HTML 을 글자 그대로 보여 준다', async () => {
    const calls = mockChat();
    const { user } = renderPage('/reports/7');
    const show = await screen.findByRole('button', { name: '대화 보기 (2개)' });
    expect(calls).toEqual([]);

    await user.click(show);
    expect(await screen.findByText('<b>욕설</b> & 비방')).toBeInTheDocument();
    expect(screen.getByText(/별빛여행자 \(신고당한 회원\)/)).toBeInTheDocument();
    expect(screen.getByText(/달토끼 \(신고한 회원\)/)).toBeInTheDocument();
    expect(calls).toEqual(['messages']);

    await user.click(screen.getByRole('button', { name: /사진 보기/ }));
    expect(await screen.findByRole('button', { name: /사진 크게 보기/ })).toBeInTheDocument();
    expect(calls).toEqual(['messages', 'image']);
  });

  it('사진이 없으면 안내한다', async () => {
    mockChat(() => HttpResponse.json(fail({ code: 'MEMBER-404-08' }), { status: 404 }));
    const { user } = renderPage('/reports/7');
    await user.click(await screen.findByRole('button', { name: '대화 보기 (2개)' }));
    await user.click(await screen.findByRole('button', { name: /사진 보기/ }));
    expect(await screen.findByText('이미지를 불러오지 못했습니다.')).toBeInTheDocument();
  });

  it('대화한 적이 없으면 보이지 않는다', async () => {
    mockApi();
    renderPage('/reports/7');
    await screen.findByText('증거 파일');
    expect(screen.queryByText('신고된 대화')).not.toBeInTheDocument();
  });
});

describe('개인정보가 삭제된 탈퇴 회원의 신고', () => {
  const purged = {
    userUuid: 'uuid-bad',
    nickname: null,
    name: null,
    status: 'WITHDRAWN' as const,
    reportCount: 3,
  };

  it('목록과 상세에 닉네임 대신 "(삭제된 회원)" 을 보여 준다', async () => {
    mockApi(report({}, { reported: purged }));
    const { unmount } = renderPage('/reports');
    expect(await screen.findByRole('cell', { name: '(삭제된 회원)' })).toBeInTheDocument();
    unmount();

    renderPage('/reports/7');
    const member = await screen.findByRole('region', { name: '신고당한 회원' });
    expect(member).toHaveTextContent('닉네임(삭제된 회원)');
  });
});

it('이유를 적고 "이름 보기"를 누르면 가린 이름 대신 전체 이름을 보여 준다', async () => {
  mockApi(report());
  const sent: unknown[] = [];
  server.use(
    mock.post(API('/api/member/v1/admin/members/uuid-bad/name'), async ({ request }) => {
      sent.push(((await request.json()) as { body: unknown }).body);
      return HttpResponse.json(ok({ name: '홍길동' }));
    }),
  );
  const { user } = renderPage('/reports/7');
  expect(await screen.findByText('별빛여행자 (홍*동)')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: '별빛여행자 이름 보기' }));
  await user.type(screen.getByLabelText(/^이름을 보는 이유/), '본인 확인');
  await user.click(
    within(screen.getByRole('dialog', { name: '이름 보기' })).getByRole('button', {
      name: '이름 보기',
    }),
  );
  expect(await screen.findByText('별빛여행자 (홍길동)')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '별빛여행자 이름 보기' })).not.toBeInTheDocument();
  expect(screen.getByText('달토끼 (김*수)')).toBeInTheDocument();
  expect(sent).toEqual([{ reason: '본인 확인' }]);
});
