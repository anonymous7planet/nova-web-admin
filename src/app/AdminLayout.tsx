/**
 * 로그인 후 관리자 화면의 공통 틀: 왼쪽 메뉴(사이드바) + 상단 바 + 내용
 *
 * - PC(md 이상): 메뉴가 항상 보인다
 * - 메뉴는 묶음(`NAV_GROUPS`)으로 나눠 보인다
 * - 메뉴는 로그인한 관리자의 역할로 볼 수 있는 것만 보인다
 * - 휴대폰: 상단 바의 메뉴 버튼으로 펼치고, 메뉴를 고르면 닫힌다
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router';
import { useAuthStore, useLogout } from '@/features/auth';
import { hasPermission } from '@/shared/auth/permissions';
import { useAdminRole } from '@/shared/auth/usePermission';
import { confirmLeave } from '@/shared/lib/unsavedChanges';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/utils/cn';
import { NAV_GROUPS, NAV_ITEMS } from './navigation';
import { UnsavedChangesGuard } from './UnsavedChangesGuard';

export function AdminLayout() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const role = useAdminRole();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = NAV_ITEMS.filter(
    ({ permission }) => !permission || hasPermission(role, permission),
  );

  const handleLogout = async () => {
    if (await confirmLeave()) logout.mutate();
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <UnsavedChangesGuard />
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-2 border-b border-border bg-card px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label={t(menuOpen ? 'nav.closeMenu' : 'nav.openMenu')}
            aria-expanded={menuOpen}
            aria-controls="admin-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="-ml-2 grid size-10 shrink-0 place-items-center rounded-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary md:hidden"
          >
            <MenuIcon />
          </button>
          <Link to="/" className="truncate text-lg font-bold text-primary">
            {t('app.name')}
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {user && <span className="max-w-28 truncate text-sm">{user.name}</span>}
          <Button
            variant="outline"
            size="sm"
            className="max-md:h-10"
            loading={logout.isPending}
            onClick={() => void handleLogout()}
          >
            {t('nav.logout')}
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <nav
          id="admin-menu"
          aria-label={t('nav.menu')}
          className={cn(
            'border-border bg-card p-3 max-md:border-b md:block md:w-56 md:shrink-0 md:border-r',
            !menuOpen && 'hidden',
          )}
        >
          {NAV_GROUPS.map((group) => {
            const items = navItems.filter((item) => item.group === group);
            // 권한 때문에 볼 메뉴가 없으면 제목도 숨긴다
            if (items.length === 0) return null;
            const title = group === 'settings' ? null : t(`nav.group.${group}`);
            const titleId = `nav-group-${group}`;
            return (
              <div
                key={group}
                className="not-first:mt-3 not-first:border-t not-first:border-border not-first:pt-3"
              >
                {title && (
                  <h2
                    id={titleId}
                    className="px-3 pb-1 text-xs font-semibold text-muted-foreground"
                  >
                    {title}
                  </h2>
                )}
                <ul aria-labelledby={title ? titleId : undefined} className="flex flex-col gap-1">
                  {items.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex h-11 items-center rounded-md px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary',
                            isActive && 'bg-primary/10 text-primary',
                          )
                        }
                      >
                        {t(item.labelKey)}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
        <main className="w-full min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
