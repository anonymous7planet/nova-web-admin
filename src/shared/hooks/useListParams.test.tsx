import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { parseListParams, useListParams, writeListParams } from './useListParams';

const DEFAULTS = { page: 0, size: 10, keyword: '', sort: 'createdAt,desc' };

describe('parseListParams', () => {
  it('없는 값은 기본값, 숫자 기본값은 숫자로 읽는다', () => {
    expect(parseListParams(new URLSearchParams('page=2&keyword=공지'), DEFAULTS)).toEqual({
      page: 2,
      size: 10,
      keyword: '공지',
      sort: 'createdAt,desc',
    });
  });

  it('잘못된 숫자(글자·음수)는 기본값, 소수는 버린다', () => {
    expect(parseListParams(new URLSearchParams('page=abc&size=-5'), DEFAULTS)).toMatchObject({
      page: 0,
      size: 10,
    });
    expect(parseListParams(new URLSearchParams('page=2.7'), DEFAULTS).page).toBe(2);
  });
});

describe('writeListParams', () => {
  it('기본값·빈 값은 지우고, 기본값에 없는 쿼리는 그대로 둔다', () => {
    const next = writeListParams(
      new URLSearchParams('tab=info&page=3'),
      { page: 0, size: 20, keyword: '', sort: 'createdAt,desc' },
      DEFAULTS,
    );
    expect(next.toString()).toBe('tab=info&size=20');
  });
});

function setup(initial = '/posts') {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initial]}>{children}</MemoryRouter>
  );
  return renderHook(
    () => {
      const list = useListParams(DEFAULTS);
      return { list, search: useLocation().search };
    },
    { wrapper },
  );
}

describe('useListParams', () => {
  it('주소에서 값을 읽는다', () => {
    const { result } = setup('/posts?page=1&keyword=abc');
    expect(result.current.list.params).toMatchObject({ page: 1, keyword: 'abc' });
    expect(result.current.list.isFiltered).toBe(true);
  });

  it('조건을 바꾸면 주소에 쓰고 페이지는 처음으로 돌아간다', () => {
    const { result } = setup('/posts?page=3');
    act(() => result.current.list.set({ keyword: '공지' }));
    expect(result.current.list.params).toMatchObject({ page: 0, keyword: '공지' });
    expect(new URLSearchParams(result.current.search).get('page')).toBeNull();
  });

  it('setPage 는 페이지만 바꾼다', () => {
    const { result } = setup('/posts?keyword=abc');
    act(() => result.current.list.setPage(2));
    expect(result.current.list.params).toMatchObject({ page: 2, keyword: 'abc' });
  });

  it('reset 은 모든 조건을 지운다 (page 만 있으면 isFiltered 아님)', () => {
    const { result } = setup('/posts?page=2&keyword=abc&size=20');
    act(() => result.current.list.reset());
    expect(result.current.search).toBe('');
    expect(result.current.list.params).toEqual(DEFAULTS);

    act(() => result.current.list.setPage(1));
    expect(result.current.list.isFiltered).toBe(false);
  });
});
