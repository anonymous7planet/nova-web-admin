import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createQueryClient } from '@/app/queryClient';
import { CODE_API } from '@/shared/api/enumCodes';
import { changeLanguage } from '@/shared/i18n';
import { useEnumCodes } from './useEnumCodes';

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={createQueryClient()}>{children}</QueryClientProvider>;
}

describe('useEnumCodes', () => {
  it('주소: 코드 이름을 넣은 서버 주소를 만든다', () => {
    expect(CODE_API.ENUM('bodyType')).toBe('/api/system/v1/codes/enums/bodyType');
  });

  it('서버 코드를 { value, label } 목록으로 돌려준다', async () => {
    const { result } = renderHook(() => useEnumCodes('maritalStatus'), { wrapper });
    expect(result.current.options).toEqual([]); // 받기 전에는 빈 목록
    await waitFor(() =>
      expect(result.current.options).toEqual([
        { value: 'SINGLE', label: '미혼' },
        { value: 'DIVORCED', label: '돌싱' },
      ]),
    );
    expect(result.current.labelOf('DIVORCED')).toBe('돌싱');
    expect(result.current.labelOf('UNKNOWN')).toBe('UNKNOWN');
  });

  it('없는 코드 이름이면 오류 상태가 되고 목록은 비어 있다', async () => {
    const { result } = renderHook(() => useEnumCodes('nothing'), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.options).toEqual([]);
  });
});

describe('useEnumCodes 언어', () => {
  afterEach(async () => {
    await changeLanguage('ko');
  });

  it('화면 언어를 바꾸면 그 언어 이름으로 다시 받는다', async () => {
    const { result } = renderHook(() => useEnumCodes('maritalStatus'), { wrapper });
    await waitFor(() => expect(result.current.labelOf('SINGLE')).toBe('미혼'));

    await act(() => changeLanguage('en'));

    await waitFor(() => expect(result.current.labelOf('SINGLE')).toBe('Single'));
    // 다시 받는 동안에도 목록이 비지 않는다 (이전 언어 목록 유지)
    expect(result.current.options).toHaveLength(2);
  });
});
