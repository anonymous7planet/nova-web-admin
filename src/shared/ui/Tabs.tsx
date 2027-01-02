/**
 * 탭 (WAI-ARIA Tabs 표준)
 *
 * - 키보드: ← → 로 탭 이동(끝에서 처음으로 돌아감), Home·End 로 처음·끝. 이동하면 바로 그 탭이 열린다.
 * - Tab 키는 "선택된 탭 → 내용" 순서로만 움직인다 (나머지 탭은 건너뜀).
 * - 열린 탭만 내용을 그린다.
 * - `value`·`onChange` 를 주면 밖에서 관리하고(예: 주소의 ?tab= 과 연결), 없으면 스스로 관리한다.
 *
 * @example
 * <Tabs
 *   label="내 활동"
 *   items={[
 *     { value: 'posts', label: '쓴 글', content: <MyPosts /> },
 *     { value: 'likes', label: '좋아요', content: <MyLikes /> },
 *   ]}
 * />
 *
 * @example 주소와 연결
 * const [params, setParams] = useSearchParams();
 * <Tabs label="설정" items={items} value={params.get('tab') ?? 'basic'}
 *   onChange={(tab) => setParams({ tab })} />
 */
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: readonly TabItem[];
  /** 탭 묶음 이름 (화면 읽기 프로그램용, 필수) */
  label: string;
  /** 열린 탭 (밖에서 관리할 때) */
  value?: string;
  /** 처음 열 탭 (스스로 관리할 때, 없으면 첫 탭) */
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function Tabs({ items, label, value, defaultValue, onChange, className }: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = items.filter((item) => !item.disabled);
  const [innerValue, setInnerValue] = useState(defaultValue ?? enabled[0]?.value);
  const current = value ?? innerValue;
  const active = items.find((item) => item.value === current) ?? enabled[0];

  const select = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = enabled.findIndex((item) => item.value === active?.value);
    const target = {
      ArrowRight: enabled[(index + 1) % enabled.length],
      ArrowLeft: enabled[(index - 1 + enabled.length) % enabled.length],
      Home: enabled[0],
      End: enabled[enabled.length - 1],
    }[event.key];
    if (!target) return;
    event.preventDefault();
    select(target.value);
    tabRefs.current[items.indexOf(target)]?.focus();
  };

  const tabId = (item: TabItem) => `${baseId}-tab-${item.value}`;
  const panelId = (item: TabItem) => `${baseId}-panel-${item.value}`;

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className="flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--color-border)]"
      >
        {items.map((item, index) => {
          const selected = item.value === active?.value;
          return (
            <button
              key={item.value}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={tabId(item)}
              aria-selected={selected}
              aria-controls={panelId(item)}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
              onKeyDown={onKeyDown}
              className={cn(
                'shrink-0 border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40',
                selected
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {active && (
        <div
          role="tabpanel"
          id={panelId(active)}
          aria-labelledby={tabId(active)}
          tabIndex={0}
          className="pt-4 focus-visible:outline-2 focus-visible:outline-primary"
        >
          {active.content}
        </div>
      )}
    </div>
  );
}
