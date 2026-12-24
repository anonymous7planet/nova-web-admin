/** 공통 코드 트리를 표의 줄로 펼친다 */
import type { CodeResponse } from './types';

export interface CodeRow {
  code: CodeResponse;
  /** 최상위 0, 하위로 갈수록 1씩 커진다 */
  depth: number;
  /** 상위 코드 중 숨긴 것이 있는지 */
  hiddenByParent: boolean;
}

/** 상위 코드 바로 아래에 하위 코드가 오도록 펼친다 */
export function flattenCodes(
  codes: readonly CodeResponse[],
  depth = 0,
  hiddenByParent = false,
): CodeRow[] {
  return codes.flatMap((code) => [
    { code, depth, hiddenByParent },
    ...flattenCodes(code.children, depth + 1, hiddenByParent || !code.visible),
  ]);
}

/** 그룹 목록 (중복 없이 이름순) */
export function groupsOf(codes: readonly CodeResponse[]): string[] {
  return [...new Set(codes.map(({ groupCode }) => groupCode))].toSorted();
}
