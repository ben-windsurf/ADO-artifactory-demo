#!/usr/bin/env bash
set -euo pipefail
SCOPE="${ADO_SCOPE:-@ado-demo}"
PKG="${SCOPE}/greeter"

echo "== npm scoped registry for ${SCOPE} =="
npm config get ${SCOPE}:registry || true

echo
echo "== npm view tarball URL for ${PKG} =="
npm view ${PKG} dist.tarball || true

echo
echo "== import and run the package (node) =="
node src/index.js || true
