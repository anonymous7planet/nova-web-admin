import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { tokenStore } from '@/shared/auth/tokenStore';
import { DialogHost } from '@/shared/ui/dialog/DialogHost';
import { dialog } from '@/shared/ui/dialog/dialogStore';
import { accessTokenOf, fail, ok, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import SurveyQuestionCreatePage from './SurveyQuestionCreatePage';
import SurveyQuestionDetailPage from './SurveyQuestionDetailPage';
import SurveyQuestionEditPage from './SurveyQuestionEditPage';
import SurveyQuestionListPage from './SurveyQuestionListPage';

const QUESTIONS = API('/api/member/v1/admin/survey-questions');

const values = {
  category: 'MONEY',
  question: '돈은 <b>어떻게</b> 쓰나요?',
  questionEn: 'How do you spend?',
  questionJa: 'お金',
  questionZh: '花钱',
  type: 'CHOICE',
  choices: [
    { text: '아낀다', textEn: 'Save', textJa: '節約', textZh: '节省' },
    { text: '쓴다', textEn: 'Spend', textJa: '使う', textZh: '花' },
  ],
};
const HIDDEN = {
  ...values,
  questionId: 7,
  categoryName: '돈',
  sortOrder: 10,
  importance: 2,
  compare: 'SAME',
  visible: false,
  answered: false,
};

/** 설문 문항 API. 목록 조건은 queries, 바꾸는 요청은 sent 에 쌓인다 */
function mockApi(overrides: Partial<typeof HIDDEN> = {}) {
  const current = { ...HIDDEN, ...overrides };
  const queries: Record<string, string>[] = [];
  const sent: unknown[] = [];
  const bodyOf = async (request: Request) => ((await request.json()) as { body: object }).body;
  server.use(
    mock.get(QUESTIONS, ({ request }) => {
      queries.push(Object.fromEntries(new URL(request.url).searchParams));
      return HttpResponse.json(
        ok({
          content: [current],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        }),
      );
    }),
    mock.get(`${QUESTIONS}/:id`, () => HttpResponse.json(ok(current))),
    mock.post(QUESTIONS, async ({ request }) => {
      sent.push(['create', await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${QUESTIONS}/:id`, async ({ request, params }) => {
      sent.push(['update', params.id, await bodyOf(request)]);
      return HttpResponse.json(ok(current));
    }),
    mock.put(`${QUESTIONS}/:id/:setting`, async ({ request, params }) => {
      const body = await bodyOf(request);
      sent.push([params.setting, params.id, body]);
      return HttpResponse.json(ok(Object.assign(current, body)));
    }),
  );
  return { queries, sent, current };
}

const signInAs = (role: string) =>
  tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

const renderPage = (route: string) =>
  renderWithProviders(
    <>
      <Routes>
        <Route path="/survey-questions" element={<SurveyQuestionListPage />} />
        <Route path="/survey-questions/new" element={<SurveyQuestionCreatePage />} />
        <Route path="/survey-questions/:questionId" element={<SurveyQuestionDetailPage />} />
        <Route path="/survey-questions/:questionId/edit" element={<SurveyQuestionEditPage />} />
      </Routes>
      <DialogHost />
      <Toaster />
    </>,
    { route },
  );

const inDialog = () => within(screen.getByRole('dialog'));
const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const LOCKED = /답변한 회원이 있어 수정할 수 없습니다/;

beforeEach(() => signInAs('ROLE_ADMIN'));
afterEach(() => act(() => dialog.closeAll()));

describe('설문 문항 목록', () => {
  it('HTML 을 글자 그대로 보여 주고, 조건을 요청에 담는다', async () => {
    const { queries } = mockApi();
    const { user } = renderPage('/survey-questions?category=WRONG');
    const row = within((await screen.findByText('돈은 <b>어떻게</b> 쓰나요?')).closest('tr')!);
    for (const text of ['10', '숨김', '돈', '2 (보통)', '같은 보기', '없음']) {
      expect(row.getByText(text)).toBeInTheDocument();
    }
    await user.selectOptions(screen.getByLabelText('분류'), '결혼관');
    await user.selectOptions(screen.getByLabelText('공개 여부'), '공개');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(queries).toEqual([
        { page: '0' },
        { page: '0', category: 'MARRIAGE', visible: 'true' },
      ]),
    );
  });

  it('목록에서 순서를 바꾸면 다시 조회한다', async () => {
    const { queries, sent } = mockApi();
    const { user } = renderPage('/survey-questions');
    await user.click(await screen.findByRole('button', { name: /순서 변경$/ }));
    expect(inDialog().getByRole('button', { name: '저장' })).toBeDisabled();
    fill('순서*', '1000000');
    await user.click(inDialog().getByRole('button', { name: '저장' }));
    expect(await screen.findByText('999999 이하로 입력해 주세요.')).toBeInTheDocument();
    expect(sent).toHaveLength(0);
    fill('순서*', '15');
    await user.click(inDialog().getByRole('button', { name: '저장' }));
    expect(await screen.findByText('순서를 바꿨습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['order', '7', { sortOrder: 15 }]]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(queries).toHaveLength(2));
  });

  it('매니저에게는 바꾸는 버튼이 없다', async () => {
    signInAs('ROLE_MANAGER');
    mockApi({ answered: true });
    const { user } = renderPage('/survey-questions');
    const link = await screen.findByRole('link', { name: '돈은 <b>어떻게</b> 쓰나요?' });
    const edits = /(등록|수정|변경|공개)$/;
    expect(screen.queryByRole('link', { name: edits })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: edits })).not.toBeInTheDocument();
    await user.click(link);
    expect(await screen.findByText('기본 설정')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: edits })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: edits })).not.toBeInTheDocument();
    expect(screen.queryByText(LOCKED)).not.toBeInTheDocument();
  });
});

describe('설문 문항 상세', () => {
  it('언어별 질문과 보기를 보여 주고, 확인한 뒤 공개한다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/survey-questions/7');
    const table = within(await screen.findByRole('table', { name: '언어별 내용' }));
    for (const text of ['How do you spend?', '아낀다', '節約', 'Spend']) {
      expect(table.getByText(text)).toBeInTheDocument();
    }
    await user.click(screen.getByRole('button', { name: /공개$/ }));
    await user.click(inDialog().getByRole('button', { name: '공개' }));
    expect(await screen.findByText('공개했습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['visibility', '7', { visible: true }]]);
  });

  it('매칭 설정은 두 값을 함께 보내고, 가까운 보기를 쓸 때를 안내한다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/survey-questions/7');
    await user.click(await screen.findByRole('button', { name: '매칭 설정 변경' }));
    expect(inDialog().getByText(/보기에 순서가 있는 문항에만/)).toBeInTheDocument();
    expect(inDialog().getByRole('button', { name: '저장' })).toBeDisabled();
    await user.click(inDialog().getByLabelText('3 (높음)'));
    await user.click(inDialog().getByLabelText('가까운 보기일수록 맞음'));
    await user.click(inDialog().getByRole('button', { name: '저장' }));
    expect(await screen.findByText('매칭 설정을 바꿨습니다.')).toBeInTheDocument();
    expect(sent).toEqual([['matching', '7', { importance: 3, compare: 'CLOSE' }]]);
    expect(await screen.findByText('3 (높음)')).toBeInTheDocument();
  });

  it('답변한 회원이 있으면 수정만 막고 이유를 보여 준다', async () => {
    mockApi({ answered: true });
    renderPage('/survey-questions/7');
    expect(await screen.findByText(LOCKED)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '수정' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '수정' })).toBeDisabled();
    for (const name of [/순서 변경$/, /매칭 설정 변경$/, /공개$/]) {
      expect(screen.getByRole('button', { name })).toBeEnabled();
    }
  });

  it('없는 번호면 서버 문구를 보여 준다', async () => {
    server.use(
      mock.get(`${QUESTIONS}/:id`, () =>
        HttpResponse.json(fail({ code: 'MEMBER-404-12', message: '없는 문항입니다.' }), {
          status: 404,
        }),
      ),
    );
    renderPage('/survey-questions/999');
    expect(await screen.findByText('없는 문항입니다.')).toBeInTheDocument();
  });
});

describe('설문 문항 등록·수정', () => {
  it('보기는 2~4개까지 넣고 지울 수 있고, 필수 항목을 채워야 등록한다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/survey-questions/new');
    await user.click(screen.getByRole('button', { name: '등록' }));
    // 질문 4칸 + 보기 2개의 4개 언어
    expect(await screen.findAllByText('필수 입력 항목입니다.')).toHaveLength(12);
    expect(screen.queryByRole('button', { name: '보기 1 삭제' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '보기 추가' }));
    await user.click(screen.getByRole('button', { name: '보기 추가' }));
    expect(screen.queryByRole('button', { name: '보기 추가' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('한국어 보기 4*')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '보기 4 삭제' }));

    await user.selectOptions(screen.getByLabelText('분류*'), '연애');
    fill('한국어 질문*', '질문');
    fill('영어 질문*', 'Q');
    fill('일본어 질문*', 'J');
    fill('중국어 질문*', 'Z');
    ['가', '나', '가'].forEach((text, i) => {
      fill(`한국어 보기 ${i + 1}*`, text);
      fill(`영어 보기 ${i + 1}*`, `E${i}`);
      fill(`일본어 보기 ${i + 1}*`, `J${i}`);
      fill(`중국어 보기 ${i + 1}*`, `Z${i}`);
    });
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(await screen.findByText('같은 보기가 있습니다.')).toBeInTheDocument();
    expect(sent).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '보기 1 삭제' }));
    await user.click(screen.getByRole('button', { name: '등록' }));
    expect(
      await screen.findByText('숨긴 상태로 등록했습니다. 확인한 뒤 공개해 주세요.'),
    ).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /공개$/ })).toBeInTheDocument();
    expect(sent).toEqual([
      [
        'create',
        {
          category: 'DATING',
          question: '질문',
          questionEn: 'Q',
          type: 'CHOICE',
          questionJa: 'J',
          questionZh: 'Z',
          content: null,
          contentEn: null,
          contentJa: null,
          contentZh: null,
          choices: [
            { text: '나', textEn: 'E1', textJa: 'J1', textZh: 'Z1' },
            { text: '가', textEn: 'E2', textJa: 'J2', textZh: 'Z2' },
          ],
        },
      ],
    ]);
  });

  it('주관식은 보기 없이 등록한다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/survey-questions/new');
    await user.selectOptions(screen.getByLabelText('분류*'), '연애');
    await user.selectOptions(screen.getByLabelText('유형*'), '주관식');
    expect(screen.queryByLabelText('한국어 보기 1*')).not.toBeInTheDocument();
    expect(screen.getByText('200자까지 글로 답합니다.')).toBeInTheDocument();
    for (const language of ['한국어', '영어', '일본어', '중국어']) {
      fill(`${language} 질문*`, language);
    }
    await user.click(screen.getByRole('button', { name: '등록' }));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toEqual(['create', expect.objectContaining({ type: 'TEXT', choices: [] })]);
  });

  it('수정은 바꾸지 않은 값까지 모두 보내고 상세로 돌아간다', async () => {
    const { sent } = mockApi();
    const { user } = renderPage('/survey-questions/7/edit');
    expect(await screen.findByLabelText('한국어 보기 1*')).toHaveValue('아낀다');
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
    fill('영어 질문*', 'New');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('수정했습니다.')).toBeInTheDocument();
    expect(await screen.findByText('기본 설정')).toBeInTheDocument();
    expect(sent).toEqual([
      [
        'update',
        '7',
        {
          ...values,
          questionEn: 'New',
          content: null,
          contentEn: null,
          contentJa: null,
          contentZh: null,
        },
      ],
    ]);
  });

  it('서버가 알려 준 보기 오류를 그 칸에 보여 주고 입력한 값을 지킨다', async () => {
    mockApi();
    server.use(
      mock.put(`${QUESTIONS}/:id`, () =>
        HttpResponse.json(
          fail({
            code: 'COMMON-400-01',
            violations: [{ field: 'body.choices[1].text', message: '특수 문자는 쓸 수 없습니다.' }],
          }),
          { status: 400 },
        ),
      ),
    );
    const { user } = renderPage('/survey-questions/7/edit');
    await screen.findByLabelText('한국어 보기 2*');
    fill('한국어 보기 2*', '펑펑');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('특수 문자는 쓸 수 없습니다.')).toBeInTheDocument();
    expect(screen.getByLabelText('한국어 보기 2*')).toHaveValue('펑펑');
    expect(screen.getByLabelText('한국어 보기 2*')).toBeInvalid();
  });

  it('입력하는 사이 회원이 답변했으면 폼 대신 이유를 보여 준다', async () => {
    const { current } = mockApi();
    server.use(
      mock.put(`${QUESTIONS}/:id`, () => {
        current.answered = true;
        return HttpResponse.json(
          fail({ code: 'MEMBER-409-15', message: '답변한 회원이 있습니다.' }),
          { status: 409 },
        );
      }),
    );
    const { user } = renderPage('/survey-questions/7/edit');
    await screen.findByLabelText('영어 질문*');
    fill('영어 질문*', 'New');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('답변한 회원이 있습니다.')).toBeInTheDocument();
    expect(await screen.findByText(LOCKED)).toBeInTheDocument();
    expect(screen.queryByLabelText('영어 질문*')).not.toBeInTheDocument();
  });
});
