import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterForm } from './FilterForm';

it('검색을 누르거나 Enter 를 치면 onSubmit, 조건 지우기를 누르면 onReset 만 부른다', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
  const onReset = vi.fn();
  render(
    <FilterForm onSubmit={onSubmit} onReset={onReset}>
      <input aria-label="닉네임" />
    </FilterForm>,
  );
  await user.click(screen.getByRole('button', { name: '검색' }));
  await user.type(screen.getByLabelText('닉네임'), '{Enter}');
  expect(onSubmit).toHaveBeenCalledTimes(2);
  expect(onReset).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: '조건 지우기' }));
  expect(onReset).toHaveBeenCalledTimes(1);
  expect(onSubmit).toHaveBeenCalledTimes(2);
});
