/**
 * 홈 화면 (`/`, 로그인한 모든 관리자): 할 일(매니저 이상)과 회원 통계 대시보드
 *
 * 가입 추이 기간은 주소(`?days=`)에 남는다.
 */
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/features/auth';
import {
  DEFAULT_STATISTICS_DAYS,
  MemberStatistics,
  SignupTrend,
  toStatisticsDays,
} from '@/features/statistics';
import { TodoCard } from '@/features/todo';
import { useListParams } from '@/shared/hooks/useListParams';

const QUERY_DEFAULTS: { days: number } = { days: DEFAULT_STATISTICS_DAYS };

export default function HomePage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { params, set } = useListParams(QUERY_DEFAULTS);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t('home.welcome', { name: user?.name ?? '' })}</h1>
      <TodoCard />
      <MemberStatistics />
      <SignupTrend days={toStatisticsDays(params.days)} onDaysChange={(days) => set({ days })} />
    </div>
  );
}
