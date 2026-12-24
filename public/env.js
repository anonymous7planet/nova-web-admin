// 실행할 때 넣는 환경 값 (src/shared/config/env.ts 가 읽는다)
// - 개발 서버(npm run dev): 비워 둔다. .env 파일 값을 그대로 쓴다
// - Docker 컨테이너: 시작할 때 VITE_* 환경 변수로 이 파일을 새로 만든다 (docker/40-nova-runtime-env.sh)
window.__NOVA_ENV__ = {};
