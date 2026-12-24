/**
 * 로그인 화면 (`/login`)
 *
 * 로그인에 성공하면 `?redirect=` 에 적힌 원래 화면으로, 없으면 홈으로 이동한다.
 */
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { LoginForm, useAuthStore } from '@/features/auth';
import { env } from '@/shared/config/env';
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
    // 휴대폰은 키보드에 가리지 않게 위쪽, 넓은 화면은 세로 가운데 (3rem = PlainLayout 위아래 여백)
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 pt-6 md:min-h-[calc(100dvh-3rem)] md:justify-center md:pt-0">
      <p className="text-center text-2xl font-bold text-primary">{env.appName}</p>
      <Card as="section" padding="lg">
        <h1 className="mb-6 text-xl font-bold">{t('login.title')}</h1>
        <LoginForm onSuccess={() => void navigate(redirect, { replace: true })} />
      </Card>
    </div>
  );
}
