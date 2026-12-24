/**
 * 환경 변수 모음 (Spring의 `@ConfigurationProperties` 같은 역할)
 *
 * - `import.meta.env` 를 코드 곳곳에서 직접 읽지 말고 이 객체만 사용한다.
 * - 앱이 시작할 때 zod 로 값을 검사해, 잘못된 값이면 바로 알 수 있게 한다.
 *
 * 값을 읽는 순서 (뒤에 있는 값이 이긴다)
 * 1. 빌드할 때 넣은 값: `.env`, `.env.production` 등 (`import.meta.env`)
 * 2. 실행할 때 넣은 값: `/env.js` 의 `window.__NOVA_ENV__`
 *    - Docker 컨테이너가 시작할 때 `VITE_*` 환경 변수로 이 파일을 만든다 (`docker/40-nova-runtime-env.sh`)
 *    - 그래서 이미지 하나를 개발·운영에 그대로 쓰고, 환경 값만 바꿔 띄울 수 있다
 *
 * @example
 * import { env } from '@/shared/config/env';
 * axios.create({ baseURL: env.apiBaseUrl });
 */
import { z } from 'zod';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@/shared/i18n/languages';

const envSchema = z.object({
  VITE_APP_NAME: z.string().default('Nova Admin'),
  VITE_API_BASE_URL: z.string().default(''),
  VITE_NOVA_SECRET: z.string().default(''),
  VITE_API_TIMEOUT: z.coerce.number().int().positive().default(15_000),
  VITE_DEFAULT_LANGUAGE: z.enum(SUPPORTED_LANGUAGES).default(DEFAULT_LANGUAGE),
});

/** 환경 값 원본 (키: `VITE_*`, 값: 문자열) */
export type EnvSource = Readonly<Record<string, unknown>>;

/**
 * 실행할 때 넣은 환경 값(`window.__NOVA_ENV__`)을 읽는다. 없으면 빈 객체를 돌려준다.
 *
 * @example
 * // env.js: window.__NOVA_ENV__ = { "VITE_NOVA_SECRET": "nova-web-admin" };
 * readRuntimeEnv(); // { VITE_NOVA_SECRET: 'nova-web-admin' }
 */
export function readRuntimeEnv(): EnvSource {
  if (typeof window === 'undefined') return {};
  const runtime = window.__NOVA_ENV__;
  return runtime !== null && typeof runtime === 'object' ? runtime : {};
}

/**
 * 빌드 값과 실행 값을 합쳐 검사한 뒤, 앱에서 쓰는 설정 객체를 만든다. 실행 값이 빌드 값보다 우선한다.
 *
 * @param buildEnv 빌드할 때 들어간 값 (`import.meta.env`)
 * @param runtimeEnv 실행할 때 넣은 값 (`window.__NOVA_ENV__`)
 * @throws {z.ZodError} 값 형식이 틀리면 (예: 지원하지 않는 언어)
 *
 * @example
 * createEnv({ VITE_API_TIMEOUT: '15000' }, { VITE_API_TIMEOUT: '20000' }).apiTimeout; // 20000
 */
export function createEnv(buildEnv: EnvSource, runtimeEnv: EnvSource = {}) {
  const parsed = envSchema.parse({ ...buildEnv, ...runtimeEnv });

  return Object.freeze({
    appName: parsed.VITE_APP_NAME,
    apiBaseUrl: parsed.VITE_API_BASE_URL,
    novaSecret: parsed.VITE_NOVA_SECRET,
    apiTimeout: parsed.VITE_API_TIMEOUT,
    defaultLanguage: parsed.VITE_DEFAULT_LANGUAGE,
    appVersion: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0',
    /** 개발 서버(npm run dev)인지 */
    isDev: import.meta.env.DEV,
    /** 운영 빌드인지 */
    isProd: import.meta.env.PROD,
    /** 현재 모드 (development | production | test) */
    mode: import.meta.env.MODE,
  });
}

/** 앱 전체에서 쓰는 설정 값 (읽기 전용) */
export const env = createEnv(import.meta.env, readRuntimeEnv());

export type Env = ReturnType<typeof createEnv>;
