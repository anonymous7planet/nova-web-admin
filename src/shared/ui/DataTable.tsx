/**
 * 목록 표 (열 정의 + 데이터)
 *
 * - 열은 `columns` 로 정한다. 칸 내용은 `cell(row)` 로 그린다 (링크·배지·버튼 무엇이든).
 * - `isLoading` 이면 회색 자리(Skeleton) 줄을, 데이터가 비었으면 `EmptyState` 를 보여 준다.
 * - 표 이름(`caption`)은 필수다. 화면에 안 보이게 하려면 `hideCaption`.
 * - 화면이 좁으면 표만 가로로 스크롤된다 (휴대폰에서 화면이 깨지지 않게).
 *
 * @example
 * const columns: DataTableColumn<Member>[] = [
 *   { key: 'name', header: '이름', cell: (m) => m.name },
 *   { key: 'status', header: '상태', cell: (m) => <Badge>{m.status}</Badge> },
 *   { key: 'joinedAt', header: '가입일', cell: (m) => formatDate(m.joinedAt), align: 'right' },
 * ];
 * <DataTable caption="회원 목록" columns={columns} rows={data?.content}
 *   rowKey={(m) => m.userUuid} isLoading={isPending} />
 */
import type { Key, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';

export interface DataTableColumn<T> {
  /** 열 구분 값 (열마다 달라야 함) */
  key: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  /** 글자 정렬 (숫자·날짜는 right 권장) */
  align?: 'left' | 'center' | 'right';
  /** 칸에 붙일 클래스 (너비 등) */
  className?: string;
}

export interface DataTableProps<T> {
  /** 표 이름 (필수, 화면 읽기 프로그램이 읽는다) */
  caption: string;
  /** caption 을 화면에서 숨기기 */
  hideCaption?: boolean;
  columns: readonly DataTableColumn<T>[];
  /** 데이터 (받는 중이면 undefined) */
  rows: readonly T[] | undefined;
  rowKey: (row: T) => Key;
  isLoading?: boolean;
  /** 로딩 중 회색 줄 수 (기본 5) */
  loadingRows?: number;
  /** 빈 목록 안내 (기본 EmptyState) */
  empty?: ReactNode;
  className?: string;
}

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;

export function DataTable<T>({
  caption,
  hideCaption,
  columns,
  rows,
  rowKey,
  isLoading,
  loadingRows = 5,
  empty,
  className,
}: DataTableProps<T>) {
  const loading = isLoading || rows === undefined;

  return (
    <div className={cn('overflow-x-auto rounded-xl bg-card shadow-sm', className)}>
      <table aria-busy={loading || undefined} className="w-full border-collapse text-sm">
        <caption
          className={cn(
            hideCaption ? 'sr-only' : 'px-4 pt-4 pb-2 text-left text-base font-semibold',
          )}
        >
          {caption}
        </caption>
        <thead className="border-b border-border bg-background text-xs text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-3 font-medium whitespace-nowrap',
                  ALIGN[column.align ?? 'left'],
                  column.className,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {loading &&
            Array.from({ length: loadingRows }, (_, index) => (
              <tr key={`loading-${index}`}>
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3">
                    <Skeleton className="h-4 w-full" />
                  </td>
                ))}
              </tr>
            ))}
          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan={columns.length}>{empty ?? <EmptyState />}</td>
            </tr>
          )}
          {!loading &&
            rows.map((row, rowIndex) => (
              <tr key={rowKey(row)} className="hover:bg-muted">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn('px-4 py-3', ALIGN[column.align ?? 'left'], column.className)}
                  >
                    {column.cell(row, rowIndex)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
