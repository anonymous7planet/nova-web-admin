import { codeSchema, emptyForm, toCreateRequest, toFormValues, toUpdateRequest } from './codeForm';
import { flattenCodes, groupsOf } from './codeTree';
import type { CodeResponse } from './types';

const code = (codeId: string, overrides: Partial<CodeResponse> = {}): CodeResponse => ({
  codeId,
  groupCode: 'REGION',
  parentCodeId: null,
  name: codeId,
  nameEn: codeId,
  nameJa: null,
  nameZh: null,
  sortOrder: 1,
  visible: true,
  children: [],
  ...overrides,
});

describe('공통 코드 트리', () => {
  it('하위 코드를 상위 코드 바로 아래로 펼치고, 상위가 숨겨졌는지 끝까지 전달한다', () => {
    const tree = [
      code('A', {
        visible: false,
        children: [code('A1', { children: [code('A11')] })],
      }),
      code('B'),
    ];
    expect(
      flattenCodes(tree).map(({ code: c, depth, hiddenByParent }) => [
        c.codeId,
        depth,
        hiddenByParent,
      ]),
    ).toEqual([
      ['A', 0, false],
      ['A1', 1, true],
      ['A11', 2, true],
      ['B', 0, false],
    ]);
    expect(flattenCodes([])).toEqual([]);
  });

  it('그룹은 중복 없이 이름순이다', () => {
    expect(groupsOf([code('X', { groupCode: 'Z' }), code('A'), code('B')])).toEqual([
      'REGION',
      'Z',
    ]);
  });
});

describe('공통 코드 폼', () => {
  const valid = { ...emptyForm('region'), codeId: ' region_1 ', name: '서울', nameEn: 'Seoul' };
  const messageOf = (overrides: Partial<typeof valid>) =>
    codeSchema.safeParse({ ...valid, ...overrides }).error?.issues[0]?.message;

  it('소문자는 대문자로 바꾸고, 빈 선택 항목은 null 로 보낸다', () => {
    expect(toCreateRequest(codeSchema.parse(valid))).toEqual({
      codeId: 'REGION_1',
      groupCode: 'REGION',
      parentCodeId: null,
      name: '서울',
      nameEn: 'Seoul',
      nameJa: null,
      nameZh: null,
      sortOrder: 0,
    });
  });

  it('서버 값을 폼으로 바꿨다가 되돌려도 그대로다', () => {
    const { name, nameEn, nameJa, nameZh, sortOrder } = code('A', { nameJa: 'ソウル' });
    expect(toUpdateRequest(toFormValues(code('A', { nameJa: 'ソウル' })))).toEqual({
      name,
      nameEn,
      nameJa,
      nameZh,
      sortOrder,
    });
  });

  it.each([
    [{ codeId: 'A'.repeat(20) }, undefined],
    [{ codeId: 'A'.repeat(21) }, 'validation.tooLong'],
    [{ codeId: '' }, 'validation.required'],
    [{ codeId: '1A' }, 'commonCode:form.codePattern'],
    [{ codeId: 'A-B' }, 'commonCode:form.codePattern'],
    [{ name: '가'.repeat(50) }, undefined],
    [{ name: '가'.repeat(51) }, 'validation.tooLong'],
    [{ nameEn: ' ' }, 'validation.required'],
    [{ sortOrder: '9999' }, undefined],
    [{ sortOrder: '10000' }, 'commonCode:form.sortRange'],
    [{ sortOrder: '-1' }, 'commonCode:form.sortRange'],
    [{ sortOrder: '' }, 'validation.required'],
  ])('%j → %s', (overrides, message) => {
    expect(messageOf(overrides)).toBe(message);
  });
});
