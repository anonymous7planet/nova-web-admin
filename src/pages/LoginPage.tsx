/**
 * 로그인 화면 (`/login`)
 *
 * 초기 비밀번호로 로그인한 관리자는 같은 화면에서 새 비밀번호를 정해야 로그인된다.
 * 로그인에 성공하면 `?redirect=` 에 적힌 원래 화면으로, 없으면 홈으로 이동한다.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { LoginForm, NewPasswordForm, useAuthStore, type AdminLoginRequest } from '@/features/auth';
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
  // 초기 비밀번호는 이 화면의 상태로만 갖고 있는다 (주소·저장소에 남기지 않는다)
  const [initial, setInitial] = useState<AdminLoginRequest | null>(null);
  const status = useAuthStore((s) => s.status);
  const signOutReason = useAuthStore((s) => s.signOutReason);

  if (status === 'authenticated') return <Navigate to={redirect} replace />;

  return (
    // 휴대폰은 키보드에 가리지 않게 위쪽, 넓은 화면은 세로 가운데 (3rem = PlainLayout 위아래 여백)
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 pt-6 md:min-h-[calc(100dvh-3rem)] md:justify-center md:pt-0">
      <p className="text-center text-2xl font-bold text-primary">{env.appName}</p>
      <Card as="section" padding="lg">
        <h1 className="mb-6 text-xl font-bold">
          {t(initial ? 'newPassword.title' : 'login.title')}
        </h1>
        {signOutReason === 'idle' && !initial && (
          <output className="mb-4 block rounded-md bg-muted p-3 text-sm">
            {t('idle.loggedOut')}
          </output>
        )}
        {initial ? (
          <NewPasswordForm
            credentials={initial}
            onSuccess={() => void navigate(redirect, { replace: true })}
            onBack={() => setInitial(null)}
          />
        ) : (
          <LoginForm
            onSuccess={() => void navigate(redirect, { replace: true })}
            onPasswordChangeRequired={setInitial}
          />
        )}
      </Card>
    </div>
  );
}
