#!/usr/bin/env bash
set -euo pipefail

# Native macOS packaging + real MacBook Retina 2x install & capture script
# Run on macOS (Apple Silicon arm64 or Intel x86_64):
#   ./scripts/package_macos_and_capture.sh v0.2.0

TAG="${1:-v0.2.0}"
VER="${TAG#v}"
ARCH="$(uname -m)"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [ "$(uname -s)" != "Darwin" ]; then
  echo "error: this script must run on macOS (Darwin)"
  exit 1
fi

echo "[upstudio-mac] 1/5 building native -O3 binary on macOS ${ARCH}..."
./scripts/build_single.sh "dist/upstudio-darwin-${ARCH}" -O3
up test --coverage --min-coverage 95 tests/ agent/tests/

echo "[upstudio-mac] 2/5 generating Retina .icns from exact up logo..."
rm -rf /tmp/upstudio.iconset /tmp/upstudio_dmg_stage
mkdir -p /tmp/upstudio.iconset /tmp/upstudio_dmg_stage/UpStudio.app/Contents/MacOS /tmp/upstudio_dmg_stage/UpStudio.app/Contents/Resources /tmp/upstudio_dmg_stage/bin
for SZ in 16 32 128 256 512; do
  sips -z "$SZ" "$SZ" docs/assets/upstudio.png --out "/tmp/upstudio.iconset/icon_${SZ}x${SZ}.png" >/dev/null
  SZ2=$((SZ * 2))
  if [ "$SZ2" -le 1024 ]; then
    sips -z "$SZ2" "$SZ2" docs/assets/upstudio.png --out "/tmp/upstudio.iconset/icon_${SZ}x${SZ}@2x.png" >/dev/null
  fi
done
iconutil -c icns /tmp/upstudio.iconset -o /tmp/upstudio_dmg_stage/UpStudio.app/Contents/Resources/upstudio.icns

cp "dist/upstudio-darwin-${ARCH}" /tmp/upstudio_dmg_stage/UpStudio.app/Contents/MacOS/upstudio
cp "dist/upstudio-darwin-${ARCH}" /tmp/upstudio_dmg_stage/bin/upstudio
chmod 755 /tmp/upstudio_dmg_stage/UpStudio.app/Contents/MacOS/upstudio /tmp/upstudio_dmg_stage/bin/upstudio
cp -R extensions /tmp/upstudio_dmg_stage/UpStudio.app/Contents/Resources/extensions
cp -R extensions /tmp/upstudio_dmg_stage/extensions

cat > /tmp/upstudio_dmg_stage/UpStudio.app/Contents/Info.plist <<EOF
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
  <key>CFBundleIconFile</key><string>upstudio</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
</dict>
</plist>
EOF

codesign --force --deep --sign - /tmp/upstudio_dmg_stage/UpStudio.app || true
ln -s /Applications /tmp/upstudio_dmg_stage/Applications

echo "[upstudio-mac] 3/5 creating UpStudio-${TAG}-darwin-${ARCH}.dmg..."
DMG_OUT="dist/UpStudio-${TAG}-darwin-${ARCH}.dmg"
hdiutil create -volname "UpStudio ${TAG} (${ARCH})" -srcfolder /tmp/upstudio_dmg_stage -ov -format UDZO "$DMG_OUT"
cp "$DMG_OUT" "dist/UpStudio-darwin-${ARCH}.dmg"

echo "[upstudio-mac] 4/5 mounting .dmg, installing /Applications/UpStudio.app, and capturing Retina 2x screenshots..."
MNT="/tmp/upstudio_mac_mnt"
mkdir -p "$MNT" /tmp/upstudio_mac_shots
hdiutil attach "$DMG_OUT" -nobrowse -quiet -mountpoint "$MNT"
rm -rf /Applications/UpStudio.app
cp -R "$MNT/UpStudio.app" /Applications/UpStudio.app
hdiutil detach "$MNT" -quiet || true

/Applications/UpStudio.app/Contents/MacOS/upstudio --version
/Applications/UpStudio.app/Contents/MacOS/upstudio --no-gui
/Applications/UpStudio.app/Contents/MacOS/upstudio --native-test
/Applications/UpStudio.app/Contents/MacOS/upstudio --capture-e2e /tmp/upstudio_mac_shots

echo "[upstudio-mac] 4b/5 capturing REAL live macOS Aqua NSWindow via screencapture -l..."
cat > /tmp/upstudio_wid.swift <<'SWIFT'
import CoreGraphics
let pid = Int32(CommandLine.arguments[1]) ?? -1
if let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] {
  for w in list {
    if let p = w[kCGWindowOwnerPID as String] as? Int32, p == pid,
       let b = w[kCGWindowBounds as String] as? [String: Any],
       let width = b["Width"] as? Double, width > 400,
       let num = w[kCGWindowNumber as String] as? Int {
      print(num)
      break
    }
  }
}
SWIFT
swiftc -O /tmp/upstudio_wid.swift -o /tmp/upstudio_wid 2>/dev/null || true

LIVE_OK=0
for MODE in dark light; do
  for SCEN in editor debug profile viewers agent palette; do
    OUT_PNG="/tmp/upstudio_mac_shots/ide_${SCEN}_${MODE}_live.png"
    /Applications/UpStudio.app/Contents/MacOS/upstudio --window-scenario "$SCEN" "$MODE" 3500 >/dev/null 2>&1 &
    APP_PID=$!
    WID=""
    for _ in $(seq 1 40); do
      if [ -x /tmp/upstudio_wid ]; then
        WID="$(/tmp/upstudio_wid "$APP_PID" 2>/dev/null || true)"
      fi
      [ -n "$WID" ] && break
      sleep 0.1
    done
    if [ -n "$WID" ]; then
      sleep 0.45
      if screencapture -x -l "$WID" "$OUT_PNG" 2>/dev/null && [ -s "$OUT_PNG" ]; then
        mv "$OUT_PNG" "/tmp/upstudio_mac_shots/ide_${SCEN}_${MODE}.png"
        LIVE_OK=$((LIVE_OK + 1))
      fi
    fi
    wait "$APP_PID" 2>/dev/null || true
  done
done
echo "[upstudio-mac] live Aqua NSWindow screencapture succeeded for ${LIVE_OK}/12 scenes"

echo "[upstudio-mac] 5/5 converting MacBook Retina captures to WebP..."
./scripts/capture_to_webp.sh /tmp/upstudio_mac_shots

echo "[upstudio-mac] DONE! Upload DMG to GitHub Release with:"
echo "  gh release upload ${TAG} dist/UpStudio-${TAG}-darwin-${ARCH}.dmg dist/UpStudio-darwin-${ARCH}.dmg --clobber"
