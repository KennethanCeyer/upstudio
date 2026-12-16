#!/usr/bin/env bash
set -euo pipefail

TAG="${1:-v0.2.0}"
VER="${TAG#v}"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT_DIR/dist/release-${TAG}"
STAGE_DIR="/tmp/upstudio_stage_${TAG}"

rm -rf "$OUT_DIR" "$STAGE_DIR"
mkdir -p "$OUT_DIR" "$STAGE_DIR"

cd "$ROOT_DIR"

echo "[release] cross-compiling all targets for ${TAG}..."
up build -O2 -o "$STAGE_DIR/upstudio-linux-x86_64" src/main.up
up build -O2 --target aarch64-linux-gnu -o "$STAGE_DIR/upstudio-linux-aarch64" src/main.up
up build -O2 --target aarch64-macos -o "$STAGE_DIR/upstudio-darwin-arm64" src/main.up
up build -O2 --target x86_64-macos -o "$STAGE_DIR/upstudio-darwin-x86_64" src/main.up
up build -O2 --target x86_64-windows-gnu -o "$STAGE_DIR/upstudio-windows-x86_64.exe" src/main.up

# 1. Linux x86_64 & aarch64 (.deb + .tar.gz)
for pair in "x86_64:amd64" "aarch64:arm64"; do
  ARCH="${pair%%:*}"
  DEB_ARCH="${pair##*:}"
  BIN="$STAGE_DIR/upstudio-linux-${ARCH}"
  PKG="$STAGE_DIR/pkg-linux-${ARCH}"
  mkdir -p "$PKG/bin"
  cp "$BIN" "$PKG/bin/upstudio"
  chmod 755 "$PKG/bin/upstudio"
  cp -R extensions "$PKG/"
  cp docs/assets/upstudio.png "$PKG/upstudio.png"
  cat > "$PKG/upstudio.desktop" <<'DESK'
[Desktop Entry]
Type=Application
Name=UpStudio
Comment=Standard Native IDE for the up programming language
Exec=upstudio %F
Icon=upstudio
Terminal=false
Categories=Development;IDE;
StartupWMClass=upstudio
DESK
  tar -czf "$OUT_DIR/upstudio-${TAG}-linux-${ARCH}.tar.gz" -C "$PKG" bin extensions upstudio.png upstudio.desktop
  cp "$OUT_DIR/upstudio-${TAG}-linux-${ARCH}.tar.gz" "$OUT_DIR/upstudio-linux-${ARCH}.tar.gz"

  DEB="$STAGE_DIR/deb-${DEB_ARCH}"
  mkdir -p "$DEB/DEBIAN" "$DEB/usr/local/bin" "$DEB/usr/local/share/upstudio" "$DEB/usr/share/icons/hicolor/256x256/apps" "$DEB/usr/share/applications"
  cp "$BIN" "$DEB/usr/local/bin/upstudio"
  chmod 755 "$DEB/usr/local/bin/upstudio"
  cp -R extensions "$DEB/usr/local/share/upstudio/"
  cp docs/assets/upstudio.png "$DEB/usr/share/icons/hicolor/256x256/apps/upstudio.png"
  cp "$PKG/upstudio.desktop" "$DEB/usr/share/applications/upstudio.desktop"
  cat > "$DEB/DEBIAN/control" <<EOF
Package: upstudio
Version: ${VER}
Section: devel
Priority: optional
Architecture: ${DEB_ARCH}
Depends: libgtk-3-0, libcairo2, libpango-1.0-0, libpangocairo-1.0-0
Maintainer: KennethanCeyer <kenneth@pigno.se>
Homepage: https://upstudio.uplang.dev
Description: Standard Native IDE for the up programming language
 JetBrains-class monochrome native IDE with up lsp, udb debugger, profiler flamegraph, 6 built-in modules, and migrated OpenCode agent harness.
EOF
  dpkg-deb --build --root-owner-group "$DEB" "$OUT_DIR/upstudio-${TAG}-linux-${ARCH}.deb" >/dev/null
  cp "$OUT_DIR/upstudio-${TAG}-linux-${ARCH}.deb" "$OUT_DIR/upstudio-linux-${ARCH}.deb"
done

# 2. macOS arm64 & x86_64 (.app bundle inside .tar.gz + CLI)
for ARCH in arm64 x86_64; do
  MAC_STAGE="$STAGE_DIR/darwin-${ARCH}"
  APP="$MAC_STAGE/UpStudio.app"
  mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$MAC_STAGE/bin"
  cp "$STAGE_DIR/upstudio-darwin-${ARCH}" "$APP/Contents/MacOS/upstudio"
  chmod 755 "$APP/Contents/MacOS/upstudio"
  cp -R extensions "$APP/Contents/Resources/extensions"
  cp docs/assets/upstudio.png "$APP/Contents/Resources/upstudio.png"
  cat > "$APP/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>UpStudio</string>
  <key>CFBundleDisplayName</key><string>UpStudio</string>
  <key>CFBundleIdentifier</key><string>dev.uplang.upstudio</string>
  <key>CFBundleVersion</key><string>${VER}</string>
  <key>CFBundleShortVersionString</key><string>${VER}</string>
  <key>CFBundleExecutable</key><string>upstudio</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
</dict>
</plist>
EOF
  cp "$STAGE_DIR/upstudio-darwin-${ARCH}" "$MAC_STAGE/bin/upstudio"
  chmod 755 "$MAC_STAGE/bin/upstudio"
  cp -R extensions "$MAC_STAGE/extensions"
  tar -czf "$OUT_DIR/UpStudio-${TAG}-darwin-${ARCH}.tar.gz" -C "$MAC_STAGE" UpStudio.app bin extensions
  cp "$OUT_DIR/UpStudio-${TAG}-darwin-${ARCH}.tar.gz" "$OUT_DIR/upstudio-darwin-${ARCH}.tar.gz"
done

# 3. Windows x86_64 (.zip portable package)
WIN_STAGE="$STAGE_DIR/windows-x86_64"
mkdir -p "$WIN_STAGE/bin"
cp "$STAGE_DIR/upstudio-windows-x86_64.exe" "$WIN_STAGE/bin/upstudio.exe"
cp -R extensions "$WIN_STAGE/extensions"
cp packaging/windows/upstudio.ico "$WIN_STAGE/upstudio.ico"
python3 -c "
import os, zipfile
src = '$WIN_STAGE'
dst = '$OUT_DIR/upstudio-${TAG}-windows-x86_64.zip'
with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk(src):
        for fn in files:
            full = os.path.join(root, fn)
            zf.write(full, os.path.relpath(full, src))
"
cp "$OUT_DIR/upstudio-${TAG}-windows-x86_64.zip" "$OUT_DIR/upstudio-windows-x86_64.zip"

(cd "$OUT_DIR" && sha256sum * > SHA256SUMS.txt)
ls -lh "$OUT_DIR"
rm -rf "$STAGE_DIR"
