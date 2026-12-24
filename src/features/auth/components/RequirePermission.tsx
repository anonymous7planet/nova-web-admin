/**
 * 권한이 있어야 볼 수 있는 화면을 감싸는 라우트 가드
 * (Spring Security 의 `.hasAnyRole(...)` 와 같은 역할)
 *
 * 주소를 직접 입력해 들어와도 권한이 없으면 안내만 보여 준다. `RequireAuth` 안에서 쓴다.
 *
 * @example
 * { element: <RequirePermission permission="signupLimit:view" />, children: [...] }
 */
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import type { Permission } from '@/shared/auth/permissions';
import { usePermission } from '@/shared/auth/usePermission';
import { buttonVariants } from '@/shared/ui/buttonVariants';

export function RequirePermission({ permission }: { permission: Permission }) {
  const { t } = useTranslation();
  const allowed = usePermission(permission);

  if (allowed) return <Outlet />;
  return (
    <section className="mt-16 flex flex-col items-center gap-4 text-center">
      <h1 className="text-xl font-semibold">{t('error.forbidden')}</h1>
      <p className="text-muted-foreground">{t('error.forbiddenDesc')}</p>
      <Link to="/" className={buttonVariants()}>
        {t('button.goHome')}
      </Link>
    </section>
  );
}
