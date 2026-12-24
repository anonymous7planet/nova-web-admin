import { buildQueryString, joinPath, parseQueryString } from './url';

describe('url 유틸', () => {
  it('buildQueryString: 빈 값은 빼고 배열은 반복한다', () => {
    expect(buildQueryString({ page: 1, keyword: '', size: null, tags: ['a', 'b'] })).toBe(
      'page=1&tags=a&tags=b',
    );
    expect(buildQueryString({ q: '한글 검색' })).toBe('q=%ED%95%9C%EA%B8%80+%EA%B2%80%EC%83%89');
  });

  it('parseQueryString: 같은 키는 배열', () => {
    expect(parseQueryString('?page=1&tags=a&tags=b')).toEqual({ page: '1', tags: ['a', 'b'] });
  });

  it('joinPath: 슬래시를 하나로', () => {
    expect(joinPath('/api/', '/auth', 'v1/login')).toBe('/api/auth/v1/login');
    expect(joinPath('http://localhost:8080/', 'api')).toBe('http://localhost:8080/api');
  });
});
