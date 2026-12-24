/**
 * 코드 Enum 유틸 (nova-api 의 `BaseEnum` 과 짝을 이룬다)
 *
 * nova-api 는 Enum 을 **코드 값**으로 주고받는다. 예: GenderCode.MALE → `"M"`.
 * 프론트에서는 `defineCodes` 로 같은 목록을 한 번 정의하고,
 * 코드 ↔ 이름 변환, 셀렉트 박스 옵션을 여기서 만든다.
 *
 * - `labelKey` 는 번역 키다. 화면에서 `t(labelKey)` 로 언어에 맞게 보여 준다.
 *
 * @example
 * export const GenderCode = defineCodes({
 *   MALE: { code: 'M', labelKey: 'code.gender.M' },
 *   FEMALE: { code: 'F', labelKey: 'code.gender.F' },
 * });
 * type Gender = CodeOf<typeof GenderCode>;     // 'M' | 'F'
 * GenderCode.MALE.code                          // 'M'
 * GenderCode.fromCode('F')?.labelKey            // 'code.gender.F'
 * GenderCode.options(t)                         // [{ value: 'M', label: '남성' }, ...]
 */

export interface CodeItem<C extends string = string> {
  /** 서버와 주고받는 코드 값 */
  readonly code: C;
  /** 화면 표시용 번역 키 */
  readonly labelKey: string;
}

export interface CodeOption<C extends string = string> {
  value: C;
  label: string;
}

type CodeMap = Record<string, CodeItem>;

export type CodeHelpers<M extends CodeMap> = {
  /** 모든 항목 (정의한 순서) */
  readonly items: readonly M[keyof M][];
  /** 모든 코드 값 */
  readonly codes: readonly M[keyof M]['code'][];
  /** 코드 값으로 항목을 찾는다. 없으면 undefined */
  fromCode(code: string | null | undefined): M[keyof M] | undefined;
  /** 정의된 코드인지 확인한다 */
  isValid(code: unknown): code is M[keyof M]['code'];
  /** 셀렉트 박스 옵션을 만든다. `translate` 에 i18n 의 `t` 를 넘긴다 */
  options(translate: (key: string) => string): CodeOption<M[keyof M]['code']>[];
};

/** 코드 정의에서 코드 값 타입만 꺼낸다 */
export type CodeOf<T> = T extends CodeHelpers<infer M> ? M[keyof M]['code'] : never;

export function defineCodes<const M extends CodeMap>(map: M): M & CodeHelpers<M> {
  const items = Object.values(map) as M[keyof M][];
  const byCode = new Map(items.map((item) => [item.code, item]));
  const helpers: CodeHelpers<M> = {
    items,
    codes: items.map((item) => item.code),
    fromCode: (code) => (code == null ? undefined : byCode.get(code)),
    isValid: (code): code is M[keyof M]['code'] => typeof code === 'string' && byCode.has(code),
    options: (translate) =>
      items.map((item) => ({ value: item.code, label: translate(item.labelKey) })),
  };
  return Object.freeze({ ...map, ...helpers });
}
