import { generateId, getOsType, isMobileDevice } from './device';

describe('device 유틸', () => {
  it.each([
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Windows'],
    ['Mozilla/5.0 (Linux; Android 14; SM-G988N)', 'Android'],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)', 'iOS'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)', 'macOS'],
    ['curl/8.0', 'Unknown'],
  ])('getOsType(%s) → %s', (ua, expected) => {
    expect(getOsType(ua)).toBe(expected);
  });

  it('isMobileDevice', () => {
    expect(isMobileDevice('Mozilla/5.0 (Linux; Android 14; SM-G988N) Mobile')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (Windows NT 10.0)')).toBe(false);
  });

  it('generateId: UUID 형식', () => {
    expect(generateId()).toMatch(/^[0-9a-f-]{36}$/);
  });
});
