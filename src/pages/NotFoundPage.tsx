/**
 * 없는 주소로 들어왔을 때 (404)
 */
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { buttonVariants } from '@/shared/ui/buttonVariants';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <section className="mt-16 flex flex-col items-center gap-4 text-center">
      <p className="text-5xl font-bold text-muted-foreground">404</p>
      <h1 className="text-xl font-semibold">{t('error.notFound')}</h1>
      <Link to="/" className={buttonVariants()}>
        {t('button.goHome')}
      </Link>
    </section>
  );
}
