/**
 * 목록 위의 "전체 N건"과 한 쪽 건수 선택. 건수를 바꾸면 1쪽부터 다시 본다.
 *
 * @example <ListTotal>{t('total', { value: 12 })}</ListTotal>
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useSearchParams } from 'react-router';
import { PAGE_SIZES, usePageSize } from '@/shared/hooks/usePageSize';
import { Select } from './Select';

export function ListTotal({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const size = usePageSize();
  const [, setParams] = useSearchParams();
  const { state } = useLocation();

  const select = (value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('page');
        if (value === String(PAGE_SIZES[0])) next.delete('size');
        else next.set('size', value);
        return next;
      },
      { state },
    );

  return (
    <div className="flex items-center justify-between gap-3">
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {children}
      </p>
      <Select
        aria-label={t('pageSize.label')}
        value={String(size)}
        onChange={(e) => select(e.target.value)}
        options={PAGE_SIZES.map((value) => ({
          value: String(value),
          label: t('pageSize.option', { value }),
        }))}
        className="w-auto"
      />
    </div>
  );
}
