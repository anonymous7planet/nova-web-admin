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
  ApprovalStatusCard,
  MemberStatistics,
  MemberTypeStatus,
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
      <MemberStatistics
        header={
          <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h1 className="text-xl font-bold md:text-2xl">
              {t('home.welcome', { name: user?.name ?? '' })}
            </h1>
            <p className="text-sm text-white/60 tabular-nums">{f.date(today, 'YYYY.MM.DD')}</p>
          </header>
        }
      >
        {/* 할 일은 숫자 띠 바로 아래에 전체 폭으로 둔다. 분석가는 할 일이 없어 그래프가 바로 온다 */}
        <div className="flex flex-col gap-5">
          <TodoCard />
          <MemberTypeStatus />
          <ApprovalStatusCard />
          <SignupTrend
            days={toStatisticsDays(params.days)}
            onDaysChange={(days) => set({ days })}
          />
        </div>
      </MemberStatistics>
    </div>
  );
}
