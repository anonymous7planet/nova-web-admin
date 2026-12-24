#!/bin/sh
# ============================================================
# 컨테이너가 시작할 때 VITE_* 환경 변수를 모아 env.js 를 만든다.
#
# - nginx 공식 이미지는 /docker-entrypoint.d/ 의 스크립트를 이름 순서대로 실행한 뒤 nginx 를 켠다.
#   (Spring 으로 치면 애플리케이션이 뜨기 전에 실행되는 ApplicationRunner 같은 것)
# - 결과: window.__NOVA_ENV__ = {"VITE_NOVA_SECRET":"...", ...};
#   브라우저는 index.html 에서 이 파일을 먼저 읽고, src/shared/config/env.ts 가 이 값을 쓴다.
# - VITE_ 로 시작하는 변수만 담는다. 이 값은 브라우저에 그대로 보이므로 비밀 값을 넣지 않는다.
# - 값은 로그에 출력하지 않는다 (개수만 출력).
#
# 직접 실행해 보기:
#   VITE_APP_NAME=Nova NOVA_ENV_JS_PATH=./env.js sh docker/40-nova-runtime-env.sh
# ============================================================
set -eu

target="${NOVA_ENV_JS_PATH:-/usr/share/nginx/html/env.js}"

# JavaScript 문자열 안에 넣을 수 있게 바꾼다: \ → \\, " → \", < → \u003c, 줄바꿈 → \n, CR 제거
escape_js() {
  printf '%s' "$1" | tr -d '\r' | sed -e ':a' -e '$!N' -e '$!ba' \
    -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/</\\u003c/g' -e 's/\n/\\n/g'
}

json=""
count=0
for name in $(env | sed -n 's/^\(VITE_[A-Za-z0-9_]*\)=.*/\1/p' | sort -u); do
  value=$(printenv "$name") || continue
  json="${json:+$json,}\"$name\":\"$(escape_js "$value")\""
  count=$((count + 1))
done

printf 'window.__NOVA_ENV__ = {%s};\n' "$json" > "$target"
echo "$0: $target 생성 (VITE_* 값 ${count}개)"
