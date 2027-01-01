/** 이미지 종류의 언어별 이미지 규칙 (규칙은 서버 `AdminDisplayService` 와 같음) */
import type { Language } from '@/shared/utils/siteContent';
import type { DisplayShape } from './types';

export const IMAGE_ACCEPT = 'image/jpeg,image/png';
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

/** 모양별 권장 크기와 같은 비율의 칸 */
export const IMAGE_RATIO: Record<DisplayShape, string> = {
  CENTER_POPUP: 'aspect-[4/5]',
  BOTTOM_POPUP: 'aspect-[3/2]',
  TOP_BANNER: 'aspect-[4/1]',
};

/** 바꿀 이미지. 파일이면 올리고 `null` 이면 지운다 */
export type ImageChanges = Partial<Record<Language['code'], File | null>>;

/** 올릴 수 없는 파일이면 true */
export const isInvalidImage = (file: File) =>
  file.size > IMAGE_MAX_BYTES || !IMAGE_ACCEPT.split(',').includes(file.type);
