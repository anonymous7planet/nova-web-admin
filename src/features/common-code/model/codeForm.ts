/** 공통 코드 추가·수정 폼의 입력 규칙과 서버 값 변환 (규칙은 서버 `AdminCodeDto` 와 같음) */
import { z } from 'zod';
import type { CodeResponse, CreateRequest, UpdateRequest } from './types';

const CODE_REGEX = /^[A-Z][A-Z0-9_]*$/;
const SORT_MAX = 9999;

/** 소문자로 입력해도 대문자로 바꾼다 */
const codeText = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, 'validation.required')
  .max(20, 'validation.tooLong')
  .refine((value) => value === '' || CODE_REGEX.test(value), 'commonCode:form.codePattern');
const optionalName = z.string().trim().max(50, 'validation.tooLong');
const requiredName = optionalName.min(1, 'validation.required');

export const codeSchema = z.object({
  codeId: codeText,
  groupCode: codeText,
  parentCodeId: z.string(),
  name: requiredName,
  nameEn: requiredName,
  nameJa: optionalName,
  nameZh: optionalName,
  sortOrder: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .refine(
      (value) => value === '' || (/^\d+$/.test(value) && Number(value) <= SORT_MAX),
      'commonCode:form.sortRange',
    ),
});
export type CodeFormValues = z.infer<typeof codeSchema>;

/** 추가할 때의 처음 값. 보고 있던 그룹을 채워 둔다 */
export const emptyForm = (groupCode: string): CodeFormValues => ({
  codeId: '',
  groupCode,
  parentCodeId: '',
  name: '',
  nameEn: '',
  nameJa: '',
  nameZh: '',
  sortOrder: '0',
});

/** 서버 값 → 폼 */
export const toFormValues = (code: CodeResponse): CodeFormValues => ({
  codeId: code.codeId,
  groupCode: code.groupCode,
  parentCodeId: code.parentCodeId ?? '',
  name: code.name,
  nameEn: code.nameEn,
  nameJa: code.nameJa ?? '',
  nameZh: code.nameZh ?? '',
  sortOrder: String(code.sortOrder ?? 0),
});

/** 폼 → 수정 요청. 통째로 바뀌므로 모든 항목을 보낸다 */
export const toUpdateRequest = (form: CodeFormValues): UpdateRequest => ({
  name: form.name,
  nameEn: form.nameEn,
  nameJa: form.nameJa || null,
  nameZh: form.nameZh || null,
  sortOrder: Number(form.sortOrder),
});

/** 폼 → 추가 요청 */
export const toCreateRequest = (form: CodeFormValues): CreateRequest => ({
  codeId: form.codeId,
  groupCode: form.groupCode,
  parentCodeId: form.parentCodeId || null,
  ...toUpdateRequest(form),
});
