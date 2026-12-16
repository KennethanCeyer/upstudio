#!/usr/bin/env python3
"""Generate pixel-perfect anti-aliased UpStudio app icons (.png & .ico) using the exact `up` logo SVG path."""
import ctypes
import math
import os
import re
import struct
import sys

LOGO_PATH = (
    "M80.00 110.20 C75.77 108.92 72.14 105.84 69.50 102.33 "
    "C69.22 96.58 74.02 91.11 73.79 85.28 C73.58 79.96 70.34 75.10 69.89 69.71 "
    "C68.95 72.60 69.64 76.32 70.03 79.40 C50.80 77.66 32.51 68.21 19.53 53.98 "
    "C6.89 40.11 -0.33 20.56 2.75 1.82 C7.57 12.27 15.21 21.27 24.47 28.16 "
    "C31.84 33.65 41.47 35.33 48.14 41.60 C54.73 47.78 61.34 56.27 71.12 56.25 "
    "C75.00 51.69 75.21 43.36 83.89 41.99 C86.36 41.60 90.04 40.38 90.20 44.08 "
    "C88.11 43.00 86.67 45.97 85.96 47.56 C84.59 50.59 87.68 56.95 88.88 56.25 "
    "C98.66 56.27 105.27 47.78 111.86 41.60 C118.53 35.33 128.16 33.65 135.53 28.16 "
    "C144.79 21.27 152.43 12.27 157.25 1.82 C160.33 20.56 153.11 40.11 140.47 53.98 "
    "C127.49 68.21 109.20 77.66 89.97 79.40 C90.36 76.32 91.05 72.60 90.11 69.71 "
    "C89.66 75.10 86.42 79.96 86.21 85.28 C85.98 91.11 90.78 96.58 90.50 102.33 "
    "C87.86 105.84 84.23 108.92 80.00 110.20 Z"
)

cairo = ctypes.CDLL("libcairo.so.2")
cairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
cairo.cairo_image_surface_create.restype = ctypes.c_void_p
cairo.cairo_create.argtypes = [ctypes.c_void_p]
cairo.cairo_create.restype = ctypes.c_void_p
cairo.cairo_destroy.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
cairo.cairo_surface_write_to_png.restype = ctypes.c_int
cairo.cairo_set_source_rgba.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double]
cairo.cairo_new_path.argtypes = [ctypes.c_void_p]
cairo.cairo_close_path.argtypes = [ctypes.c_void_p]
cairo.cairo_move_to.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
cairo.cairo_line_to.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
cairo.cairo_curve_to.argtypes = [ctypes.c_void_p] + [ctypes.c_double] * 6
cairo.cairo_arc.argtypes = [ctypes.c_void_p] + [ctypes.c_double] * 5
cairo.cairo_fill.argtypes = [ctypes.c_void_p]
cairo.cairo_stroke.argtypes = [ctypes.c_void_p]
cairo.cairo_set_line_width.argtypes = [ctypes.c_void_p, ctypes.c_double]


def parse_path(d: str):
    tokens = re.findall(r"[MCZ]|-?\d+(?:\.\d+)?", d)
    cmds = []
    i = 0
    while i < len(tokens):
        t = tokens[i]
        if t == "M":
            cmds.append(("M", float(tokens[i + 1]), float(tokens[i + 2])))
            i += 3
        elif t == "C":
            cmds.append(("C", *[float(tokens[i + k]) for k in range(1, 7)]))
            i += 7
        elif t == "Z":
            cmds.append(("Z",))
            i += 1
        else:
            i += 1
    return cmds


CMDS = parse_path(LOGO_PATH)


