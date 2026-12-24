/**
 * 로그인 화면 (`/login`)
 *
 * 로그인에 성공하면 `?redirect=` 에 적힌 원래 화면으로, 없으면 홈으로 이동한다.
 */
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { LoginForm, useAuthStore } from '@/features/auth';
import { Card } from '@/shared/ui/Card';

/** 외부 사이트로 이동하는 것을 막기 위해 '/' 로 시작하는 내부 경로만 허용한다 */
function safeRedirect(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

export default function LoginPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams.get('redirect'));
  const status = useAuthStore((s) => s.status);

  if (status === 'authenticated') return <Navigate to={redirect} replace />;

  return (
    <Card as="section" padding="lg" className="mx-auto mt-8 w-full max-w-sm">
      <h1 className="mb-6 text-2xl font-bold">{t('login.title')}</h1>
      <LoginForm onSuccess={() => void navigate(redirect, { replace: true })} />
    </Card>
  );
}
