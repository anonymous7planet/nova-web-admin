import { codePathOf, findCodeInTree, flattenCodeTree, type TreeCode } from './codeTree';

const code = (codeId: string, children: TreeCode[] = []): TreeCode => ({ codeId, children });
const tree = [code('SEOUL', [code('GANGNAM', [code('YEOKSAM')]), code('MAPO')]), code('BUSAN')];

describe('flattenCodeTree', () => {
  it('부모 → 자식 순서로 펼치고 깊이·경로를 붙인다', () => {
    const flat = flattenCodeTree(tree);
    expect(flat.map((f) => `${f.depth}:${f.code.codeId}`)).toEqual([
      '0:SEOUL',
      '1:GANGNAM',
      '2:YEOKSAM',
      '1:MAPO',
      '0:BUSAN',
    ]);
    expect(flat[2]?.path.map((c) => c.codeId)).toEqual(['SEOUL', 'GANGNAM', 'YEOKSAM']);
  });

  it('빈 트리는 빈 배열', () => {
    expect(flattenCodeTree([])).toEqual([]);
  });
});

describe('findCodeInTree / codePathOf', () => {
  it('깊이와 상관없이 코드를 찾는다', () => {
    expect(findCodeInTree(tree, 'YEOKSAM')?.codeId).toBe('YEOKSAM');
    expect(findCodeInTree(tree, 'BUSAN')?.codeId).toBe('BUSAN');
  });

  it('없거나 빈 값이면 undefined', () => {
    expect(findCodeInTree(tree, 'NOPE')).toBeUndefined();
    expect(findCodeInTree(tree, null)).toBeUndefined();
    expect(findCodeInTree(tree, '')).toBeUndefined();
  });

  it('최상위부터의 경로를 돌려준다', () => {
    expect(codePathOf(tree, 'YEOKSAM').map((c) => c.codeId)).toEqual([
      'SEOUL',
      'GANGNAM',
      'YEOKSAM',
    ]);
    expect(codePathOf(tree, 'NOPE')).toEqual([]);
  });
});
