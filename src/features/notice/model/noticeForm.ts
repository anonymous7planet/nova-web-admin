/** 공지사항 등록·수정 폼의 입력 규칙과 서버 값 변환 (규칙은 서버 `NoticeDto` 와 같음) */
import { z } from 'zod';
import {
  fromInputDateTime,
  INPUT_DATE_TIME_REGEX,
  toInputDateTime,
} from '@/shared/utils/siteContent';
import type { NoticeResponse, SaveRequest } from './types';

export const TITLE_MAX = 100;
export const CONTENT_MAX = 5000;

const text = (max: number) => z.string().trim().max(max, 'validation.tooLong');
const required = (max: number) => text(max).min(1, 'validation.required');

export const noticeSchema = z.object({
  site: z.string().min(1, 'validation.select'),
  title: required(TITLE_MAX),
  titleEn: required(TITLE_MAX),
  titleJa: text(TITLE_MAX),
  titleZh: text(TITLE_MAX),
  content: required(CONTENT_MAX),
  contentEn: required(CONTENT_MAX),
  contentJa: text(CONTENT_MAX),
  contentZh: text(CONTENT_MAX),
  pinned: z.boolean(),
  publishAt: z
    .string()
    .min(1, 'validation.required')
    .refine((value) => value === '' || INPUT_DATE_TIME_REGEX.test(value), 'notice:form.dateTime'),
});
export type NoticeFormValues = z.infer<typeof noticeSchema>;

export const EMPTY_FORM: NoticeFormValues = {
  // 어느 사이트에 나갈지 직접 고르게 한다
  site: '',
  title: '',
  titleEn: '',
  titleJa: '',
  titleZh: '',
  content: '',
  contentEn: '',
  contentJa: '',
  contentZh: '',
  pinned: false,
  publishAt: '',
};

/** 서버 값 → 폼 */
export const toFormValues = (notice: NoticeResponse): NoticeFormValues => ({
  site: notice.site,
  title: notice.title,
  titleEn: notice.titleEn,
  titleJa: notice.titleJa ?? '',
  titleZh: notice.titleZh ?? '',
  content: notice.content,
  contentEn: notice.contentEn,
  contentJa: notice.contentJa ?? '',
  contentZh: notice.contentZh ?? '',
  pinned: notice.pinned,
  publishAt: toInputDateTime(notice.publishAt),
});

/** 폼 → 등록·수정 요청. 빈 글자는 null 로 보낸다 */
export const toSaveRequest = (form: NoticeFormValues): SaveRequest => ({
  ...form,
  titleJa: form.titleJa || null,
  titleZh: form.titleZh || null,
  contentJa: form.contentJa || null,
  contentZh: form.contentZh || null,
  publishAt: fromInputDateTime(form.publishAt),
});
