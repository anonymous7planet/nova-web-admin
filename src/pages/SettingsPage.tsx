/**
 * 설정 화면 (`/settings`, 로그인 필요)
 *
 * - 화면 테마: 밝게·어둡게·기기 설정 따르기 (이 기기에 저장)
 * - 비밀번호 변경: 본인 비밀번호
 * - 앱 정보: 앱 이름·버전 (버전은 package.json 의 version)
 */
import { useTranslation } from 'react-i18next';
import { ChangePasswordForm } from '@/features/auth';
import { ThemeSettings } from '@/features/settings';
import { env } from '@/shared/config/env';
import { Card } from '@/shared/ui/Card';

export default function SettingsPage() {
  const { t } = useTranslation();
  const { t: tAuth } = useTranslation('auth');

  return (
    <div className="flex flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('settings.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('settings.description')}</p>
      </div>
      <Card as="section" title={t('settings.theme.title')}>
        <ThemeSettings />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          as="section"
          title={tAuth('changePassword.title')}
          description={tAuth('changePassword.description')}
        >
          <ChangePasswordForm />
        </Card>
        <Card as="section" title={t('settings.appInfo.title')}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-muted-foreground">{t('settings.appInfo.name')}</dt>
            <dd>{env.appName}</dd>
            <dt className="text-muted-foreground">{t('settings.appInfo.version')}</dt>
            <dd>v{env.appVersion}</dd>
          </dl>
        </Card>
      </div>
    </div>
  );
}
