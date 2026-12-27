/**
 * Badge 색 묶음 (cva). 링크 등 다른 태그에 배지 모양만 입힐 때도 쓴다.
 *
 * @example <Link to="/notice" className={badgeVariants({ variant: 'danger' })}>새 알림</Link>
 */
import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        // 상태 라벨 5색. 모든 화면에서 같은 뜻에 같은 색을 쓴다
        /** 노랑: 기다리는 일 */
        warning: 'bg-amber-400/25 text-amber-800 dark:text-amber-400',
        /** 파랑: 진행 중 */
        info: 'bg-info/10 text-info',
        /** 초록: 정상, 끝난 일 */
        success: 'bg-success/10 text-green-800 dark:text-success',
        /** 빨강: 문제, 막힘 */
        danger: 'bg-danger/10 text-danger',
        /** 회색: 멈춤, 해당 없음 */
        neutral: 'bg-muted text-foreground',
        // 상태가 아닌 표시 (맨 위 고정, 대표 사진 등)
        primary: 'bg-primary/10 text-primary',
        solid: 'bg-primary text-primary-foreground',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
);
