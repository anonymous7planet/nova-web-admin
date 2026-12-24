/**
 * 일별 가입 추이 카드 (막대그래프 + 표)
 *
 * 막대 위에 마우스를 올리거나 누르면 날짜와 가입자 수가 보인다. 같은 값은 "표로 보기" 에도 있다.
 *
 * @example <SignupTrend days={days} onDaysChange={setDays} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import { DataTable } from '@/shared/ui/DataTable';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Select } from '@/shared/ui/Select';
import { Skeleton, SkeletonArea } from '@/shared/ui/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useDailySignups } from '../hooks/useStatistics';
import {
  axisTicks,
  labelIndexes,
  SIGNUP_DAYS,
  toSignupDays,
  type SignupDays,
} from '../model/chart';
import type { DailySignupResponse } from '../model/types';

export interface SignupTrendProps {
  days: SignupDays;
  onDaysChange: (days: SignupDays) => void;
}

export function SignupTrend({ days, onDaysChange }: SignupTrendProps) {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  const { data, error, refetch, isPlaceholderData } = useDailySignups(days);

  const content = () => {
    if (error && !data) {
      return <ErrorState message={error.message} onRetry={() => void refetch()} />;
    }
    if (!data) {
      return (
        <SkeletonArea>
          <Skeleton className="h-64" />
        </SkeletonArea>
      );
    }
    const total = data.reduce((sum, { count }) => sum + count, 0);
    return (
      <div className={cn(isPlaceholderData && 'opacity-50')} aria-busy={isPlaceholderData}>
        <p className="text-lg font-semibold">
          {t('trend.total', { days: data.length, value: f.number(total) })}
        </p>
        <SignupChart data={data} />
        <details className="mt-3 text-sm">
          <summary className="w-fit cursor-pointer py-2 text-muted-foreground">
            {t('trend.table')}
          </summary>
          <div className="max-h-80 overflow-y-auto">
            <DataTable
              caption={t('trend.title')}
              hideCaption
              columns={[
                { key: 'date', header: t('trend.date'), cell: ({ date }) => date },
                {
                  key: 'count',
                  header: t('trend.count'),
                  align: 'right',
                  cell: ({ count }) => t('people', { value: f.number(count) }),
                },
              ]}
              // 최근 날짜부터
              rows={data.toReversed()}
              rowKey={({ date }) => date}
            />
          </div>
        </details>
      </div>
    );
  };

  return (
    <Card
      as="section"
      title={t('trend.title')}
      description={t('trend.description')}
      actions={
        <Select
          aria-label={t('trend.days')}
          options={SIGNUP_DAYS.map((value) => ({
            value: String(value),
            label: t('trend.lastDays', { value }),
          }))}
          value={String(days)}
          onChange={(event) => onDaysChange(toSignupDays(Number(event.target.value)))}
        />
      }
    >
      {content()}
    </Card>
  );
}

/** 막대그래프. 화면 낭독기는 "표로 보기" 의 표를 읽으므로 여기는 숨긴다 */
function SignupChart({ data }: { data: readonly DailySignupResponse[] }) {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  const [active, setActive] = useState<number | null>(null);
  const ticks = axisTicks(Math.max(...data.map(({ count }) => count), 0));
  const top = ticks.at(-1)!;
  const labels = labelIndexes(data.length);
  const centerOf = (index: number) => ((index + 0.5) / data.length) * 100;
  const point = active === null ? undefined : data[active];

  return (
    <div aria-hidden className="mt-4 flex gap-2 text-xs text-muted-foreground tabular-nums">
      <div className="flex h-52 flex-col-reverse justify-between text-right">
        {ticks.map((tick) => (
          <span key={tick} className="flex h-0 items-center justify-end">
            {f.number(tick)}
          </span>
        ))}
      </div>
      <div className="relative min-w-0 flex-1" data-testid="signup-chart">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-52 flex-col justify-between">
          {ticks.map((tick) => (
            <span key={tick} className="h-0 border-t border-border" />
          ))}
        </div>
        <div className="relative flex h-52" onPointerLeave={() => setActive(null)}>
          {data.map(({ date, count }, index) => (
            <div
              key={date}
              data-date={date}
              // 막대가 짧아도 고르기 쉽게 세로 전체가 반응한다
              className={cn(
                'flex min-w-0 flex-1 items-end justify-center px-px',
                active === index && 'bg-muted',
              )}
              onPointerEnter={() => setActive(index)}
              onPointerDown={() => setActive(index)}
            >
              <span
                className="w-full max-w-6 rounded-t-sm bg-primary"
                style={{ height: `${(count / top) * 100}%` }}
              />
            </div>
          ))}
        </div>
        <div className="relative mt-2 h-4">
          {labels.map((index) => (
            <span
              key={index}
              className="absolute -translate-x-1/2 whitespace-nowrap"
              style={{ left: `${centerOf(index)}%` }}
            >
              {f.date(data[index]?.date, 'M/D')}
            </span>
          ))}
        </div>
        {point && active !== null && (
          <div
            className="pointer-events-none absolute -top-2 rounded-lg border border-border bg-card px-3 py-2 whitespace-nowrap shadow-md"
            style={
              // 그래프 밖으로 나가지 않게 오른쪽 절반에서는 막대 왼쪽에 띄운다
              active < data.length / 2
                ? { left: `calc(${centerOf(active)}% + 0.75rem)` }
                : { right: `calc(${100 - centerOf(active)}% + 0.75rem)` }
            }
          >
            <p className="text-sm font-semibold text-foreground">
              {t('people', { value: f.number(point.count) })}
            </p>
            <p>
              {active === data.length - 1 ? t('trend.today', { date: point.date }) : point.date}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
