import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Modal } from './Modal';

function Example({ closeOnBackdrop }: { closeOnBackdrop?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        약관 보기
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="이용약관"
        closeOnBackdrop={closeOnBackdrop}
        footer={
          <button type="button" onClick={() => setOpen(false)}>
            동의
          </button>
        }
      >
        약관 내용
      </Modal>
    </>
  );
}

describe('Modal', () => {
  it('열면 제목 이름의 팝업이 보이고, × 버튼으로 닫힌다', async () => {
    render(<Example />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '약관 보기' }));
    const modal = screen.getByRole('dialog', { name: '이용약관' });
    expect(modal).toHaveTextContent('약관 내용');
    expect(screen.getByRole('button', { name: '동의' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Esc 를 누르면 onClose 를 부른다', async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: '약관 보기' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('바깥(dialog 자신)을 누르면 닫히고, closeOnBackdrop=false 면 닫히지 않는다', async () => {
    const { unmount } = render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: '약관 보기' }));
    await userEvent.click(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    unmount();

    render(<Example closeOnBackdrop={false} />);
    await userEvent.click(screen.getByRole('button', { name: '약관 보기' }));
    await userEvent.click(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    // 안쪽 내용을 눌러도 닫히지 않는다
    await userEvent.click(screen.getByText('약관 내용'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('fullOnPhone 인 창만 휴대폰에서 전체 화면이 된다', () => {
    const { rerender } = render(<Modal open onClose={() => {}} title="반려" fullOnPhone />);
    expect(screen.getByRole('dialog')).toHaveClass('max-md:h-dvh');

    rerender(<Modal open onClose={() => {}} title="반려" />);
    expect(screen.getByRole('dialog')).not.toHaveClass('max-md:h-dvh');
  });
});
