/**
 * 나무(트리) 모양 코드 다루기 (DB 공통 코드 `CommonCode`)
 *
 * 트리: 상위 코드 아래에 하위 코드가 달린 모양 (예: 지역 > 서울 > 강남구).
 *
 * @example
 * flattenCodeTree(tree);            // [{ code, depth: 0, path: [...] }, ...] 위에서 아래 순서
 * findCodeInTree(tree, 'SEOUL_GN'); // 강남구 코드 (없으면 undefined)
 * codePathOf(tree, 'SEOUL_GN');     // [서울, 강남구]
 */

/** 트리 코드가 가져야 하는 최소 모양 */
export interface TreeCode {
  codeId: string;
  children: TreeCode[];
}

/** 펼친 코드 한 줄 */
export interface FlatCode<T extends TreeCode> {
  code: T;
  /** 깊이 (최상위 0) */
  depth: number;
  /** 최상위부터 자기까지의 코드 */
  path: T[];
}

/** 트리를 위에서 아래 순서(부모 → 자식)로 한 줄로 펼친다 */
export function flattenCodeTree<T extends TreeCode>(tree: readonly T[]): FlatCode<T>[] {
  const result: FlatCode<T>[] = [];
  const walk = (codes: readonly T[], parents: T[]) => {
    for (const code of codes) {
      const path = [...parents, code];
      result.push({ code, depth: parents.length, path });
      walk(code.children as T[], path);
    }
  };
  walk(tree, []);
  return result;
}

/** 코드 ID 로 트리 어디에 있든 찾는다 */
export function findCodeInTree<T extends TreeCode>(
  tree: readonly T[],
  codeId: string | null | undefined,
): T | undefined {
  if (!codeId) return undefined;
  return codePathOf(tree, codeId).at(-1);
}

/** 최상위부터 그 코드까지의 경로. 없으면 빈 배열 */
export function codePathOf<T extends TreeCode>(tree: readonly T[], codeId: string): T[] {
  for (const code of tree) {
    if (code.codeId === codeId) return [code];
    const rest = codePathOf(code.children as T[], codeId);
    if (rest.length > 0) return [code, ...rest];
  }
  return [];
}
