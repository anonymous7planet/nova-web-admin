/**
 * 서버 코드 목록을 받아 선택 상자·체크 목록에 쓰기 좋은 형태로 돌려준다.
 *
 * - 코드는 거의 바뀌지 않으므로 한 번 받으면 화면을 옮겨도 다시 받지 않는다 (`staleTime: Infinity`)
 * - 표시 이름은 서버가 화면 언어로 준다. 언어를 바꾸면 그 언어로 다시 받는다 (언어별로 따로 기억)
 *   다시 받는 동안에는 이전 언어 목록을 그대로 보여 준다 (선택 상자가 비지 않게)
 * - 처음 받는 중이거나 실패하면 `options` 는 빈 배열이다
 *
 * @example
 * const bodyType = useEnumCodes('bodyType');
 * <Select options={bodyType.options} disabled={bodyType.isLoading} />
 * bodyType.labelOf('SLIM'); // '마른'
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchEnumCodes, type EnumCode } from '@/shared/api/enumCodes';
import { useCodeLanguage } from './useCodeLanguage';

/** 선택 상자용 항목 */
export interface CodeOption {
  value: string;
  label: string;
}

export interface UseEnumCodesOptions {
  /** 실패해도 공통 오류 안내를 띄우지 않는다. 코드 값으로 대신 보여 줄 수 있는 조회 화면용 */
  silent?: boolean;
}

export function useEnumCodes(enumName: string, { silent = false }: UseEnumCodesOptions = {}) {
  const language = useCodeLanguage();
  const query = useQuery({
    queryKey: ['codes', 'enums', enumName, language],
    queryFn: () => fetchEnumCodes(enumName),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    gcTime: Infinity,
    meta: { skipGlobalErrorHandler: silent },
  });

  const codes: EnumCode[] = useMemo(() => query.data?.codes ?? [], [query.data]);
  const options: CodeOption[] = useMemo(
    () => codes.map((item) => ({ value: item.code, label: item.desc })),
    [codes],
  );

  return {
    /** 서버가 준 코드 그대로 */
    codes,
    /** `{ value, label }` 목록 */
    options,
    /** 코드 값으로 표시 이름 찾기. 모르는 값이면 코드 값을 그대로 */
    labelOf: (code: string | null | undefined) =>
      codes.find((item) => item.code === code)?.desc ?? code ?? '',
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
