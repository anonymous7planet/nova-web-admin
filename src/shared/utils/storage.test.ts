import { createStorage, localStore, STORAGE_PREFIX } from './storage';

describe('storage 유틸', () => {
  afterEach(() => vi.useRealTimers());

  it('객체를 JSON 으로 저장·복원하고 접두사를 붙인다', () => {
    localStore.set('user', { name: '홍길동' });
    expect(localStore.get('user')).toEqual({ name: '홍길동' });
    expect(localStorage.getItem(`${STORAGE_PREFIX}user`)).not.toBeNull();
  });

  it('없는 키는 null', () => {
    expect(localStore.get('none')).toBeNull();
  });

  it('ttl 이 지나면 null 을 돌려주고 지운다', () => {
    vi.useFakeTimers();
    localStore.set('temp', 1, { ttl: 1000 });
    expect(localStore.get('temp')).toBe(1);
    vi.advanceTimersByTime(1001);
    expect(localStore.get('temp')).toBeNull();
    expect(localStorage.getItem(`${STORAGE_PREFIX}temp`)).toBeNull();
  });

  it('clear 는 같은 접두사 값만 지운다', () => {
    localStorage.setItem('other-app', 'keep');
    localStore.set('a', 1);
    localStore.clear();
    expect(localStore.get('a')).toBeNull();
    expect(localStorage.getItem('other-app')).toBe('keep');
  });

  it('저장소를 쓸 수 없으면 메모리에 저장한다', () => {
    const broken = createStorage(() => {
      throw new Error('SecurityError');
    });
    broken.set('k', 'v');
    expect(broken.get('k')).toBe('v');
  });

  it('깨진 JSON 은 null', () => {
    localStorage.setItem(`${STORAGE_PREFIX}broken`, '{not json');
    expect(localStore.get('broken')).toBeNull();
  });
});
