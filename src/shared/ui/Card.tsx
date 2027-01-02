/**
 * 흰 카드 상자 (둥근 모서리 + 그림자)
 *
 * 화면 안의 묶음(폼, 정보 목록, 설정 묶음)을 감싼다.
 * `title` 을 주면 제목(h2)을 붙이고, 그 제목으로 영역 이름(aria-labelledby)을 정한다.
 *
 * @example
 * <Card title="기본 정보" actions={<Link to="/me/edit">수정</Link>}>
 *   <InfoList />
 * </Card>
 *
 * @example 화면 전체를 감싸는 카드 (로그인 화면 등)
 * <Card as="section" padding="lg" className="mx-auto mt-8 w-full max-w-sm">...</Card>
 */
import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** 감싸는 태그. 제목이 있는 독립 영역이면 `section` (기본 `div`) */
  as?: 'div' | 'section' | 'article';
  /** 카드 제목 (h2) */
  title?: ReactNode;
  /** 제목 아래 설명 */
  description?: ReactNode;
  /** 제목 오른쪽 버튼·링크 */
  actions?: ReactNode;
  /** 안쪽 여백: sm 16px, md 20px(기본), lg 24px */
  padding?: 'sm' | 'md' | 'lg';
}

// --card-pad 는 상세 화면의 구역 제목 띠가 카드 끝까지 닿는 데 쓴다 (index.css)
const PADDING = {
  sm: 'p-4 [--card-pad:1rem]',
  md: 'p-5 [--card-pad:1.25rem]',
  lg: 'p-6 [--card-pad:1.5rem]',
} as const;

export function Card({
  as: Tag = 'div',
  title,
  description,
  actions,
  padding = 'md',
  className,
  children,
  ...props
}: CardProps) {
  const titleId = useId();
  const hasHeader = title || actions;

  return (
    <Tag
      aria-labelledby={title ? titleId : undefined}
      className={cn('rounded-xl bg-card shadow-sm', PADDING[padding], className)}
      {...props}
    >
      {hasHeader && (
        <div data-card-header className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0 break-words">
            {title && (
              <h2 id={titleId} className="text-sm font-semibold text-muted-foreground">
                {title}
              </h2>
            )}
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}
