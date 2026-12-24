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
        primary: 'bg-primary/10 text-primary',
        neutral: 'bg-muted text-foreground',
        success: 'bg-success/10 text-success',
        warning: 'bg-warning/10 text-warning',
        danger: 'bg-danger/10 text-danger',
        solid: 'bg-primary text-primary-foreground',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
);
