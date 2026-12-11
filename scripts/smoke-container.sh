#!/usr/bin/env bash
# Run the real production images together and verify them.
#
#   scripts/smoke-container.sh <frontend-image> <backend-image>
#
# SMOKE_BROWSER=1 also runs the browser suite (needs apps/occult-next deps).
# The frontend runs read-only with the same tmpfs mounts as the deployment.
set -euo pipefail

frontend_image=${1:?frontend image}
backend_image=${2:?backend image}
root=$(cd "$(dirname "$0")/.." && pwd)
net="occult-smoke-$$"
containers=()

cleanup() {
  status=$?
  if [ "$status" -ne 0 ]; then
    for c in "${containers[@]}"; do
      echo "--- logs: $c"
      docker logs --tail 60 "$c" 2>&1 || true
    done
  fi
  [ "${#containers[@]}" -eq 0 ] || docker rm -f "${containers[@]}" >/dev/null 2>&1 || true
  docker network rm "$net" >/dev/null 2>&1 || true
}
trap cleanup EXIT

run() { # name, docker run args...
  local name="$net-$1"
  shift
  containers+=("$name")
  docker run -d --name "$name" --network "$net" "$@" >/dev/null
}

wait_for() { # url
  for _ in $(seq 60); do
    curl -fsS -o /dev/null "$1" 2>/dev/null && return 0
    sleep 1
  done
  echo "timed out waiting for $1" >&2
  return 1
}

docker network create "$net" >/dev/null
run mongodb --network-alias mongodb mongo:6.0
run backend --network-alias apexvoid-occult-backend \
  -e MONGO_URI=mongodb://mongodb:27017 -e MONGO_DB=void_occult \
  -e GEMINI_API_KEY=smoke-test-not-a-real-key "$backend_image"
run frontend --read-only --tmpfs /var/cache/nginx --tmpfs /var/run -p 127.0.0.1::80 "$frontend_image"
port=$(docker port "$net-frontend" 80/tcp | head -1 | sed 's/.*://')
site="http://127.0.0.1:$port"
wait_for "$site/healthz"
wait_for "$site/health"

revision=$(docker inspect -f '{{ index .Config.Labels "org.opencontainers.image.revision" }}' "$frontend_image")
node "$root/scripts/smoke-site.mjs" "$site" --revision "$revision"

if [ "${SMOKE_BROWSER:-0}" = 1 ]; then
  (cd "$root/apps/occult-next" && SITE_URL="$site" npx playwright test --config=playwright.container.config.ts)
fi

echo "waiting for the image health check"
for _ in $(seq 60); do
  state=$(docker inspect -f '{{.State.Health.Status}}' "$net-frontend")
  [ "$state" = healthy ] && break
  sleep 1
done
[ "$state" = healthy ] || { echo "frontend health check is $state" >&2; exit 1; }

# Backend gone: pages still serve and API calls fail as JSON, not as a web page.
docker rm -f "$net-backend" >/dev/null
sleep 11 # let the proxy's DNS entry expire
for path in /health /api/interpret; do
  reply=$(curl -sS -w ' %{http_code} %{content_type}' "$site$path")
  case "$reply" in
    *'"detail"'*' 503 application/json'*) ;;
    *) echo "backend down: $path replied $reply" >&2; exit 1 ;;
  esac
done
curl -fsS -o /dev/null "$site/tu-vi"

# Streaming and cancellation through the proxy.
run stub --network-alias apexvoid-occult-backend \
  -v "$root/scripts/smoke-stream.mjs:/stub.mjs:ro" node:24-alpine node /stub.mjs serve
sleep 11
node "$root/scripts/smoke-stream.mjs" check "$site"
sleep 1
docker logs "$net-stub" 2>&1 | grep -q client-aborted || { echo "cancellation did not reach the backend" >&2; exit 1; }
echo "OK container integration"
