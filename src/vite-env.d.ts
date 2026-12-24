/// <reference types="vite/client" />

/**
 * 환경 변수 타입 선언: `import.meta.env.VITE_*` 를 쓸 때 자동완성·타입 검사가 된다.
 * 새 환경 변수를 추가하면 여기와 `src/shared/config/env.ts` 에 함께 적는다.
 */
interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_API_BASE_URL: string;
  readonly VITE_NOVA_SECRET: string;
  readonly VITE_API_TIMEOUT: string;
  readonly VITE_DEFAULT_LANGUAGE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/**
 * 실행할 때 넣는 환경 값. `index.html` 이 `/env.js` 를 먼저 읽어 채운다.
 * Docker 컨테이너는 시작할 때 `VITE_*` 환경 변수로 이 값을 만든다 (`docker/40-nova-runtime-env.sh`).
 */
interface Window {
  __NOVA_ENV__?: Readonly<Record<string, string>>;
}

/** 앱 버전 (vite.config.ts 의 define 으로 package.json version 이 들어간다) */
declare const __APP_VERSION__: string;
