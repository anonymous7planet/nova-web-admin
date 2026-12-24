# syntax=docker/dockerfile:1
# ============================================================
# nova-web-admin 이미지 (2단계 빌드)
#
# 1단계(build): Node 로 빌드해 dist/ 를 만든다
# 2단계(실행):  nginx 이미지에 dist/ 만 담는다 → Node·소스 코드가 없는 작은 이미지
#
# 환경 값(VITE_*)은 빌드할 때가 아니라 "실행할 때" 넣는다.
# 이미지 하나를 개발·운영에 그대로 쓰고, docker run -e VITE_... 로 값만 바꾼다.
#
#   docker build -t nova-web-admin .
#   docker run -p 3001:8080 -e VITE_NOVA_SECRET=... nova-web-admin
# ============================================================

# ---------- 1단계: 빌드 ----------
FROM node:24-alpine AS build
WORKDIR /app

# 의존성 먼저 설치: package*.json 이 그대로면 이 단계를 캐시에서 재사용한다
COPY package.json package-lock.json ./
# --ignore-scripts: git 훅(husky) 설치 같은 개발용 스크립트를 건너뛴다
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

# ---------- 2단계: 실행 ----------
# nginx 공식(NGINX 사) 이미지 중 root 가 아닌 사용자(nginx)로 실행하는 버전
FROM nginxinc/nginx-unprivileged:stable-alpine

# 실행할 때 바꿀 수 있는 기본값 (docker run -e 또는 compose 의 env_file 로 덮어쓴다)
# - NOVA_API_UPSTREAM: /api 요청을 넘길 nova-api 게이트웨이 주소
# - NGINX_CLIENT_MAX_BODY_SIZE: 요청 본문 최대 크기 (파일 업로드)
# - NGINX_ENTRYPOINT_LOCAL_RESOLVERS: 컨테이너 DNS 서버를 찾아 NGINX_LOCAL_RESOLVERS 에 넣는다
ENV NOVA_API_UPSTREAM=http://nova-gateway-server:8080 \
    NGINX_CLIENT_MAX_BODY_SIZE=20m \
    NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --chmod=755 docker/40-nova-runtime-env.sh /docker-entrypoint.d/40-nova-runtime-env.sh

COPY --from=build /app/dist /usr/share/nginx/html
# env.js 는 컨테이너가 시작할 때 다시 쓰므로 nginx 사용자에게 쓰기 권한을 준다
COPY --from=build --chown=101:101 /app/dist/env.js /usr/share/nginx/html/env.js

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/healthz > /dev/null || exit 1
