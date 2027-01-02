import { tokenStore } from '@/shared/auth/tokenStore';
import { screen, waitFor, within } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { fail, ok, accessTokenOf, tokenInfo } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import SurveyStatisticsPage from './SurveyStatisticsPage';

const URL = API('/api/member/v1/admin/statistics/surveys');

const questions = [
  {
    questionId: 1,
    category: 'LEISURE',
    categoryName: '여가와 취미',
    question: '주말은 <b>어떻게</b> 보내고 싶나요?',
    visible: true,
    answers: 1200,
    hidden: false,
    choices: [
      { choiceNo: 1, text: '집에서 쉬기', count: 1200, rate: 100 },
      { choiceNo: 2, text: '여행 가기', count: 0, rate: 0 },
    ],
  },
  {
    questionId: 2,
    category: 'MONEY',
    categoryName: '돈',
    question: '돈은 어떻게 쓰나요?',
    visible: false,
    answers: 4,
    hidden: true,
    choices: [
      { choiceNo: 1, text: '아낀다', count: null, rate: null },
      { choiceNo: 2, text: '쓴다', count: null, rate: null },
    ],
  },
];

/** 설문 통계 API. 요청한 조건이 쌓인다 */
function mockApi(content: object[] = questions) {
  const queries: Record<string, string>[] = [];
  server.use(
    mock.get(URL, ({ request }) => {
      const query = Object.fromEntries(new globalThis.URL(request.url).searchParams);
      queries.push(query);
      return HttpResponse.json(
        ok({
          content,
          page: Number(query.page),
          size: 20,
          totalElements: content.length ? 25 : 0,
          totalPages: content.length ? 2 : 0,
          first: true,
          last: false,
        }),
      );
    }),
  );
  return queries;
}

describe('설문 통계', () => {
  it('보기마다 답변 수와 비율을 보여 주고, HTML 은 글자 그대로 보여 준다', async () => {
    mockApi();
    renderWithProviders(<SurveyStatisticsPage />);
    const card = within(
      await screen.findByRole('region', { name: '주말은 <b>어떻게</b> 보내고 싶나요?' }),
    );
    expect(card.getByText('여가와 취미 · 답변 1,200명')).toBeInTheDocument();
    const choices = card.getAllByRole('listitem');
    expect(choices[0]).toHaveTextContent('집에서 쉬기1,200명 100.0%');
    expect(choices[1]).toHaveTextContent('여행 가기0명 0.0%');
  });

  it('답변한 회원이 적어 가린 문항은 0명으로 보이지 않게 안내만 보여 준다', async () => {
    mockApi();
    renderWithProviders(<SurveyStatisticsPage />);
    const card = within(await screen.findByRole('region', { name: '돈은 어떻게 쓰나요?' }));
    expect(card.getByText('답변이 5개가 되면 볼 수 있어요.')).toBeInTheDocument();
    expect(card.getByText('돈 · 답변 4명')).toBeInTheDocument();
    expect(card.queryByText('0명')).not.toBeInTheDocument();
    expect(card.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('조건과 페이지를 요청에 담고, 조건을 바꾸면 첫 페이지로 간다', async () => {
    const queries = mockApi();
    const { user } = renderWithProviders(<SurveyStatisticsPage />, { route: '/?category=WRONG' });
    await user.click(await screen.findByRole('button', { name: /2/ }));
    await waitFor(() => expect(queries).toEqual([{ page: '0' }, { page: '1' }]));
    await user.selectOptions(screen.getByLabelText('분류'), 'MONEY');
    await user.selectOptions(screen.getByLabelText('공개 여부'), 'false');
    await user.click(screen.getByRole('button', { name: '검색' }));
    await waitFor(() =>
      expect(queries.at(-1)).toEqual({ category: 'MONEY', visible: 'false', page: '0' }),
    );
  });

  it('조건에 맞는 문항이 없으면 안내한다', async () => {
    mockApi([]);
    renderWithProviders(<SurveyStatisticsPage />);
    expect(await screen.findByText('조건에 맞는 문항이 없습니다.')).toBeInTheDocument();
  });

  it('받지 못하면 서버 문구를 보여 주고 다시 시도할 수 있다', async () => {
    server.use(
      mock.get(URL, () =>
        HttpResponse.json(fail({ code: 'COMMON-403-01', message: '접근 권한이 없습니다.' }), {
          status: 403,
        }),
      ),
    );
    const { user } = renderWithProviders(<SurveyStatisticsPage />);
    expect(await screen.findByText('접근 권한이 없습니다.')).toBeInTheDocument();
    mockApi();
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText('돈은 어떻게 쓰나요?')).toBeInTheDocument();
  });
});

describe('주관식 문항의 답', () => {
  const textQuestion = {
    questionId: 3,
    category: 'LIFE',
    categoryName: '살고 싶은 삶',
    question: '어디에서 살고 싶나요?',
    visible: true,
    answers: 7,
    hidden: false,
    type: 'TEXT',
    choices: [],
  };
  const signIn = (role: string) =>
    tokenStore.setTokens({ ...tokenInfo(), accessToken: accessTokenOf(role) });

  it('관리자 이상은 "답변 보기"로 읽는다', async () => {
    signIn('ROLE_ADMIN');
    mockApi([textQuestion]);
    server.use(
      mock.get(`${URL}/3/texts`, () =>
        HttpResponse.json(
          ok({ content: [{ text: '바닷가' }], page: 0, size: 20, totalElements: 1, totalPages: 1 }),
        ),
      ),
    );
    const { user } = renderWithProviders(<SurveyStatisticsPage />);
    await user.click(await screen.findByRole('button', { name: '답변 보기' }));
    expect(await screen.findByText('바닷가')).toBeInTheDocument();
  });

  it('매니저에게는 "답변 보기"가 없다', async () => {
    signIn('ROLE_MANAGER');
    mockApi([textQuestion]);
    renderWithProviders(<SurveyStatisticsPage />);
    await screen.findByRole('region', { name: '어디에서 살고 싶나요?' });
    expect(screen.queryByRole('button', { name: '답변 보기' })).not.toBeInTheDocument();
  });
});
