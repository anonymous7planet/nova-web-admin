/**
 * 버튼 모양 정의 (cva: 변형별 클래스 이름 목록)
 *
 * 컴포넌트 파일과 나눈 이유: 컴포넌트 파일에서 함수·상수를 함께 내보내면
 * 개발 중 화면 자동 갱신(Fast Refresh)이 동작하지 않는다.
 *
 * 링크를 버튼 모양으로 만들 때도 쓴다.
 * @example <Link to="/" className={buttonVariants({ variant: 'outline' })}>홈</Link>
 */
import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        outline: 'border border-input bg-card text-foreground hover:bg-muted',
        ghost: 'text-foreground hover:bg-muted',
        danger: 'bg-red-600 text-white hover:bg-red-700',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4',
        lg: 'h-12 px-6 text-lg',
      },
      fullWidth: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
