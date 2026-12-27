/**
 * 목록 화면의 검색 조건 칸 묶음. PC 한 줄 4칸, 좁은 화면 2칸, 휴대폰 1칸이고 길이는 모두 같다.
 * 버튼은 마지막 줄 오른쪽 끝에 둔다.
 *
 * @example
 * <FilterForm onSubmit={handleSubmit} onReset={onReset}>
 *   <FormField label={t('field.status')} htmlFor="status">…</FormField>
 * </FilterForm>
 */
import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

export interface FilterFormProps {
  onSubmit: ComponentProps<'form'>['onSubmit'];
  /** "조건 지우기"를 눌렀을 때 */
  onReset: () => void;
  children: ReactNode;
}

export function FilterForm({ onSubmit, onReset, children }: FilterFormProps) {
  const { t } = useTranslation();
  return (
    <form onSubmit={onSubmit} className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {children}
      <div className="flex justify-end gap-2 self-end sm:-col-end-1">
        <Button variant="outline" onClick={onReset}>
          {t('filter.reset')}
        </Button>
        <Button type="submit">{t('filter.submit')}</Button>
      </div>
    </form>
  );
}
