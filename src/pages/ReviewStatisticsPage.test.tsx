import { screen } from '@testing-library/react';
import { http as mock, HttpResponse } from 'msw';
import { ok } from '@/test/msw/fixtures';
import { API } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import ReviewStatisticsPage from './ReviewStatisticsPage';

const STATISTICS = '/api/member/v1/admin/statistics';

it('심사 결과와 친구찾기 회원을 보여 주고, 가린 수는 5명 미만·5건 미만으로 쓴다', async () => {
  server.use(
    mock.get(API(`${STATISTICS}/reviews`), () =>
      HttpResponse.json(
        ok([
          {
            stage: 'SIGNUP',
            approved: 8,
            rejected: null,
            approvalRate: null,
            averageHours: 10.5,
            rejectCategories: [{ code: 'FALSE_INFO', count: 6 }],
            waiting: 9,
            overdue: 0,
          },
        ]),
      ),
    ),
    mock.get(API(`${STATISTICS}/friend`), () =>
      HttpResponse.json(
        ok({
          activeMembers: 30,
          genders: [{ code: 'M', count: null }],
          ageGroups: [{ code: '20S', count: 12 }],
          inactiveEnded: null,
        }),
      ),
    ),
  );
  renderWithProviders(<ReviewStatisticsPage />);
  expect(await screen.findByText('10.5시간')).toBeInTheDocument();
  expect(screen.getByText('거짓 정보 6건')).toBeInTheDocument();
  expect(screen.getByText('5건 미만')).toBeInTheDocument();
  expect(await screen.findByText('남성 5명 미만')).toBeInTheDocument();
  expect(screen.getByText('20대 12명')).toBeInTheDocument();
});
