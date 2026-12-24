import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('기본 문구와 다시 시도 버튼을 보여 준다', async () => {
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('정보를 불러오지 못했습니다.');
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('문구를 바꿀 수 있고, onRetry 가 없으면 버튼을 숨긴다', () => {
    render(<ErrorState message="목록을 불러오지 못했습니다." />);
    expect(screen.getByRole('alert')).toHaveTextContent('목록을 불러오지 못했습니다.');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
