import { getDeviceId } from './deviceId';

describe('getDeviceId', () => {
  it('처음 한 번 만들고 이후에는 같은 값을 돌려준다', () => {
    const first = getDeviceId();
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(getDeviceId()).toBe(first);
  });
});
