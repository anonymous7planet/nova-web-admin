/**
 * 날짜별 수를 보여 주는 막대그래프. 막대 위에 마우스를 올리거나 누르면 날짜와 값이 보인다.
 *
 * 화면 낭독기에는 숨긴다. 같은 값을 표로도 보여 줘야 한다.
 *
 * @example <DailyBarChart data={data} formatCount={(count) => `${count}명`} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { cn } from '@/shared/utils/cn';
import { axisTicks, labelIndexes } from '../model/chart';

export interface DailyBarChartProps {
  /** 오래된 날부터 오늘까지 */
  data: readonly { date: string; count: number }[];
  /** 막대를 골랐을 때 보여 줄 값 (예: 7명) */
  formatCount: (count: number) => string;
  testId?: string;
}

export function DailyBarChart({ data, formatCount, testId }: DailyBarChartProps) {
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
      <div className="relative min-w-0 flex-1" data-testid={testId}>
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
                className="w-full max-w-4 rounded-full bg-linear-to-t from-primary/40 to-primary"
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
            <p className="text-sm font-semibold text-foreground">{formatCount(point.count)}</p>
            <p>
              {active === data.length - 1 ? t('trend.today', { date: point.date }) : point.date}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
