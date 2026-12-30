/**
 * 왼쪽 메뉴의 아이콘 (선 그림). 뜻은 옆의 글자가 전하므로 화면 낭독기에는 읽히지 않는다.
 *
 * @example <NavIcon name="members" />
 */
import { cn } from '@/shared/utils/cn';
import type { NavGroup } from './navigation';

const PATHS: Record<NavGroup | 'chevron', string> = {
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6',
  statistics: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  approvals: 'M9 12l2 2 4-4M5 4h14v16H5z',
  members:
    'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 010 6M17.5 14.5c2 .8 3.5 2.8 3.5 5.5',
  matching: 'M12 20l-7.5-7.5a4.6 4.6 0 016.5-6.5l1 1 1-1a4.6 4.6 0 016.5 6.5z',
  moderation: 'M12 3l7 3v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6zM12 8.5v4M12 15.5v.01',
  support: 'M4 5h16v11h-9l-5 4v-4H4zM8 9h8M8 12h5',
  contents: 'M4 10v4h3l8 4V6l-8 4zM18.5 9.5a4 4 0 010 5M8 14.5V19h3v-3',
  system: 'M4 7h9M17 7h3M15 5v4M4 12h3M11 12h9M9 10v4M4 17h9M17 17h3M15 15v4',
  settings:
    'M12 15a3 3 0 100-6 3 3 0 000 6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2',
  chevron: 'M7 10l5 5 5-5',
};

export function NavIcon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cn('size-5 shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