def render_icon(size: int, out_path: str):
    surf = cairo.cairo_image_surface_create(0, size, size)
    cr = cairo.cairo_create(surf)

    # Rounded macOS icon squircle tile (#0B0B0C)
    pad = size * 0.06
    w = size - 2 * pad
    r = w * 0.225
    x0, y0, x1, y1 = pad, pad, pad + w, pad + w
    cairo.cairo_new_path(cr)
    cairo.cairo_arc(cr, x1 - r, y0 + r, r, -math.pi / 2, 0)
    cairo.cairo_arc(cr, x1 - r, y1 - r, r, 0, math.pi / 2)
    cairo.cairo_arc(cr, x0 + r, y1 - r, r, math.pi / 2, math.pi)
    cairo.cairo_arc(cr, x0 + r, y0 + r, r, math.pi, math.pi * 1.5)
    cairo.cairo_close_path(cr)
    cairo.cairo_set_source_rgba(cr, 0.043, 0.043, 0.047, 1.0)
    cairo.cairo_fill(cr)

    # Subtle 1px monochrome inner hairline border
    cairo.cairo_new_path(cr)
    cairo.cairo_arc(cr, x1 - r, y0 + r, r, -math.pi / 2, 0)
    cairo.cairo_arc(cr, x1 - r, y1 - r, r, 0, math.pi / 2)
    cairo.cairo_arc(cr, x0 + r, y1 - r, r, math.pi / 2, math.pi)
    cairo.cairo_arc(cr, x0 + r, y0 + r, r, math.pi, math.pi * 1.5)
    cairo.cairo_close_path(cr)
    cairo.cairo_set_line_width(cr, max(1.0, size * 0.012))
    cairo.cairo_set_source_rgba(cr, 0.96, 0.96, 0.96, 0.14)
    cairo.cairo_stroke(cr)

    # Exact `up` wing logo centered inside the squircle
    scale = (w * 0.72) / 160.0
    ox = (size - 160.0 * scale) / 2.0
    oy = (size - 112.0 * scale) / 2.0 + size * 0.015
    cairo.cairo_new_path(cr)
    for c in CMDS:
        if c[0] == "M":
            cairo.cairo_move_to(cr, ox + c[1] * scale, oy + c[2] * scale)
        elif c[0] == "C":
            cairo.cairo_curve_to(
                cr,
                ox + c[1] * scale, oy + c[2] * scale,
                ox + c[3] * scale, oy + c[4] * scale,
                ox + c[5] * scale, oy + c[6] * scale,
            )
        elif c[0] == "Z":
            cairo.cairo_close_path(cr)
    cairo.cairo_set_source_rgba(cr, 1.0, 1.0, 1.0, 1.0)
    cairo.cairo_fill(cr)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    cairo.cairo_surface_write_to_png(surf, out_path.encode("utf-8"))
    cairo.cairo_destroy(cr)
    cairo.cairo_surface_destroy(surf)


def build_ico(png_paths, sizes, out_ico):
    images = []
    for p, sz in zip(png_paths, sizes):
        with open(p, "rb") as f:
            images.append((sz, f.read()))
    os.makedirs(os.path.dirname(out_ico), exist_ok=True)
    with open(out_ico, "wb") as f:
        f.write(struct.pack("<HHH", 0, 1, len(images)))
        offset = 6 + 16 * len(images)
        for sz, data in images:
            dim = 0 if sz >= 256 else sz
            f.write(struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(data), offset))
            offset += len(data)
        for _, data in images:
            f.write(data)


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    render_icon(1024, os.path.join(root, "docs/assets/upstudio.png"))
    render_icon(256, os.path.join(root, "website/public/upstudio.png"))
    render_icon(180, os.path.join(root, "website/public/apple-touch-icon.png"))
    render_icon(32, os.path.join(root, "website/public/favicon-32x32.png"))

    ico_sizes = [16, 32, 48, 256]
    tmp_pngs = []
    for sz in ico_sizes:
        tp = f"/tmp/upstudio_ico_{sz}.png"
        render_icon(sz, tp)
        tmp_pngs.append(tp)
    build_ico(tmp_pngs, ico_sizes, os.path.join(root, "packaging/windows/upstudio.ico"))
    for tp in tmp_pngs:
        os.remove(tp)
    print("Generated upstudio.png (1024x1024), favicon/apple-touch PNGs, and packaging/windows/upstudio.ico")


if __name__ == "__main__":
    main()
