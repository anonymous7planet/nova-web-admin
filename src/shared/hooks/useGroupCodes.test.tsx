import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createQueryClient } from '@/app/queryClient';
import { CODE_API } from '@/shared/api/enumCodes';
import { changeLanguage } from '@/shared/i18n';
import { useGroupCodes } from './useGroupCodes';

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={createQueryClient()}>{children}</QueryClientProvider>;
}

describe('useGroupCodes', () => {
  afterEach(async () => {
    await changeLanguage('ko');
  });

  it('주소: 그룹 이름을 넣은 서버 주소를 만든다', () => {
    expect(CODE_API.GROUP('REGION')).toBe('/api/system/v1/codes/groups/REGION');
  });

  it('최상위 코드와 하위 코드를 { value, label } 목록으로 돌려준다', async () => {
    const { result } = renderHook(() => useGroupCodes('REGION'), { wrapper });
    expect(result.current.options).toEqual([]); // 받기 전에는 빈 목록

    await waitFor(() =>
      expect(result.current.options).toEqual([
        { value: 'SEOUL', label: '서울' },
        { value: 'BUSAN', label: '부산' },
      ]),
    );
    expect(result.current.childOptionsOf('SEOUL')).toEqual([
      { value: 'SEOUL_GN', label: '강남구' },
      { value: 'SEOUL_MP', label: '마포구' },
    ]);
    expect(result.current.childOptionsOf('BUSAN')).toEqual([]);
    expect(result.current.childOptionsOf(null)).toEqual([]);
    expect(result.current.labelOf('SEOUL_MP')).toBe('마포구');
    expect(result.current.labelOf('UNKNOWN')).toBe('UNKNOWN');
  });

  it('화면 언어를 바꾸면 그 언어로 다시 받고, 이름이 없으면 코드 ID 를 보여 준다', async () => {
    const { result } = renderHook(() => useGroupCodes('REGION'), { wrapper });
    await waitFor(() => expect(result.current.labelOf('SEOUL')).toBe('서울'));

    await act(() => changeLanguage('en'));

    await waitFor(() => expect(result.current.labelOf('SEOUL')).toBe('Seoul'));
    expect(result.current.labelOf('SEOUL_GN')).toBe('Gangnam-gu');
    // 영어 이름이 DB에 없는 코드
    expect(result.current.labelOf('SEOUL_MP')).toBe('SEOUL_MP');
  });

  it('코드가 없는 그룹이면 빈 목록이다', async () => {
    const { result } = renderHook(() => useGroupCodes('NOTHING'), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.options).toEqual([]);
    expect(result.current.isError).toBe(false);
  });
});
