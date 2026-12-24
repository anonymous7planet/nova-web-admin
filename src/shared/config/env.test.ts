import { createEnv, readRuntimeEnv } from './env';

describe('createEnv', () => {
  it('값이 없으면 기본값을 쓴다', () => {
    const env = createEnv({});

    expect(env.appName).toBe('Nova Admin');
    expect(env.apiBaseUrl).toBe('');
    expect(env.apiTimeout).toBe(15_000);
    expect(env.defaultLanguage).toBe('ko');
  });

  it('빌드 값을 읽고 숫자는 숫자로 바꾼다', () => {
    const env = createEnv({ VITE_APP_NAME: 'My App', VITE_API_TIMEOUT: '20000' });

    expect(env.appName).toBe('My App');
    expect(env.apiTimeout).toBe(20_000);
  });

  it('실행 값(env.js)이 빌드 값보다 우선한다', () => {
    const env = createEnv(
      { VITE_NOVA_SECRET: 'build', VITE_DEFAULT_LANGUAGE: 'ko' },
      { VITE_NOVA_SECRET: 'runtime', VITE_DEFAULT_LANGUAGE: 'ja' },
    );

    expect(env.novaSecret).toBe('runtime');
    expect(env.defaultLanguage).toBe('ja');
  });

  it('실행 값에 없는 키는 빌드 값을 그대로 쓴다', () => {
    const env = createEnv({ VITE_APP_NAME: 'Build Name' }, { VITE_NOVA_SECRET: 'runtime' });

    expect(env.appName).toBe('Build Name');
  });

  it('지원하지 않는 언어면 오류를 낸다', () => {
    expect(() => createEnv({}, { VITE_DEFAULT_LANGUAGE: 'fr' })).toThrow();
  });

  it('숫자가 아닌 제한 시간이면 오류를 낸다', () => {
    expect(() => createEnv({}, { VITE_API_TIMEOUT: 'abc' })).toThrow();
  });

  it('결과는 바꿀 수 없다', () => {
    expect(Object.isFrozen(createEnv({}))).toBe(true);
  });
});

describe('readRuntimeEnv', () => {
  afterEach(() => {
    delete window.__NOVA_ENV__;
  });

  it('window.__NOVA_ENV__ 가 없으면 빈 객체를 돌려준다', () => {
    expect(readRuntimeEnv()).toEqual({});
  });

  it('window.__NOVA_ENV__ 값을 돌려준다', () => {
    window.__NOVA_ENV__ = { VITE_NOVA_SECRET: 'runtime' };

    expect(readRuntimeEnv()).toEqual({ VITE_NOVA_SECRET: 'runtime' });
  });
});
