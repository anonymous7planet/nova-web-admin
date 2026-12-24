import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('현재 페이지를 표시하고, 누른 번호를 0부터 센 값으로 알려 준다', async () => {
    const onChange = vi.fn();
    render(<Pagination page={4} totalPages={20} onChange={onChange} />);

    expect(screen.getByRole('navigation', { name: '페이지 이동' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5 페이지' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await userEvent.click(screen.getByRole('button', { name: '6 페이지' }));
    expect(onChange).toHaveBeenLastCalledWith(5);
    await userEvent.click(screen.getByRole('button', { name: '20 페이지' }));
    expect(onChange).toHaveBeenLastCalledWith(19);
    await userEvent.click(screen.getByRole('button', { name: /이전/ }));
    expect(onChange).toHaveBeenLastCalledWith(3);

    // 지금 페이지를 다시 누르면 부르지 않는다
    onChange.mockClear();
    await userEvent.click(screen.getByRole('button', { name: '5 페이지' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('첫 페이지에서는 "이전", 마지막 페이지에서는 "다음" 을 누를 수 없다', () => {
    const { rerender } = render(<Pagination page={0} totalPages={3} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: /이전/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /다음/ })).toBeEnabled();

    rerender(<Pagination page={2} totalPages={3} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: /다음/ })).toBeDisabled();
  });

  it('페이지가 1개 이하면 그리지 않는다', () => {
    const { container } = render(<Pagination page={0} totalPages={1} onChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
