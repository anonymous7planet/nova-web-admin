/** 팝업·배너 등록·수정 폼의 입력 규칙과 서버 값 변환 (규칙은 서버 `AdminDisplayDto` 와 같음) */
import { z } from 'zod';
import {
  DISPLAY_AUDIENCES,
  DISPLAY_SHAPES,
  DISPLAY_SITES,
  type DisplayResponse,
  type SaveRequest,
} from './types';

export const TITLE_MAX = 100;
export const CONTENT_MAX = 1000;
export const BUTTON_MAX = 30;
export const LINK_MAX = 500;
const SORT_MAX = 9999;

/** 언어별 입력칸 이름의 끝 글자. 한국어·영어만 필수다 */
export const LANGUAGES = [
  { code: 'ko', suffix: '', main: true },
  { code: 'en', suffix: 'En', main: true },
  { code: 'ja', suffix: 'Ja', main: false },
  { code: 'zh', suffix: 'Zh', main: false },
] as const;

/** 사이트 안의 주소(`/` 로 시작) 또는 https 주소. `//다른사이트`, `javascript:` 는 막는다 */
const LINK_REGEX = /^(\/(?![/\\])[^\s\\\p{Cc}]*|https:\/\/[^\s\\\p{Cc}]+)$/u;
/** `<input type="datetime-local">` 의 값 */
const DATE_TIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const text = (max: number) => z.string().trim().max(max, 'validation.tooLong');
const requiredTitle = text(TITLE_MAX).min(1, 'validation.required');
const dateTime = z
  .string()
  .min(1, 'validation.required')
  .refine((value) => value === '' || DATE_TIME_REGEX.test(value), 'display:form.dateTime');

export const displaySchema = z
  .object({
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
    sortOrder: z
      .string()
      .trim()
      .min(1, 'validation.required')
      .refine(
        (value) => value === '' || (/^\d+$/.test(value) && Number(value) <= SORT_MAX),
        'display:form.sortRange',
      ),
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
  site: DISPLAY_SITES[0],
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
  sortOrder: '0',
};

/** 서버 일시(`2026-12-24 10:00:00`) → 입력칸 값(`2026-12-24T10:00`). 한국 시간 그대로 둔다 */
const toInputDateTime = (value: string) => value.slice(0, 16).replace(' ', 'T');
const toServerDateTime = (value: string) => `${value.replace('T', ' ')}:00`;

/** 서버 값 → 폼 */
export const toFormValues = (display: DisplayResponse): DisplayFormValues => ({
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
  sortOrder: String(display.sortOrder),
});

/** 폼 → 등록·수정 요청. 빈 글자는 null 로 보낸다 */
export const toSaveRequest = (form: DisplayFormValues): SaveRequest => ({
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
  startAt: toServerDateTime(form.startAt),
  endAt: toServerDateTime(form.endAt),
  sortOrder: Number(form.sortOrder),
});
