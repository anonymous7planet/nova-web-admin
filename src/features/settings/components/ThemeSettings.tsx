/**
 * 화면 테마 고르기 (밝게 / 어둡게 / 기기 설정 따르기). 이 기기에 저장된다.
 *
 * @example
 * <Card as="section" title={t('settings.theme.title')}>
 *   <ThemeSettings />
 * </Card>
 */
import { useTranslation } from 'react-i18next';
import { THEME_MODES, isThemeMode, useThemeStore } from '@/shared/theme';
import { RadioGroup } from '@/shared/ui/RadioGroup';

export function ThemeSettings() {
  const { t } = useTranslation();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);

  return (
    <RadioGroup
      label={t('settings.theme.title')}
      name="theme"
      value={mode}
      options={THEME_MODES.map((value) => ({ value, label: t(`settings.theme.${value}`) }))}
      onChange={(event) => {
        if (isThemeMode(event.target.value)) setMode(event.target.value);
      }}
    />
  );
}
