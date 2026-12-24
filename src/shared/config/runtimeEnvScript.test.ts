/// <reference types="node" />
/**
 * docker/40-nova-runtime-env.sh 검사: 컨테이너가 만드는 env.js 를 실제로 읽어 env 까지 이어지는지 확인한다.
 * Windows 에는 sh 가 없을 수 있어 건너뛴다 (CI 는 Linux 에서 실행).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { createEnv } from './env';

const SCRIPT = resolve(process.cwd(), 'docker/40-nova-runtime-env.sh');

/** 스크립트를 주어진 환경 변수로 실행하고, 만들어진 env.js 의 window.__NOVA_ENV__ 를 돌려준다 */
function runScript(vars: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'nova-env-'));
  const target = join(dir, 'env.js');
  try {
    const stdout = execFileSync('sh', [SCRIPT], {
      env: { PATH: process.env.PATH, NOVA_ENV_JS_PATH: target, ...vars },
      encoding: 'utf8',
    });
    const window: { __NOVA_ENV__?: Record<string, string> } = {};
    runInNewContext(readFileSync(target, 'utf8'), { window });
    return { stdout, runtime: window.__NOVA_ENV__ ?? {} };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe.skipIf(process.platform === 'win32')('40-nova-runtime-env.sh', () => {
  it('VITE_ 로 시작하는 환경 변수만 담는다', () => {
    const { runtime } = runScript({
      VITE_APP_NAME: 'Nova',
      VITE_NOVA_SECRET: 'nova-web',
      NOVA_API_UPSTREAM: 'http://gateway:8080',
      HOME: '/root',
    });

    expect(runtime).toEqual({ VITE_APP_NAME: 'Nova', VITE_NOVA_SECRET: 'nova-web' });
  });

  it('VITE_ 값이 없으면 빈 객체를 만든다', () => {
    expect(runScript({}).runtime).toEqual({});
  });

  it('한 줄 값에 따옴표·역슬래시·꺾쇠가 있어도 그대로 전달된다', () => {
    const tricky = 'Nova "Web" \\ </script>';

    expect(runScript({ VITE_APP_NAME: tricky }).runtime).toEqual({ VITE_APP_NAME: tricky });
  });

  it('여러 줄 값에 따옴표·역슬래시·줄바꿈·꺾쇠가 있어도 그대로 전달된다', () => {
    const tricky = 'a"b\\c\nd</script><b>';

    expect(runScript({ VITE_APP_NAME: tricky }).runtime).toEqual({ VITE_APP_NAME: tricky });
  });

  it('빈 값도 그대로 전달한다', () => {
    expect(runScript({ VITE_API_BASE_URL: '' }).runtime).toEqual({ VITE_API_BASE_URL: '' });
  });

  it('로그에는 값이 아니라 개수만 출력한다', () => {
    const { stdout } = runScript({ VITE_NOVA_SECRET: 'do-not-print' });

    expect(stdout).toContain('1개');
    expect(stdout).not.toContain('do-not-print');
  });

  it('만든 값이 createEnv 에서 빌드 값보다 우선한다', () => {
    const { runtime } = runScript({ VITE_DEFAULT_LANGUAGE: 'en', VITE_API_TIMEOUT: '30000' });
    const env = createEnv({ VITE_DEFAULT_LANGUAGE: 'ko' }, runtime);

    expect(env.defaultLanguage).toBe('en');
    expect(env.apiTimeout).toBe(30_000);
  });
});
