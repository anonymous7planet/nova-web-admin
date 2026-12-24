/**
 * 로딩 중 회색 자리 (스켈레톤)
 *
 * 데이터를 받는 동안 실제 모양과 비슷한 회색 상자를 보여 준다. 화면이 덜 흔들리고 덜 지루하다.
 * 화면 읽기 프로그램에는 숨긴다(`aria-hidden`). 로딩 중임은 감싸는 곳에서 `aria-busy` 로 알린다.
 *
 * @example
 * <Skeleton className="h-5 w-32" />
 * <SkeletonText lines={3} />
 *
 * @example 화면 읽기 프로그램에 "불러오는 중" 을 알리려면 SkeletonArea 로 감싼다
 * if (isPending) return <SkeletonArea><SkeletonText lines={4} /></SkeletonArea>;
 */
import type { HTMLAttributes, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-muted-foreground/20', className)}
      {...props}
    />
  );
}

export interface SkeletonTextProps {
  /** 줄 수 (기본 3). 마지막 줄은 짧게 그린다 */
  lines?: number;
  className?: string;
}

export function SkeletonText({ lines = 3, className }: SkeletonTextProps) {
  return (
    <div aria-hidden="true" className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={cn('h-4', index === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  );
}

export interface SkeletonAreaProps {
  children: ReactNode;
  /** 화면 읽기 프로그램이 읽을 문구 (없으면 "불러오는 중…") */
  label?: string;
  className?: string;
}

/**
 * 회색 자리 묶음. 화면 읽기 프로그램에는 "불러오는 중" 상태로 알린다 (`<output>` = role="status").
 *
 * @example
 * if (isPending) return (
 *   <SkeletonArea className="flex flex-col gap-4">
 *     <Skeleton className="h-24" />
 *     <SkeletonText lines={3} />
 *   </SkeletonArea>
 * );
 */
export function SkeletonArea({ children, label, className }: SkeletonAreaProps) {
  const { t } = useTranslation();
  return (
    <output aria-label={label ?? t('state.loading')} className={cn('block', className)}>
      {children}
    </output>
  );
}
