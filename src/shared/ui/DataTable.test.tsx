import { render, screen, within } from '@testing-library/react';
import { DataTable, type DataTableColumn } from './DataTable';

interface Member {
  id: string;
  name: string;
  age: number;
}

const columns: DataTableColumn<Member>[] = [
  { key: 'name', header: '이름', cell: (m) => m.name },
  { key: 'age', header: '나이', cell: (m) => `${m.age}세`, align: 'right' },
];

describe('DataTable', () => {
  it('표 이름·열 제목·데이터 줄을 그린다', () => {
    render(
      <DataTable
        caption="회원 목록"
        columns={columns}
        rows={[
          { id: 'a', name: '홍길동', age: 30 },
          { id: 'b', name: '김철수', age: 25 },
        ]}
        rowKey={(m) => m.id}
      />,
    );
    const table = screen.getByRole('table', { name: '회원 목록' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['이름', '나이']);
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(2);
    expect(
      within(rows[0]!)
        .getAllByRole('cell')
        .map((td) => td.textContent),
    ).toEqual(['홍길동', '30세']);
    expect(within(rows[0]!).getAllByRole('cell')[1]).toHaveClass('text-right');
  });

  it('받는 중(rows 가 undefined)이면 회색 줄을 그리고 aria-busy 로 알린다', () => {
    render(
      <DataTable
        caption="회원 목록"
        columns={columns}
        rows={undefined}
        rowKey={(m) => m.id}
        loadingRows={3}
      />,
    );
    const table = screen.getByRole('table');
    expect(table).toHaveAttribute('aria-busy', 'true');
    expect(within(table).getAllByRole('row').slice(1)).toHaveLength(3);
  });

  it('데이터가 비었으면 빈 목록 안내를 보여 준다', () => {
    const { rerender } = render(
      <DataTable caption="회원 목록" columns={columns} rows={[]} rowKey={(m) => m.id} />,
    );
    expect(screen.getByText('표시할 내용이 없습니다.')).toBeInTheDocument();
    expect(screen.getByRole('table')).not.toHaveAttribute('aria-busy');

    rerender(
      <DataTable
        caption="회원 목록"
        columns={columns}
        rows={[]}
        rowKey={(m) => m.id}
        empty="회원이 없습니다."
      />,
    );
    expect(screen.getByText('회원이 없습니다.')).toBeInTheDocument();
  });

  it('휴대폰에서 열이 4개 이상이면 칸마다 항목 이름을 함께 보여 주고, 3개 이하면 표 그대로다', () => {
    vi.stubGlobal('matchMedia', (media: string) => ({
      matches: media === '(max-width: 767px)',
      media,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const wide: DataTableColumn<Member>[] = [
      ...columns,
      { key: 'id', header: '번호', cell: (m) => m.id },
      { key: 'memo', header: '메모', cell: () => '없음' },
    ];
    const rows = [{ id: 'a', name: '홍길동', age: 30 }];
    const cellsOf = () =>
      within(screen.getAllByRole('row')[1]!)
        .getAllByRole('cell')
        .map((td) => td.textContent);

    const { rerender } = render(
      <DataTable caption="회원 목록" columns={wide} rows={rows} rowKey={(m) => m.id} />,
    );
    expect(cellsOf()).toEqual(['이름홍길동', '나이30세', '번호a', '메모없음']);

    rerender(<DataTable caption="회원 목록" columns={columns} rows={rows} rowKey={(m) => m.id} />);
    expect(cellsOf()).toEqual(['홍길동', '30세']);
    vi.unstubAllGlobals();
  });
});
