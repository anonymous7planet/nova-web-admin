import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Tabs, type TabItem } from './Tabs';

const items: TabItem[] = [
  { value: 'posts', label: '쓴 글', content: '쓴 글 목록' },
  { value: 'likes', label: '좋아요', content: '좋아요 목록' },
  { value: 'locked', label: '잠김', content: '잠김 내용', disabled: true },
  { value: 'saved', label: '저장', content: '저장 목록' },
];

describe('Tabs', () => {
  it('첫 탭이 열려 있고, 누른 탭의 내용만 보여 준다', async () => {
    render(<Tabs label="내 활동" items={items} />);
    expect(screen.getByRole('tablist', { name: '내 활동' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '쓴 글' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: '쓴 글' })).toHaveTextContent('쓴 글 목록');

    await userEvent.click(screen.getByRole('tab', { name: '좋아요' }));
    expect(screen.getByRole('tabpanel', { name: '좋아요' })).toHaveTextContent('좋아요 목록');
    expect(screen.queryByText('쓴 글 목록')).not.toBeInTheDocument();
  });

  it('← → Home End 로 이동하고, 막힌 탭은 건너뛰며, 선택된 탭만 Tab 키로 들어간다', async () => {
    const user = userEvent.setup();
    render(<Tabs label="내 활동" items={items} />);
    const tab = (name: string) => screen.getByRole('tab', { name });

    await user.tab();
    expect(tab('쓴 글')).toHaveFocus();
    expect(tab('좋아요')).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{ArrowRight}');
    expect(tab('좋아요')).toHaveFocus();
    expect(tab('좋아요')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}'); // '잠김' 은 건너뛴다
    expect(tab('저장')).toHaveFocus();
    await user.keyboard('{ArrowRight}'); // 끝에서 처음으로
    expect(tab('쓴 글')).toHaveFocus();
    await user.keyboard('{End}');
    expect(tab('저장')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tab('쓴 글')).toHaveFocus();

    // Tab 키는 내용 영역으로 간다
    await user.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('value·onChange 로 밖에서 관리할 수 있다', async () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('likes');
      return (
        <Tabs
          label="내 활동"
          items={items}
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('좋아요 목록');

    await userEvent.click(screen.getByRole('tab', { name: '저장' }));
    expect(onChange).toHaveBeenCalledWith('saved');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('저장 목록');
  });
});
