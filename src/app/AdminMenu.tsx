/**
 * 왼쪽 메뉴 (아코디언). 지금 화면이 든 묶음만 펼치고, 다른 묶음을 누르면 그 묶음만 펼친다.
 *
 * - 로그인한 관리자의 역할로 볼 수 있는 메뉴만 보인다. 볼 메뉴가 없는 묶음은 숨긴다
 * - 접힌 묶음에는 처리할 일의 합계, 펼친 묶음에는 메뉴별 건수를 보여 준다
 * - 홈과 설정은 묶지 않고 바로 간다
 *
 * @example <AdminMenu onNavigate={closeMenu} />
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router';
import { useMenuTodoCounts } from '@/features/todo';
import { hasPermission } from '@/shared/auth/permissions';
import { useAdminRole } from '@/shared/auth/usePermission';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { cn } from '@/shared/utils/cn';
import { groupOfPath, NAV_GROUPS, NAV_ITEMS, type NavGroup, type NavItem } from './navigation';
import { NavIcon } from './NavIcon';

/** 이보다 많으면 "99+" 로 줄인다 (화면 낭독기에는 그대로 읽힌다) */
const MAX_COUNT = 99;

const ROW_CLASS =
  'flex h-11 w-full items-center gap-2 rounded-md px-3 text-left text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary';

export interface AdminMenuProps {
  /** 메뉴를 골랐을 때 (휴대폰에서 메뉴를 닫는다) */
  onNavigate: () => void;
}

export function AdminMenu({ onNavigate }: AdminMenuProps) {
  const { t } = useTranslation();
  const role = useAdminRole();
  const { pathname } = useLocation();
  const counts = useMenuTodoCounts(pathname === '/');
  const current = groupOfPath(pathname);
  const [openGroup, setOpenGroup] = useState(current);
  // 화면을 옮기면 그 화면이 든 묶음을 펼친다
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpenGroup(current);
  }

  const link = (item: NavItem, icon?: NavGroup) => (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) => cn(ROW_CLASS, isActive && 'bg-primary/10 text-primary')}
    >
      {icon && <NavIcon name={icon} />}
      <span className="min-w-0 flex-1">{t(item.labelKey)}</span>
      <CountBadge count={counts[item.to] ?? 0} />
    </NavLink>
  );

  return NAV_GROUPS.map((group) => {
    const items = NAV_ITEMS.filter(
      (item) => item.group === group && (!item.permission || hasPermission(role, item.permission)),
    );
    const [first] = items;
    if (!first) return null;
    const open = openGroup === group;
    const buttonId = `nav-group-${group}`;
    const listId = `nav-list-${group}`;
    return (
      <div
        key={group}
        className="not-first:mt-1 not-first:border-t not-first:border-border not-first:pt-1"
      >
        {group === 'home' || group === 'settings' ? (
          link(first, group)
        ) : (
          <>
            <h2>
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpenGroup(open ? null : group)}
                className={cn(ROW_CLASS, current === group && 'text-primary')}
              >
                <NavIcon name={group} />
                <span className="min-w-0 flex-1">{t(`nav.group.${group}`)}</span>
                {!open && (
                  <CountBadge count={items.reduce((sum, { to }) => sum + (counts[to] ?? 0), 0)} />
                )}
                <NavIcon
                  name="chevron"
                  className={cn('size-4 transition-transform', open && 'rotate-180')}
                />
              </button>
            </h2>
            <ul
              id={listId}
              aria-labelledby={buttonId}
              hidden={!open}
              className="mb-1 ml-5 flex flex-col gap-1 border-l-2 border-border pl-2"
            >
              {items.map((item) => (
                <li key={item.to}>{link(item)}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  });
}

/** 처리할 일의 수. 없으면 그리지 않는다 */
function CountBadge({ count }: { count: number }) {
  const { t } = useTranslation();
  const f = useFormatter();
  if (count === 0) return null;
  return (
    <span className="min-w-5 shrink-0 rounded-full bg-red-600 px-1.5 text-center text-xs/5 font-semibold text-white">
      <span aria-hidden="true">{count > MAX_COUNT ? `${MAX_COUNT}+` : count}</span>
      <span className="sr-only">{t('nav.todoCount', { value: f.number(count) })}</span>
    </span>
  );
}
