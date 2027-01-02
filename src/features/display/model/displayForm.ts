/** 팝업·배너 등록·수정 폼의 입력 규칙과 서버 값 변환 (규칙은 서버 `AdminDisplayDto` 와 같음) */
import { z } from 'zod';
import {
  fromInputDateTime,
  INPUT_DATE_TIME_REGEX,
  toInputDateTime,
} from '@/shared/utils/siteContent';
import {
  DISPLAY_AUDIENCES,
  DISPLAY_CONTENT_TYPES,
  DISPLAY_SHAPES,
  type DisplayResponse,
  type SaveRequest,
} from './types';

export const TITLE_MAX = 100;
export const CONTENT_MAX = 1000;
export const BUTTON_MAX = 30;
export const LINK_MAX = 500;
/** 순서는 1~10 에서 고른다 (서버는 0~9999 를 받는다) */
export const SORT_ORDERS = Array.from({ length: 10 }, (_, index) => String(index + 1));

/** 사이트 안의 주소(`/` 로 시작) 또는 https 주소. `//다른사이트`, `javascript:` 는 막는다 */
const LINK_REGEX = /^(\/(?![/\\])[^\s\\\p{Cc}]*|https:\/\/[^\s\\\p{Cc}]+)$/u;

const text = (max: number) => z.string().trim().max(max, 'validation.tooLong');
const requiredTitle = text(TITLE_MAX).min(1, 'validation.required');
const dateTime = z
  .string()
  .min(1, 'validation.required')
  .refine((value) => value === '' || INPUT_DATE_TIME_REGEX.test(value), 'display:form.dateTime');

export const displaySchema = z
  .object({
    contentType: z.enum(DISPLAY_CONTENT_TYPES),
    site: z.string().min(1, 'validation.select'),
    shape: z.enum(DISPLAY_SHAPES),
    audience: z.enum(DISPLAY_AUDIENCES),
    title: requiredTitle,
    titleEn: requiredTitle,
    titleJa: text(TITLE_MAX),
    titleZh: text(TITLE_MAX),
    content: text(CONTENT_MAX),
    contentEn: text(CONTENT_MAX),
    contentJa: text(CONTENT_MAX),
    contentZh: text(CONTENT_MAX),
    buttonText: text(BUTTON_MAX),
    buttonTextEn: text(BUTTON_MAX),
    buttonTextJa: text(BUTTON_MAX),
    buttonTextZh: text(BUTTON_MAX),
    linkUrl: text(LINK_MAX).refine(
      (value) => value === '' || LINK_REGEX.test(value),
      'display:form.link',
    ),
    startAt: dateTime,
    endAt: dateTime,
    sortOrder: z.string().refine((value) => SORT_ORDERS.includes(value), 'validation.select'),
  })
  // 여러 칸을 함께 봐야 아는 규칙
  .superRefine((form, context) => {
    const requireAll = (
      fields: readonly ('content' | 'contentEn' | 'buttonText' | 'buttonTextEn' | 'linkUrl')[],
      message: string,
    ) => {
      for (const field of fields) {
        if (form[field] === '') context.addIssue({ code: 'custom', path: [field], message });
      }
    };
    // 모양이 같은 글자라 앞뒤를 바로 비교할 수 있다
    if (form.startAt !== '' && form.endAt !== '' && form.startAt >= form.endAt) {
      context.addIssue({ code: 'custom', path: ['endAt'], message: 'display:form.periodOrder' });
    }
    // 이미지 종류는 본문·버튼 없이 링크만 쓴다
    if (form.contentType === 'IMAGE') return;
    if (form.shape !== 'TOP_BANNER') {
      requireAll(['content', 'contentEn'], 'display:form.contentRequired');
    }
    const { buttonText, buttonTextEn, buttonTextJa, buttonTextZh, linkUrl } = form;
    if ([buttonText, buttonTextEn, buttonTextJa, buttonTextZh, linkUrl].some((v) => v !== '')) {
      requireAll(['buttonText', 'buttonTextEn', 'linkUrl'], 'display:form.buttonIncomplete');
    }
  });
export type DisplayFormValues = z.infer<typeof displaySchema>;

export const EMPTY_FORM: DisplayFormValues = {
  contentType: 'TEXT',
  // 어느 사이트에 나갈지 직접 고르게 한다
  site: '',
  shape: 'CENTER_POPUP',
  audience: 'ALL',
  title: '',
  titleEn: '',
  titleJa: '',
  titleZh: '',
  content: '',
  contentEn: '',
  contentJa: '',
  contentZh: '',
  buttonText: '',
  buttonTextEn: '',
  buttonTextJa: '',
  buttonTextZh: '',
  linkUrl: '',
  startAt: '',
  endAt: '',
  sortOrder: '1',
};

/** 서버 값 → 폼 */
export const toFormValues = (display: DisplayResponse): DisplayFormValues => ({
  contentType: display.contentType,
  site: display.site,
  shape: display.shape,
  audience: display.audience,
  title: display.title,
  titleEn: display.titleEn,
  titleJa: display.titleJa ?? '',
  titleZh: display.titleZh ?? '',
  content: display.content ?? '',
  contentEn: display.contentEn ?? '',
  contentJa: display.contentJa ?? '',
  contentZh: display.contentZh ?? '',
  buttonText: display.buttonText ?? '',
  buttonTextEn: display.buttonTextEn ?? '',
  buttonTextJa: display.buttonTextJa ?? '',
  buttonTextZh: display.buttonTextZh ?? '',
  linkUrl: display.linkUrl ?? '',
  startAt: toInputDateTime(display.startAt),
  endAt: toInputDateTime(display.endAt),
  // 1~10 밖의 예전 값은 다시 고르게 한다
  sortOrder: SORT_ORDERS.includes(String(display.sortOrder)) ? String(display.sortOrder) : '',
});

/** 폼 → 등록·수정 요청. 빈 글자는 null 로 보낸다 */
export const toSaveRequest = (values: DisplayFormValues): SaveRequest => {
  // 이미지 종류는 숨긴 본문·버튼 칸의 값을 보내지 않는다
  const form =
    values.contentType === 'IMAGE'
      ? {
          ...values,
          content: '',
          contentEn: '',
          contentJa: '',
          contentZh: '',
          buttonText: '',
          buttonTextEn: '',
          buttonTextJa: '',
          buttonTextZh: '',
        }
      : values;
  return {
    ...form,
    titleJa: form.titleJa || null,
    titleZh: form.titleZh || null,
    content: form.content || null,
    contentEn: form.contentEn || null,
    contentJa: form.contentJa || null,
    contentZh: form.contentZh || null,
    buttonText: form.buttonText || null,
    buttonTextEn: form.buttonTextEn || null,
    buttonTextJa: form.buttonTextJa || null,
    buttonTextZh: form.buttonTextZh || null,
    linkUrl: form.linkUrl || null,
    startAt: fromInputDateTime(form.startAt),
    endAt: fromInputDateTime(form.endAt),
    sortOrder: Number(form.sortOrder),
  };
};
