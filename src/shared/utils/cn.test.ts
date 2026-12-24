import { cn } from './cn';

describe('cn', () => {
  it('조건부 클래스와 Tailwind 충돌 정리', () => {
    const disabled = false as boolean;
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('text-sm', disabled && 'opacity-50', 'font-bold')).toBe('text-sm font-bold');
  });
});
