/**
 * 팝업·배너 등록 화면 (`/displays/new`, 관리자 이상). 꺼진 상태로 등록되고, 등록하면 상세로 간다.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DisplayForm } from '@/features/display';

export default function DisplayCreatePage() {
  const { t } = useTranslation('display');
  const navigate = useNavigate();

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('form.createTitle')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('form.createHint')}</p>
      </div>
      <DisplayForm
        onDone={({ displayId }) => void navigate(`/displays/${displayId}`, { replace: true })}
        onCancel={() => void navigate('/displays')}
      />
    </div>
  );
}
