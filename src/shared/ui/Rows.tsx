/**
 * 상세의 항목 목록. 짧은 항목은 "이름 값" 한 줄로 나란히 놓고,
 * 긴 항목('long': 제목·내용·답변·사유 등)은 구분선을 긋고 한 행을 통째로 쓴다.
 * 값의 줄바꿈을 그대로 보여 준다. 값이 null 인 줄은 뺀다.
 *
 * @example <Rows items={[['닉네임', member.nickname], ['내용', content, 'long']]} />
 */
import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export type Row = readonly [label: string, value: ReactNode, size?: 'long'];

export function Rows({ items }: { items: readonly Row[] }) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
      {items
        .filter(([, value]) => value !== null)
        .map(([label, value, size]) => (
          <div
            key={label}
            className={cn(
              'min-w-0',
              size === 'long' ? 'w-full border-t border-border pt-3' : 'flex gap-2',
            )}
          >
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd
              className={cn(
                'min-w-0 break-words whitespace-pre-line',
                size === 'long' && 'mt-1 max-w-prose',
              )}
            >
              {value}
            </dd>
          </div>
        ))}
    </dl>
  );
}
