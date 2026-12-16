#!/usr/bin/env bash
set -euo pipefail

OUT="${1:-dist/upstudio}"
OPT="${2:--O3}"
mkdir -p "$(dirname "$OUT")"

echo "[upstudio] checking types & borrow safety..."
up check src/main.up

echo "[upstudio] linting..."
up lint src/ tests/ agent/src/ agent/tests/

echo "[upstudio] building single native binary ($OPT) -> $OUT"
up build "$OPT" -o "$OUT" src/main.up
ls -lh "$OUT"
