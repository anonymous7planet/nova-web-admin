import {
  clamp,
  formatBytes,
  formatCurrency,
  formatNumber,
  formatPercent,
  toNumber,
} from './number';

describe('number 유틸', () => {
  it('formatNumber: 천 단위 쉼표', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
    expect(formatNumber(1234.567, { maximumFractionDigits: 1 })).toBe('1,234.6');
  });

  it('formatCurrency: 통화 기호', () => {
    expect(formatCurrency(15000)).toBe('₩15,000');
    expect(formatCurrency(9.9, 'USD', 'en-US')).toBe('$9.90');
  });

  it('formatPercent', () => {
    expect(formatPercent(0.256)).toBe('26%');
    expect(formatPercent(0.256, 1)).toBe('25.6%');
  });

  it('clamp: 범위 안으로 맞춘다', () => {
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-1, 0, 10)).toBe(0);
  });

  it('toNumber: 안전한 숫자 변환', () => {
    expect(toNumber('1,234')).toBe(1234);
    expect(toNumber('abc', 0)).toBe(0);
    expect(toNumber('')).toBeNull();
    expect(toNumber(Number.NaN, -1)).toBe(-1);
  });

  it('formatBytes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(10 * 1024 * 1024)).toBe('10 MB');
  });
});
