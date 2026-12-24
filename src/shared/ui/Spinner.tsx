/**
 * 로딩 스피너
 *
 * @example <Spinner /> <Spinner size="lg" label="불러오는 중" />
 */
import { cn } from '@/shared/utils/cn';

const SIZE = { sm: 'size-4 border-2', md: 'size-6 border-2', lg: 'size-10 border-4' } as const;

export interface SpinnerProps {
  size?: keyof typeof SIZE;
  /** 화면 낭독기용 설명 */
  label?: string;
  className?: string;
}

export function Spinner({ size = 'md', label = 'Loading', className }: SpinnerProps) {
  return (
    // <output> 은 화면 낭독기가 '상태'로 읽는 표준 요소다 (role="status" 와 같음)
    <output
      aria-label={label}
      className={cn(
        'inline-block animate-spin rounded-full border-current border-r-transparent',
        SIZE[size],
        className,
      )}
    />
  );
}
