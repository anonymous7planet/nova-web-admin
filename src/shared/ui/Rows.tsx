/**
 * 이름 아래에 값을 두는 목록. 값의 줄바꿈을 그대로 보여 준다. 값이 null 인 줄은 뺀다.
 *
 * @example <Rows items={[['닉네임', member.nickname], ['점수', points]]} />
 */
import type { ReactNode } from 'react';

export type Row = readonly [label: string, value: ReactNode];

export function Rows({ items }: { items: readonly Row[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-4 gap-y-3 text-sm">
      {items
        .filter(([, value]) => value !== null)
        .map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 break-words whitespace-pre-line">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
