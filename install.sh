#!/usr/bin/env sh
set -eu

REPO="${UPSTUDIO_REPO:-KennethanCeyer/upstudio}"
REF="${UPSTUDIO_REF:-main}"
INSTALL_DIR="${UPSTUDIO_INSTALL_DIR:-$HOME/.local/bin}"

mkdir -p "$INSTALL_DIR"

if ! command -v up >/dev/null 2>&1; then
  echo "error: 'up' compiler not found. Install up first: https://github.com/KennethanCeyer/up" >&2
  exit 1
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "[upstudio] cloning upkit and upstudio ($REF)..."
git clone --depth 1 https://github.com/KennethanCeyer/upkit.git "$TMP_DIR/upkit"
git clone --depth 1 --branch "$REF" "https://github.com/$REPO.git" "$TMP_DIR/upstudio"

echo "[upstudio] building native binary (-O3)..."
(cd "$TMP_DIR/upstudio" && up build -O3 -o "$INSTALL_DIR/upstudio" src/main.up)
chmod +x "$INSTALL_DIR/upstudio"
echo "[upstudio] installed -> $INSTALL_DIR/upstudio"
"$INSTALL_DIR/upstudio" --version
