/**
 * 화면에 이미 받은 통계를 CSV 파일로 저장하는 버튼
 *
 * @example <CsvButton disabled={isFetching} onClick={save} />
 */
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';

export function CsvButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  const { t } = useTranslation('statistics');
  return (
    <div className="mt-3 flex justify-end">
      <Button
        variant="outline"
        size="sm"
        className="max-md:h-10"
        disabled={disabled}
        onClick={onClick}
      >
        {t('trend.csv')}
      </Button>
    </div>
  );
}
