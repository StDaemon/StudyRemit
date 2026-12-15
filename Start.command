#!/bin/sh
cd "$(dirname "$0")" || exit 1
[ -d node_modules ] || npm ci || exit 1
npm run build || exit 1
exec python3 -B -m backend.server
