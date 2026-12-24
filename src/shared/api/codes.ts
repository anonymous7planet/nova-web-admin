/**
 * nova-api `nova-core` 공통 코드 (`com.nova.anonymousplanet.core.constant`)
 *
 * 서버와 같은 코드 값을 쓴다. 기능 전용 코드는 각 기능 폴더(`features/xxx/model`)에 둔다.
 */
import { defineCodes, type CodeOf } from '@/shared/utils/code';

/**
 * 예/아니오 (`YesNoCode`). 서버는 boolean 대신 `"Y"` / `"N"` 으로 주고받는다.
 *
 * @example
 * YesNoCode.YES.code      // 'Y'
 * toYesNo(true)           // 'Y'
 * fromYesNo('N')          // false
 */
export const YesNoCode = defineCodes({
  YES: { code: 'Y', labelKey: 'code.yesNo.Y' },
  NO: { code: 'N', labelKey: 'code.yesNo.N' },
});
export type YesNo = CodeOf<typeof YesNoCode>;

/**
 * boolean 을 서버 코드(`Y`/`N`)로 바꾼다.
 *
 * @example toYesNo(true) // 'Y'
 */
export function toYesNo(value: boolean): YesNo {
  return value ? YesNoCode.YES.code : YesNoCode.NO.code;
}

/**
 * 서버 코드(`Y`/`N`)를 boolean 으로 바꾼다. `Y` 만 true 다.
 *
 * @example fromYesNo('Y') // true
 */
export function fromYesNo(value: string | null | undefined): boolean {
  return value === YesNoCode.YES.code;
}
