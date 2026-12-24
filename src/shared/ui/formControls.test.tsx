import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { Checkbox } from './Checkbox';
import { RadioGroup } from './RadioGroup';
import { Select } from './Select';

const OPTIONS = [
  { value: 'A', label: '에이' },
  { value: 'B', label: '비' },
];

interface Values {
  choice: string;
  radio: string;
  agree: boolean;
}

/** react-hook-form 의 register 로 세 컴포넌트를 함께 쓰는 예 */
function TestForm({ onSubmit }: { onSubmit: (values: Values) => void }) {
  const { register, handleSubmit } = useForm<Values>({
    defaultValues: { choice: '', radio: '', agree: false },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Select
        aria-label="선택"
        placeholder="선택하세요"
        options={OPTIONS}
        {...register('choice')}
      />
      <RadioGroup label="라디오" options={OPTIONS} {...register('radio')} />
      <Checkbox label="동의합니다" {...register('agree')} />
      <button type="submit">제출</button>
    </form>
  );
}

describe('Select', () => {
  it('placeholder 를 주면 빈 값 항목이 맨 위에 생긴다', () => {
    render(<Select aria-label="선택" placeholder="선택하세요" options={OPTIONS} />);

    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['선택하세요', '에이', '비']);
    expect(options[0]).toHaveValue('');
  });

  it('placeholder 가 없으면 항목만 보여 준다', () => {
    render(<Select aria-label="선택" options={OPTIONS} />);
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('invalid 면 aria-invalid 가 붙는다', () => {
    render(<Select aria-label="선택" options={OPTIONS} invalid />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('RadioGroup', () => {
  it('묶음 이름과 항목을 보여 준다', () => {
    render(<RadioGroup label="성별" name="gender" options={OPTIONS} invalid />);

    expect(screen.getByRole('radiogroup', { name: '성별' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getAllByRole('radio')).toHaveLength(2);
  });

  it('value 를 주면 그 항목이 선택된다', () => {
    render(
      <RadioGroup label="성별" name="gender" options={OPTIONS} value="B" onChange={vi.fn()} />,
    );
    expect(screen.getByRole('radio', { name: '비' })).toBeChecked();
  });
});

describe('Checkbox', () => {
  it('글자를 눌러도 체크된다', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="동의합니다" />);

    await user.click(screen.getByText('동의합니다'));
    expect(screen.getByRole('checkbox', { name: '동의합니다' })).toBeChecked();
  });
});

describe('react-hook-form 과 함께 쓰기', () => {
  it('선택한 값이 그대로 제출된다', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TestForm onSubmit={onSubmit} />);

    await user.selectOptions(screen.getByRole('combobox', { name: '선택' }), 'B');
    // 첫 번째가 아닌 항목도 값이 읽혀야 한다
    await user.click(screen.getByRole('radio', { name: '비' }));
    await user.click(screen.getByRole('checkbox', { name: '동의합니다' }));
    await user.click(screen.getByRole('button', { name: '제출' }));

    expect(onSubmit).toHaveBeenCalledWith(
      { choice: 'B', radio: 'B', agree: true },
      expect.anything(),
    );
  });
});
