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
import { cn } from '@/shared/utils/cn';
import { buttonVariants } from '@/shared/ui/buttonVariants';
import { LostStar, StarField } from './errorArt';

export default function ErrorPage() {
  const { t } = useTranslation();
  const state = (useLocation().state ?? {}) as Partial<AppEventMap['error:page']>;
  const { copy, copied } = useCopyToClipboard();

  return (
    <section className="relative flex min-h-[calc(100dvh-6.5rem)] flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl bg-linear-160 from-[#3b2f7d] to-[#191440] px-5 py-10 text-center text-white">
      <StarField />
      <LostStar />
      <h1 className="relative text-2xl font-bold break-keep md:text-3xl">{t('error.title')}</h1>
      <p className="relative max-w-md break-keep text-white/75">{t('error.description')}</p>
      {state.traceId && (
        <Button
          variant="ghost"
          size="sm"
          className="relative text-white/75 hover:bg-white/10 hover:text-white"
          onClick={() => void copy(state.traceId ?? '')}
        >
          {t('error.traceId', { traceId: state.traceId })} {copied ? '✓' : ''}
        </Button>
      )}
      <Link
        to="/"
        className={cn(
          buttonVariants(),
          'relative bg-[#ffd66b] text-[#2a2358] hover:bg-[#ffe08f] focus-visible:outline-white',
        )}
      >
        {t('button.goHome')}
      </Link>
    </section>
  );
}
