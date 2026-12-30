/**
 * "이름: 값" 목록. 값의 줄바꿈을 그대로 보여 준다. 값이 null 인 줄은 뺀다.
 *
 * @example <Rows items={[['닉네임', member.nickname], ['점수', points]]} />
 */
import type { ReactNode } from 'react';

export type Row = readonly [label: string, value: ReactNode];

export function Rows({ items }: { items: readonly Row[] }) {
  return (
    <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
      {items
        .filter(([, value]) => value !== null)
        .map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words whitespace-pre-line">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
