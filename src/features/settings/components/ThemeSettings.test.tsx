import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { startThemeSync, useThemeStore } from '@/shared/theme';
import { ThemeSettings } from './ThemeSettings';

describe('ThemeSettings', () => {
  let stop: () => void;
  beforeEach(() => {
    localStorage.clear();
    useThemeStore.setState({ mode: 'system' });
    stop = startThemeSync();
  });
  afterEach(() => {
    stop();
    document.documentElement.classList.remove('dark');
  });

  it('처음에는 "기기 설정 따르기" 가 골라져 있다', () => {
    render(<ThemeSettings />);
    expect(screen.getByRole('radio', { name: '기기 설정 따르기' })).toBeChecked();
  });

  it('"어둡게" 를 고르면 바로 어두운 테마가 되고 이 기기에 저장된다', async () => {
    const user = userEvent.setup();
    render(<ThemeSettings />);

    await user.click(screen.getByRole('radio', { name: '어둡게' }));

    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('nova:settings.theme')).toContain('"mode":"dark"');

    await user.click(screen.getByRole('radio', { name: '밝게' }));
    expect(document.documentElement).not.toHaveClass('dark');
  });
});
