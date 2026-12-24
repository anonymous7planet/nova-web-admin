import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('maxLength 를 주면 입력한 글자 수를 보여 준다', async () => {
    render(<Textarea id="memo" aria-label="메모" maxLength={10} />);
    expect(screen.getByText('0/10')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('textbox', { name: '메모' }), '안녕하세요');
    expect(screen.getByText('5/10')).toBeInTheDocument();
  });

  it('onChange 도 그대로 불린다', async () => {
    const onChange = vi.fn();
    render(<Textarea aria-label="메모" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: '메모' }), 'a');
    expect(onChange).toHaveBeenCalled();
  });

  it('invalid 면 aria-invalid 가 붙는다', () => {
    render(<Textarea aria-label="메모" invalid />);
    expect(screen.getByRole('textbox', { name: '메모' })).toHaveAttribute('aria-invalid', 'true');
  });
});
