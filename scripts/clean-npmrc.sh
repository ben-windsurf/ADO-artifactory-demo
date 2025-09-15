#!/usr/bin/env bash
set -euo pipefail
if [[ -f ".npmrc" ]]; then
  rm -f .npmrc
  echo "Removed local .npmrc"
else
  echo "No local .npmrc found; nothing to clean."
fi
