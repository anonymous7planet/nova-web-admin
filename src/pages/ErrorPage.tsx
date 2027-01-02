/**
 * 오류 화면. 없는 주소, `/error`(서버 오류의 displayType 이 PAGE), 화면을 그리다 난 예외가 함께 쓴다.
 *
 * 원인을 가리지 않고 같은 문구를 보여 준다. 서버가 문의 번호(traceId)를 줬으면 눌러서 복사할 수 있다.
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
      <p className="text-muted-foreground">{t('error.description')}</p>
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
