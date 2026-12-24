import i18n, { changeLanguage, getCurrentLanguage } from '.';
import { toSupportedLanguage } from './languages';

describe('i18n', () => {
  it.each([
    ['en-US', 'en'],
    ['zh_TW', 'zh'],
    ['fr-FR', 'ko'],
    [undefined, 'ko'],
  ])('toSupportedLanguage(%s) → %s (게이트웨이 규칙과 같다)', (value, expected) => {
    expect(toSupportedLanguage(value)).toBe(expected);
  });

  it('기본 언어는 한국어다', () => {
    expect(getCurrentLanguage()).toBe('ko');
    expect(i18n.t('button.save')).toBe('저장');
  });

  it('번역이 없는 언어면 한국어 문구를 보여 준다', async () => {
    await changeLanguage('en');
    expect(getCurrentLanguage()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(i18n.t('button.save')).toBe('저장');
  });

  it('변수 넣기', () => {
    expect(i18n.t('home.welcome', { name: '홍길동' })).toBe('홍길동님, 환영합니다');
  });
});
