/**
 * 항목별 수(기본은 회원 수)를 가로 막대와 숫자로 보여 주는 카드.
 * 막대 길이는 카드 안에서 가장 큰 값을 기준으로 하고, 비율은 전체 합계를 기준으로 한다.
 *
 * @example <CountBars title="성별" counts={data.genders} labelOf={genderLabelOf} />
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Card } from '@/shared/ui/Card';
import type { CountResponse } from '../model/types';

export interface CountBarsProps {
  title: string;
  counts: readonly CountResponse[];
  /** 코드 → 표시 이름 (`UNKNOWN` 은 여기서 "미입력" 으로 바꾼다) */
  labelOf: (code: string) => string;
  /** 수의 이름과 표시 방법. 없으면 회원 수(명) */
  unit?: { name: string; format: (count: number) => string };
  description?: string;
  /** 코드 → 그 조건의 목록 주소. 주소가 있는 항목은 이름을 누를 수 있다 */
  linkOf?: (code: string) => string | undefined;
}

export function CountBars({ title, counts, labelOf, unit, description, linkOf }: CountBarsProps) {
  const { t } = useTranslation('statistics');
  const f = useFormatter();
  const nameOf = (code: string) => (code === 'UNKNOWN' ? t('group.unknown') : labelOf(code));
  const total = counts.reduce((sum, { count }) => sum + count, 0);
  const max = Math.max(...counts.map(({ count }) => count), 1);

  return (
    <Card as="section" title={title} description={description}>
      <table className="w-full text-sm">
        <caption className="sr-only">{title}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">{t('group.item')}</th>
            <td aria-hidden />
            <th scope="col">{unit?.name ?? t('group.count')}</th>
            <th scope="col">{t('group.ratio')}</th>
          </tr>
        </thead>
        <tbody>
          {counts.map(({ code, count }) => (
            <tr key={code}>
              <th scope="row" className="py-1.5 pr-3 text-left font-normal whitespace-nowrap">
                {linkOf?.(code) ? (
                  <Link
                    to={linkOf(code)!}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {nameOf(code)}
                  </Link>
                ) : (
                  nameOf(code)
                )}
              </th>
              <td aria-hidden className="w-full py-1.5">
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
              </td>
              <td className="py-1.5 pl-2 text-right whitespace-nowrap tabular-nums">
                {unit ? unit.format(count) : t('people', { value: f.number(count) })}
              </td>
              <td className="py-1.5 pl-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                {f.percent(total ? count / total : 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
