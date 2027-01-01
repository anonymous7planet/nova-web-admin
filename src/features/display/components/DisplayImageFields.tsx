/** 폼의 언어별 이미지 칸. 고른 파일은 저장할 때 올린다 */
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { LANGUAGES } from '@/shared/utils/siteContent';
import {
  IMAGE_ACCEPT,
  IMAGE_RATIO,
  isInvalidImage,
  type ImageChanges,
} from '../model/displayImage';
import type { DisplayResponse, DisplayShape } from '../model/types';
import { DisplayImage } from './DisplayImage';

export function DisplayImageFields({
  display,
  shape,
  changes,
  errors,
  onChange,
}: {
  display?: DisplayResponse;
  shape: DisplayShape;
  changes: ImageChanges;
  errors: Partial<Record<string, string>>;
  onChange: (changes: ImageChanges, errors: Partial<Record<string, string>>) => void;
}) {
  const { t } = useTranslation('display');
  const { t: tc } = useTranslation();

  /** `undefined` 는 그대로 두기 */
  const set = (code: keyof ImageChanges, file: File | null | undefined, error?: string) => {
    const next = { ...changes, [code]: file };
    if (file === undefined) delete next[code];
    onChange(next, { ...errors, [code]: error });
  };

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {LANGUAGES.map(({ code, suffix }) => {
        // 한국어 이미지만 필수다 (없는 언어는 한국어 이미지를 쓴다)
        const main = code === 'ko';
        const label = `${tc(`language.${code}`)} ${t('field.image')}`;
        const saved = display?.[`imageUrl${suffix}`];
        const picked = changes[code];
        const shown = picked === null ? null : (picked ?? saved);
        const id = `image-${code}`;
        return (
          <div key={code} className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-medium">
              {label}
              {main && <span className="text-danger"> *</span>}
            </label>
            {shown ? (
              <DisplayImage src={shown} alt={label} className={IMAGE_RATIO[shape]} />
            ) : (
              <p
                className={`grid place-items-center rounded-md bg-muted p-2 text-center text-xs text-muted-foreground ${IMAGE_RATIO[shape]}`}
              >
                {main ? t('image.empty') : t('image.fallback')}
              </p>
            )}
            <input
              id={id}
              type="file"
              accept={IMAGE_ACCEPT}
              aria-invalid={errors[code] ? true : undefined}
              className="w-full text-sm"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file && isInvalidImage(file)) {
                  e.target.value = '';
                  set(code, undefined, t('image.invalid'));
                } else {
                  set(code, file);
                }
              }}
            />
            {errors[code] && <p className="text-sm text-danger">{errors[code]}</p>}
            {!main && saved && (
              <Button
                variant="outline"
                size="sm"
                className="self-start max-md:h-10"
                onClick={() => set(code, picked === null ? undefined : null)}
              >
                {t(picked === null ? 'image.keep' : 'image.remove', { name: label })}
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
