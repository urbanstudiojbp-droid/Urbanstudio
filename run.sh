#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "=============================================="
echo " Starting Urban Studio Platform"
echo " Web: http://localhost:5173"
echo " API: http://localhost:8080"
echo "=============================================="

# Build API server bundle if missing
if [ ! -f "artifacts/api-server/dist/index.mjs" ]; then
  pnpm --filter @workspace/api-server run build
fi

# Run both services
PORT=8080 pnpm --filter @workspace/api-server run start &
API_PID=$!

pnpm --filter @workspace/wargo-studios run dev &
WEB_PID=$!

trap "kill -9 $API_PID $WEB_PID 2>/dev/null || true" EXIT INT TERM

wait
