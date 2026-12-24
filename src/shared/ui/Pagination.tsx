/**
 * 페이지 번호 (이전 · 1 … 4 5 6 … 20 · 다음)
 *
 * 페이지 번호는 nova-api `NovaPagingResponse` 와 같이 **0부터** 센다. 화면에는 1부터 보여 준다.
 * 현재 페이지는 `aria-current="page"` 로 알린다.
 *
 * @example
 * const { data } = usePosts(page);
 * <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
 */
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';
import { ELLIPSIS, getPageItems } from '@/shared/utils/pagination';

export interface PaginationProps {
  /** 현재 페이지 (0부터) */
  page: number;
  /** 전체 페이지 수 */
  totalPages: number;
  /** 페이지를 고름 (0부터) */
  onChange: (page: number) => void;
  /** 현재 페이지 양옆에 보여 줄 번호 수 (기본 1 → 4 [5] 6) */
  siblings?: number;
  className?: string;
}

const itemClass =
  'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-md px-2 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-primary';

export function Pagination({
  page,
  totalPages,
  onChange,
  siblings = 1,
  className,
}: PaginationProps) {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;

  const items = getPageItems(page, totalPages, siblings);
  const go = (target: number) => {
    if (target !== page && target >= 0 && target < totalPages) onChange(target);
  };

  return (
    <nav aria-label={t('pagination.label')} className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-1">
        <li>
          <button
            type="button"
            className={cn(itemClass, 'text-foreground hover:bg-muted disabled:opacity-40')}
            disabled={page <= 0}
            onClick={() => go(page - 1)}
          >
            <span aria-hidden="true">‹</span>
            {t('pagination.prev')}
          </button>
        </li>
        {items.map((item, index) =>
          item === ELLIPSIS ? (
            <li key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-label={t('pagination.page', { page: item + 1 })}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  itemClass,
                  item === page
                    ? 'bg-primary font-semibold text-primary-foreground'
                    : 'text-foreground hover:bg-muted',
                )}
                onClick={() => go(item)}
              >
                {item + 1}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className={cn(itemClass, 'text-foreground hover:bg-muted disabled:opacity-40')}
            disabled={page >= totalPages - 1}
            onClick={() => go(page + 1)}
          >
            {t('pagination.next')}
            <span aria-hidden="true">›</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
