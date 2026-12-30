/**
 * 홈 화면 (`/`, 로그인한 모든 관리자): 할 일(매니저 이상)과 회원 통계 대시보드
 *
 * 가입 추이 기간은 주소(`?days=`)에 남는다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/features/auth';
import {
  DEFAULT_STATISTICS_DAYS,
  MemberStatistics,
  SignupTrend,
  toStatisticsDays,
} from '@/features/statistics';
import { TodoCard } from '@/features/todo';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { useListParams } from '@/shared/hooks/useListParams';

const QUERY_DEFAULTS: { days: number } = { days: DEFAULT_STATISTICS_DAYS };

export default function HomePage() {
  const { t } = useTranslation();
  const f = useFormatter();
  const [today] = useState(() => new Date());
  const user = useAuthStore((s) => s.user);
  const { params, set } = useListParams(QUERY_DEFAULTS);

  return (
    <div className="flex flex-col gap-5">
      <header className="rounded-2xl bg-linear-to-br from-primary to-primary/70 px-5 py-6 text-primary-foreground shadow-sm md:px-8">
        <p className="text-sm opacity-80">{f.date(today, 'YYYY.MM.DD')}</p>
        <h1 className="mt-1 text-2xl font-bold">{t('home.welcome', { name: user?.name ?? '' })}</h1>
      </header>
      <MemberStatistics>
        {/* 좁은 화면은 할 일이 그래프보다 먼저, 넓은 화면은 그래프 오른쪽에 둔다. 분석가는 할 일이 없어 그래프가 넓어진다 */}
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
          <div className="empty:hidden xl:order-2 xl:w-80 xl:shrink-0">
            <TodoCard />
          </div>
          <div className="min-w-0 flex-1">
            <SignupTrend
              days={toStatisticsDays(params.days)}
              onDaysChange={(days) => set({ days })}
            />
          </div>
        </div>
      </MemberStatistics>
    </div>
  );
}
