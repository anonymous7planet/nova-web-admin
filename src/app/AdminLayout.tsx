/**
 * 로그인 후 관리자 화면의 공통 틀: 왼쪽 메뉴(사이드바) + 상단 바 + 내용
 *
 * - PC(md 이상): 메뉴가 항상 보인다
 * - 메뉴의 묶음과 건수는 `AdminMenu` 가 그린다
 * - 휴대폰: 상단 바의 메뉴 버튼으로 펼치고, 메뉴를 고르면 닫힌다
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { useAuthStore, useLogout } from '@/features/auth';
import { confirmLeave } from '@/shared/lib/unsavedChanges';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/utils/cn';
import { AdminMenu } from './AdminMenu';
import { UnsavedChangesGuard } from './UnsavedChangesGuard';

export function AdminLayout() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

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
          <Link to="/" className="truncate text-lg font-bold text-primary max-sm:text-base">
            {t('app.name')}
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-3 max-sm:gap-2">
          {user && <span className="max-w-28 truncate text-sm max-sm:max-w-14">{user.name}</span>}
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
          <AdminMenu onNavigate={() => setMenuOpen(false)} />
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
