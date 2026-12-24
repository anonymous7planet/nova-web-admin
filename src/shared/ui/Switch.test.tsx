import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Switch } from './Switch';

function Controlled({ disabled = false }: { disabled?: boolean }) {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      label="알림 받기"
      description="새 소식을 알려 줍니다"
      checked={checked}
      onCheckedChange={setChecked}
      disabled={disabled}
    />
  );
}

describe('Switch', () => {
  it('이름과 설명으로 찾을 수 있는 스위치다', () => {
    render(<Controlled />);
    const sw = screen.getByRole('switch', { name: '알림 받기' });
    expect(sw).toHaveAccessibleDescription('새 소식을 알려 줍니다');
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('누르면 켜지고 다시 누르면 꺼진다', async () => {
    render(<Controlled />);
    const sw = screen.getByRole('switch', { name: '알림 받기' });
    await userEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });

  it('이름(label)을 눌러도 바뀐다', async () => {
    render(<Controlled />);
    await userEvent.click(screen.getByText('알림 받기'));
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('disabled 이면 바뀌지 않는다', async () => {
    render(<Controlled disabled />);
    const sw = screen.getByRole('switch');
    await userEvent.click(sw);
    expect(sw).toBeDisabled();
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });
});
