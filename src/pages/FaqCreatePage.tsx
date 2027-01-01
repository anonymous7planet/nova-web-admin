/**
 * FAQ 등록 화면 (`/faqs/new`, 관리자 이상). 숨긴 상태로 등록되고, 등록하면 상세로 간다.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { FaqForm } from '@/features/faq';

export default function FaqCreatePage() {
  const { t } = useTranslation('faq');
  const navigate = useNavigate();

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="page-header">
        <h1 className="text-2xl font-bold">{t('form.createTitle')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('form.createHint')}</p>
      </div>
      <FaqForm
        onDone={({ faqId }) => void navigate(`/faqs/${faqId}`, { replace: true })}
        onCancel={() => void navigate('/faqs')}
      />
    </div>
  );
}
