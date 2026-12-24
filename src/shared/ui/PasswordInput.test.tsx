import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PasswordInput } from './PasswordInput';

describe('PasswordInput', () => {
  function setup() {
    render(
      <>
        <label htmlFor="pw">비밀번호</label>
        <PasswordInput id="pw" defaultValue="secret1!" />
      </>,
    );
    return {
      input: screen.getByLabelText('비밀번호', { selector: 'input' }),
      toggle: screen.getByRole('button', { name: '비밀번호 보기' }),
    };
  }

  it('처음에는 비밀번호를 숨긴다', () => {
    const { input, toggle } = setup();
    expect(input).toHaveAttribute('type', 'password');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'pw');
  });

  it('보기 버튼으로 보이기/숨기기를 바꾼다', async () => {
    const { input, toggle } = setup();
    await userEvent.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(toggle);
    expect(input).toHaveAttribute('type', 'password');
  });

  it('보기 버튼은 폼을 제출하지 않는다 (type="button")', () => {
    const { toggle } = setup();
    expect(toggle).toHaveAttribute('type', 'button');
  });
});
