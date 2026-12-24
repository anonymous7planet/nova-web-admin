/**
 * Vite 설정 (개발 서버·빌드·테스트)
 *
 * - `@/` 별칭: `src/` 폴더를 가리킨다. `import { cn } from '@/shared/utils'`
 * - 개발 서버 프록시: 브라우저는 같은 주소(`/api`)로 요청하고, Vite가 게이트웨이(8080)로 넘겨준다.
 *   (Spring의 리버스 프록시처럼 동작해 CORS 문제가 없다)
 * - `test`: Vitest(JUnit 같은 테스트 도구) 설정
 */
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { configDefaults } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

export default defineConfig(({ mode }) => {
  // .env.[mode] 값을 읽는다 (VITE_ 로 시작하는 값만 브라우저 코드에 노출된다)
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    define: {
      // 앱 버전: X-App-Version 헤더에 쓴다 (package.json의 version)
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    server: {
      port: Number(env.VITE_DEV_PORT ?? 3001),
      proxy: {
        '/api': {
          target: env.VITE_DEV_PROXY_TARGET ?? 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
    build: {
      rolldownOptions: {
        output: {
          // 외부 라이브러리를 묶음별로 나눈다. 앱 코드만 바뀌면 라이브러리 파일은 브라우저 캐시를 그대로 쓴다
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              { name: 'router', test: /node_modules[\\/]react-router/, priority: 20 },
              { name: 'query', test: /node_modules[\\/]@tanstack/, priority: 20 },
              {
                name: 'i18n',
                test: /node_modules[\\/](i18next|react-i18next|dayjs)/,
                priority: 20,
              },
              {
                name: 'form',
                test: /node_modules[\\/](zod|react-hook-form|@hookform)/,
                priority: 20,
              },
              { name: 'vendor', test: /node_modules/, priority: 10 },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      // 가짜 API(MSW) 주소와 같은 출처로 맞춘다 (다르면 CORS 로 막힌다)
      environmentOptions: { jsdom: { url: 'http://localhost' } },
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      exclude: [...configDefaults.exclude],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/test/**', 'src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/**/index.ts'],
      },
    },
  };
});
