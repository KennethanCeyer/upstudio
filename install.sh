#!/usr/bin/env bash
set -euo pipefail

REPO="${UPSTUDIO_REPO:-KennethanCeyer/upstudio}"
VERSION="${UPSTUDIO_VERSION:-latest}"
BIN_DIR="${UPSTUDIO_BIN_DIR:-$HOME/.local/bin}"
SHARE_DIR="${UPSTUDIO_SHARE_DIR:-$HOME/.local/share/upstudio}"
INSTALL_APP="${UPSTUDIO_INSTALL_APP:-1}"

OS="$(uname -s)"
ARCH="$(uname -m)"

case "$OS" in
  Darwin) PLAT="darwin" ;;
  Linux)  PLAT="linux" ;;
  *) echo "Unsupported OS: $OS"; exit 1 ;;
esac

case "$ARCH" in
  arm64|aarch64) ARCH_TAG="arm64"; [ "$PLAT" = "linux" ] && ARCH_TAG="aarch64" ;;
  x86_64|amd64)  ARCH_TAG="x86_64" ;;
  *) echo "Unsupported arch: $ARCH"; exit 1 ;;
esac

if [ "$VERSION" = "latest" ]; then
  BASE_URL="https://github.com/${REPO}/releases/latest/download"
  TAG="latest"
else
  BASE_URL="https://github.com/${REPO}/releases/download/${VERSION}"
  TAG="$VERSION"
fi

mkdir -p "$BIN_DIR" "$SHARE_DIR"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "[upstudio] installing for ${PLAT}-${ARCH_TAG} (${TAG})..."

if [ "$PLAT" = "darwin" ] && [ "$INSTALL_APP" = "1" ]; then
  DMG_NAME="UpStudio-${TAG}-darwin-${ARCH_TAG}.dmg"
  if [ "$TAG" = "latest" ]; then
    DMG_URL="https://github.com/${REPO}/releases/latest/download/UpStudio-darwin-${ARCH_TAG}.dmg"
  else
    DMG_URL="${BASE_URL}/${DMG_NAME}"
  fi
  if curl -fsSL "$DMG_URL" -o "$TMP_DIR/upstudio.dmg" 2>/dev/null; then
    MNT="$TMP_DIR/mnt"
    mkdir -p "$MNT"
    hdiutil attach "$TMP_DIR/upstudio.dmg" -nobrowse -quiet -mountpoint "$MNT"
    rm -rf /Applications/UpStudio.app 2>/dev/null || true
    cp -R "$MNT/UpStudio.app" /Applications/UpStudio.app
    ln -sf /Applications/UpStudio.app/Contents/MacOS/upstudio "$BIN_DIR/upstudio"
    hdiutil detach "$MNT" -quiet || true
    echo "[upstudio] installed /Applications/UpStudio.app and $BIN_DIR/upstudio"
    "$BIN_DIR/upstudio" --version
    exit 0
  fi
fi

TAR_URL="${BASE_URL}/upstudio-${PLAT}-${ARCH_TAG}.tar.gz"
if curl -fsSL "$TAR_URL" -o "$TMP_DIR/upstudio.tar.gz" 2>/dev/null; then
  tar -xzf "$TMP_DIR/upstudio.tar.gz" -C "$TMP_DIR"
  cp -f "$TMP_DIR/bin/upstudio" "$BIN_DIR/upstudio"
  chmod 755 "$BIN_DIR/upstudio"
  [ -d "$TMP_DIR/extensions" ] && rm -rf "$SHARE_DIR/extensions" && cp -R "$TMP_DIR/extensions" "$SHARE_DIR/extensions"
  echo "[upstudio] installed $BIN_DIR/upstudio"
  "$BIN_DIR/upstudio" --version
  exit 0
fi

# Fallback: build from local checkout or source when release asset is private
if command -v up >/dev/null 2>&1 && [ -f "./src/main.up" ]; then
  echo "[upstudio] building optimized native binary from source..."
  up build -O2 -o "$BIN_DIR/upstudio" src/main.up
  chmod 755 "$BIN_DIR/upstudio"
  "$BIN_DIR/upstudio" --version
  exit 0
fi

echo "[upstudio] Release download requires access to ${REPO}."
echo "  Authenticate with 'gh auth login' or download the installer from https://github.com/${REPO}/releases"
exit 1
