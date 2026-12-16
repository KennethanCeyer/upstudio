#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

SKIP_WEB=0
UPDATE_BADGES=0
for arg in "$@"; do
  case "$arg" in
    --skip-web) SKIP_WEB=1 ;;
    --update-badges) UPDATE_BADGES=1 ;;
    *)
      echo "Usage: $0 [--skip-web] [--update-badges]" >&2
      exit 2
      ;;
  esac
done

echo "[1/6] Static check (up check src/main.up)"
up check src/main.up

echo "[2/6] Lint gate (0 issues allowed)"
up lint src/ tests/ agent/src/ agent/tests/

echo "[3/6] Automated test suite + >=95% LLVM line coverage gate"
TEST_LOG="$(mktemp)"
trap 'rm -f "$TEST_LOG"' EXIT
up test --coverage --min-coverage 95 --no-color --no-cache tests/ agent/tests/ | tee "$TEST_LOG"

PASSED_COUNT="$(grep -Eo 'up test: [0-9]+ passed' "$TEST_LOG" | tail -n 1 | awk '{print $3}')"
COV_PCT="$(grep -Eo 'PASS coverage [0-9]+\.[0-9]+%' "$TEST_LOG" | tail -n 1 | awk '{print $3}')"
if [ -z "${PASSED_COUNT:-}" ] || [ -z "${COV_PCT:-}" ]; then
  echo "ERROR: could not parse test count or coverage from test output" >&2
  exit 1
fi

echo "[4/6] Native release build (-O3)"
./scripts/build_single.sh dist/upstudio -O3

echo "[5/6] End-to-end binary, native GUI, LSP, indexer, modules, viewers & capture smoke tests"
SHOT_DIR="$(mktemp -d)"
trap 'rm -f "$TEST_LOG"; rm -rf "$SHOT_DIR"' EXIT
./dist/upstudio --version
./dist/upstudio --no-gui
./dist/upstudio --native-test
./dist/upstudio --index UpStudioApp
./dist/upstudio --check-design
./dist/upstudio --modules
./dist/upstudio --languages
./dist/upstudio --lsp src/main.up
./dist/upstudio --open docs/assets/logo.svg
./dist/upstudio --open extensions/up-fmt/extension.json
./dist/upstudio --capture-e2e "$SHOT_DIR"
SHOT_COUNT="$(ls -1 "$SHOT_DIR"/*.png 2>/dev/null | wc -l | tr -d ' ')"
if [ "$SHOT_COUNT" -lt 12 ]; then
  echo "ERROR: expected >= 12 E2E native PNG captures, found $SHOT_COUNT" >&2
  exit 1
fi
echo "Verified $SHOT_COUNT native E2E captures."

if [ "$SKIP_WEB" -eq 0 ] && [ -d website ] && command -v npm >/dev/null 2>&1; then
  echo "[6/6] Website SSR build & automated verification"
  (cd website && npm run build && npm run verify)
else
  echo "[6/6] Website verification skipped (--skip-web or npm unavailable)"
fi

if [ "$UPDATE_BADGES" -eq 1 ]; then
  python3 - "$PASSED_COUNT" "$COV_PCT" <<'PY'
import sys, os

passed = sys.argv[1]
cov = sys.argv[2]

def render_badge(label, value, color):
    lw = max(36, len(label) * 7 + 12)
    vw = max(44, len(value) * 7 + 14)
    tw = lw + vw
    lx = lw / 2.0
    vx = lw + vw / 2.0
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{tw}" height="20" role="img" aria-label="{label}: {value}">
  <title>{label}: {value}</title>
  <clipPath id="r"><rect width="{tw}" height="20" rx="3" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="{lw}" height="20" fill="#222222"/>
    <rect x="{lw}" width="{vw}" height="20" fill="{color}"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="11">
    <text x="{lx:.1f}" y="14">{label}</text>
    <text x="{vx:.1f}" y="14">{value}</text>
  </g>
</svg>
'''

os.makedirs("docs/assets", exist_ok=True)
with open("docs/assets/badge_tests.svg", "w", encoding="utf-8") as f:
    f.write(render_badge("tests", f"{passed} passing", "#4c1"))
with open("docs/assets/badge_coverage.svg", "w", encoding="utf-8") as f:
    f.write(render_badge("coverage", cov, "#4c1"))
print(f"Updated docs/assets/badge_tests.svg ({passed} passing) and docs/assets/badge_coverage.svg ({cov})")
PY
fi

echo "ALL UPSTUDIO AUTOMATED GATES PASSED ($PASSED_COUNT tests, $COV_PCT coverage)."
