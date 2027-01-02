/** 신고 출처를 바로잡는 칸. 바꾼 이유는 메모에 적는다 */
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { REPORT_SOURCES } from '@/shared/api/moderation';
import { FormField } from '@/shared/ui/FormField';
import { Select } from '@/shared/ui/Select';

export function SourceField(props: Omit<ComponentProps<typeof Select>, 'options' | 'id'>) {
  const { t } = useTranslation('report');
  return (
    <FormField label={t('field.source')} htmlFor="source">
      <Select
        id="source"
        options={REPORT_SOURCES.map((value) => ({ value, label: t(`source.${value}`) }))}
        {...props}
      />
    </FormField>
  );
}
