/**
 * 오류 화면 (`/error`)
 *
 * 서버 오류의 displayType 이 PAGE 일 때 이동한다. 전달받은 문구와 문의 번호(traceId)를 보여 준다.
 */
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { useCopyToClipboard } from '@/shared/hooks/useCopyToClipboard';
import type { AppEventMap } from '@/shared/lib/eventBus';
import { Button } from '@/shared/ui/Button';
import { buttonVariants } from '@/shared/ui/buttonVariants';

export default function ErrorPage() {
  const { t } = useTranslation();
  const state = (useLocation().state ?? {}) as Partial<AppEventMap['error:page']>;
  const { copy, copied } = useCopyToClipboard();

  return (
    <section className="mt-16 flex flex-col items-center gap-4 text-center">
      <h1 className="text-xl font-semibold">{t('error.title')}</h1>
      <p className="text-muted-foreground">{state.message ?? t('error.unknown')}</p>
      {state.traceId && (
        <Button variant="ghost" size="sm" onClick={() => void copy(state.traceId ?? '')}>
          {t('error.traceId', { traceId: state.traceId })} {copied ? '✓' : ''}
        </Button>
      )}
      <Link to="/" className={buttonVariants()}>
        {t('button.goHome')}
      </Link>
    </section>
  );
}
