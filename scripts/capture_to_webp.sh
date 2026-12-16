#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="${1:-/tmp/upstudio_hidpi}"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DOCS_DIR="$ROOT_DIR/docs/assets"
WEB_DIR="$ROOT_DIR/website/public/images"

mkdir -p "$DOCS_DIR" "$WEB_DIR"

for png in "$SRC_DIR"/ide_*.png; do
  base="$(basename "$png" .png)"
  ffmpeg -y -v error -i "$png" -vf "scale=1920:1200:flags=lanczos" -c:v libwebp -quality 90 -compression_level 6 "$DOCS_DIR/${base}.webp"
  cp "$DOCS_DIR/${base}.webp" "$WEB_DIR/${base}.webp"
done

for mode in dark light; do
  LIST_FILE="/tmp/upstudio_wf_${mode}.txt"
  cat > "$LIST_FILE" <<EOF
file '$SRC_DIR/ide_editor_${mode}.png'
duration 1.8
file '$SRC_DIR/ide_debug_${mode}.png'
duration 1.8
file '$SRC_DIR/ide_profile_${mode}.png'
duration 1.8
file '$SRC_DIR/ide_viewers_${mode}.png'
duration 1.8
file '$SRC_DIR/ide_agent_${mode}.png'
duration 1.8
file '$SRC_DIR/ide_palette_${mode}.png'
duration 1.8
file '$SRC_DIR/ide_editor_${mode}.png'
EOF
  ffmpeg -y -v error -f concat -safe 0 -i "$LIST_FILE" \
    -vf "scale=1440:900:flags=lanczos" \
    -c:v libwebp_anim -loop 0 -quality 84 -compression_level 5 \
    "$DOCS_DIR/workflow_${mode}.webp"
  cp "$DOCS_DIR/workflow_${mode}.webp" "$WEB_DIR/workflow_${mode}.webp"
  rm -f "$LIST_FILE"
done

# Also generate a crisp 1200x630 OG preview card from ide_editor_dark.png
ffmpeg -y -v error -i "$SRC_DIR/ide_editor_dark.png" -vf "scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630" "$ROOT_DIR/website/public/og-image.png"

ls -lh "$WEB_DIR"/*.webp "$ROOT_DIR/website/public/og-image.png"
