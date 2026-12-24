import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DialogHost } from './DialogHost';
import { dialog, useDialogStore } from './dialogStore';

describe('DialogHost', () => {
  beforeEach(() => {
    useDialogStore.setState({ queue: [] });
  });

  it('confirm: 확인을 누르면 true', async () => {
    render(<DialogHost />);
    let answer: Promise<boolean> | undefined;
    act(() => {
      answer = dialog.confirm({ message: '삭제할까요?' });
    });
    expect(screen.getByText('삭제할까요?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '확인' }));
    await expect(answer).resolves.toBe(true);
  });

  it('confirm: 취소를 누르면 false', async () => {
    render(<DialogHost />);
    let answer: Promise<boolean> | undefined;
    act(() => {
      answer = dialog.confirm({ message: '삭제할까요?' });
    });
    await userEvent.click(screen.getByRole('button', { name: '취소' }));
    await expect(answer).resolves.toBe(false);
    expect(screen.queryByText('삭제할까요?')).not.toBeInTheDocument();
  });
});
