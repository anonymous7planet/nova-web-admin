/**
 * DB 공통 코드 그룹을 받아 화면에 쓰기 좋은 형태로 돌려준다 (`GET /api/system/v1/codes/groups/{그룹}`)
 *
 * - 서버 관리자가 DB에서 관리하는 코드다 (예: 관심사, 지역). 하위 코드가 있는 나무(트리) 모양.
 * - 이름은 화면 언어로 받는다. 언어를 바꾸면 그 언어로 다시 받는다 (`useEnumCodes` 와 같음)
 * - 그 언어 이름이 비어 있으면 코드 ID 를 대신 보여 준다
 *
 * @example
 * const region = useGroupCodes('REGION');
 * <Select options={region.options} />                 // 최상위 코드 (예: 시/도)
 * <Select options={region.childOptionsOf(cityId)} />  // 고른 코드의 하위 (예: 구/군)
 * region.labelOf('SEOUL_GN');                          // '강남구'
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchGroupCodes, type CommonCode } from '@/shared/api/enumCodes';
import { findCodeInTree } from '@/shared/utils/codeTree';
import { useCodeLanguage } from './useCodeLanguage';
import type { CodeOption } from './useEnumCodes';

/** 코드 이름 (그 언어 이름이 없으면 코드 ID) */
const nameOf = (code: CommonCode) => code.codeName || code.codeId;

const toOptions = (codes: readonly CommonCode[]): CodeOption[] =>
  codes.map((code) => ({ value: code.codeId, label: nameOf(code) }));

export function useGroupCodes(groupCode: string) {
  const language = useCodeLanguage();
  const query = useQuery({
    queryKey: ['codes', 'groups', groupCode, language],
    queryFn: () => fetchGroupCodes(groupCode),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const codes: CommonCode[] = useMemo(() => query.data ?? [], [query.data]);
  const options = useMemo(() => toOptions(codes), [codes]);

  return {
    /** 서버가 준 트리 그대로 (최상위 코드 목록) */
    codes,
    /** 최상위 코드의 `{ value, label }` 목록 */
    options,
    /** 그 코드의 하위 코드 목록. 코드가 없으면 빈 배열 */
    childOptionsOf: (codeId: string | null | undefined) =>
      toOptions(findCodeInTree(codes, codeId)?.children ?? []),
    /** 코드 ID 로 이름 찾기 (트리 어디에 있든). 모르는 값이면 코드 ID 를 그대로 */
    labelOf: (codeId: string | null | undefined) => {
      const code = findCodeInTree(codes, codeId);
      return code ? nameOf(code) : (codeId ?? '');
    },
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
