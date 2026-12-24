import {
  DATE_FORMAT,
  diffDays,
  formatDate,
  formatDateTime,
  fromNow,
  getAge,
  isValidDate,
  setDateLocale,
  toServerDateTime,
} from './date';

describe('date 유틸', () => {
  afterEach(() => setDateLocale('ko'));

  it('formatDate: 서버 LocalDateTime 문자열을 원하는 형식으로', () => {
    expect(formatDate('2026-12-11T10:15:30')).toBe('2026-12-11');
    expect(formatDate('2026-12-11T10:15:30', DATE_FORMAT.DATETIME)).toBe('2026-12-11 10:15:30');
    expect(formatDateTime('2026-12-11T10:15:30')).toBe('2026-12-11 10:15');
  });

  it('formatDate: 값이 없거나 잘못되면 fallback', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate('not-a-date', DATE_FORMAT.DATE, '-')).toBe('-');
  });

  it('isValidDate: 형식을 주면 엄격하게 검사', () => {
    expect(isValidDate('2026-02-28', 'YYYY-MM-DD')).toBe(true);
    expect(isValidDate('2026-02-30', 'YYYY-MM-DD')).toBe(false);
    expect(isValidDate('')).toBe(false);
  });

  it('diffDays / getAge', () => {
    expect(diffDays('2026-12-01', '2026-12-25')).toBe(24);
    expect(getAge('2000-12-22', '2026-12-21')).toBe(25);
    expect(getAge('2000-12-21', '2026-12-21')).toBe(26);
  });

  it('fromNow: 언어 설정을 따른다', () => {
    const base = '2026-12-21T09:05:00';
    expect(fromNow('2026-12-21T09:00:00', base)).toBe('5분 전');
    setDateLocale('en');
    expect(fromNow('2026-12-21T09:00:00', base)).toBe('5 minutes ago');
  });

  it('toServerDateTime: 시간대 없는 LocalDateTime 형식', () => {
    expect(toServerDateTime(new Date(2026, 11, 21, 9, 0, 0))).toBe('2026-12-21T09:00:00');
  });
});
