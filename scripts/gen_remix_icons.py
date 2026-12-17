#!/usr/bin/env python3
"""Generate authentic Remix Icon 24x24 vector polygons for UpStudio native rendering."""
import math
import os
import re
import sys
import xml.etree.ElementTree as ET

ICONS = {
    "folder": "ri-folder-3-line",
    "search": "ri-search-line",
    "git": "ri-git-branch-line",
    "debug": "ri-bug-line",
    "outline": "ri-node-tree",
    "modules": "ri-puzzle-line",
    "remote": "ri-server-line",
    "settings": "ri-settings-3-line",
    "play": "ri-play-fill",
    "continue": "ri-play-fill",
    "pause": "ri-pause-fill",
    "stop": "ri-stop-fill",
    "restart": "ri-restart-line",
    "check": "ri-check-line",
    "check-circle": "ri-checkbox-circle-line",
    "warn": "ri-error-warning-line",
    "flame": "ri-fire-line",
    "pulse": "ri-pulse-line",
    "split": "ri-layout-column-line",
    "sparkle": "ri-sparkling-2-line",
    "sun": "ri-sun-line",
    "moon": "ri-moon-line",
    "terminal": "ri-terminal-box-line",
    "close": "ri-close-line",
    "chevron-down": "ri-arrow-down-s-line",
    "chevron-up": "ri-arrow-up-s-line",
    "chevron-right": "ri-arrow-right-s-line",
    "file-code": "ri-file-code-line",
    "file-json": "ri-braces-line",
    "file-csv": "ri-table-line",
    "file-image": "ri-image-line",
    "file-text": "ri-file-text-line",
    "sym-func": "ri-function-line",
    "sym-class": "ri-box-3-line",
    "sym-enum": "ri-shape-line",
    "step-over": "ri-skip-forward-line",
    "step-into": "ri-corner-down-right-line",
    "step-out": "ri-corner-up-left-line",
    "links": "ri-links-line",
    "cpu": "ri-cpu-line",
    "code": "ri-code-s-slash-line",
    "lightbulb": "ri-lightbulb-line",
    "error-circle": "ri-close-circle-line",
    "info": "ri-information-line",
    "wand": "ri-magic-line",
    "add": "ri-add-line",
    "pin": "ri-pushpin-line",
    "unpin": "ri-unpin-line",
    "trash": "ri-delete-bin-line",
    "copy": "ri-file-copy-line",
    "edit": "ri-edit-line",
    "folder-open": "ri-folder-open-line",
    "arrow-right": "ri-arrow-right-line",
    "arrow-left": "ri-arrow-left-line",
    "more": "ri-more-fill",
    "filter": "ri-filter-3-line",
    "message": "ri-chat-3-line",
    "eye": "ri-eye-line",
    "cursor": "ri-cursor-line",
    "terminal-line": "ri-terminal-line",
    "exception": "ri-flashlight-line",
    "camera": "ri-camera-line",
    "download": "ri-download-2-line",
    "sort": "ri-sort-desc",
    "zoom-out": "ri-zoom-out-line",
    "database": "ri-database-2-line",
    "bookmark": "ri-bookmark-line",
    "clock": "ri-time-line",
    "stack": "ri-stack-line",
    "tests": "ri-test-tube-line",
    "git-commit": "ri-git-commit-line",
    "archive": "ri-archive-line",
    "history": "ri-history-line",
    "diff": "ri-split-cells-horizontal",
    "subtract": "ri-subtract-line",
    "refresh": "ri-refresh-line",
    "compass": "ri-compass-3-line",
    "send-plane-2": "ri-send-plane-2-line",
    "arrow-up": "ri-arrow-up-line",
}

TOKEN_RE = re.compile(r"[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?")


def arc_to_points(x1, y1, rx, ry, phi_deg, large_arc, sweep, x2, y2, segs=6):
    rx, ry = abs(rx), abs(ry)
    if rx < 1e-6 or ry < 1e-6 or (abs(x1 - x2) < 1e-6 and abs(y1 - y2) < 1e-6):
        return [(x2, y2)]
    phi = math.radians(phi_deg % 360.0)
    cos_p, sin_p = math.cos(phi), math.sin(phi)
    dx2 = (x1 - x2) * 0.5
    dy2 = (y1 - y2) * 0.5
    x1p = cos_p * dx2 + sin_p * dy2
    y1p = -sin_p * dx2 + cos_p * dy2
    lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
    if lam > 1.0:
        s = math.sqrt(lam)
        rx *= s
        ry *= s
    num = max(0.0, rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p)
    den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
    coef = math.sqrt(num / den) if den > 1e-9 else 0.0
    if large_arc == sweep:
        coef = -coef
    cxp = coef * (rx * y1p / ry)
    cyp = coef * (-ry * x1p / rx)
    cx = cos_p * cxp - sin_p * cyp + (x1 + x2) * 0.5
    cy = sin_p * cxp + cos_p * cyp + (y1 + y2) * 0.5

    def vec_angle(ux, uy, vx, vy):
        dot = ux * vx + uy * vy
        mag = math.hypot(ux, uy) * math.hypot(vx, vy)
        c = max(-1.0, min(1.0, dot / mag)) if mag > 1e-9 else 1.0
        ang = math.acos(c)
        return -ang if (ux * vy - uy * vx) < 0 else ang

    vx1, vy1 = (x1p - cxp) / rx, (y1p - cyp) / ry
    vx2, vy2 = (-x1p - cxp) / rx, (-y1p - cyp) / ry
    theta1 = vec_angle(1.0, 0.0, vx1, vy1)
    dtheta = vec_angle(vx1, vy1, vx2, vy2)
    if not sweep and dtheta > 0:
        dtheta -= 2.0 * math.pi
    elif sweep and dtheta < 0:
        dtheta += 2.0 * math.pi

    steps = max(segs, int(math.ceil(abs(dtheta) / (math.pi / 4.0))) * 2)
    pts = []
    for k in range(1, steps + 1):
        t = theta1 + dtheta * (k / steps)
        ct, st = math.cos(t), math.sin(t)
        px = cos_p * rx * ct - sin_p * ry * st + cx
        py = sin_p * rx * ct + cos_p * ry * st + cy
        pts.append((px, py))
    return pts


def parse_svg_path(d):
    tokens = TOKEN_RE.findall(d)
    idx = 0
    n = len(tokens)
    cx = cy = sx = sy = 0.0
    last_ctrl = None
    last_cmd = ""
    subpaths = []
    cur = []

    def next_f():
        nonlocal idx
        v = float(tokens[idx])
        idx += 1
        return v

    def is_num():
        return idx < n and not tokens[idx][0].isalpha()

    def push_pt(x, y):
        if not cur or math.hypot(x - cur[-1][0], y - cur[-1][1]) > 0.08:
            cur.append((x, y))

    while idx < n:
        cmd = tokens[idx]
        if cmd[0].isalpha():
            idx += 1
        else:
            cmd = "L" if last_cmd == "M" else ("l" if last_cmd == "m" else last_cmd)

        if cmd in ("M", "m"):
            if len(cur) >= 3:
                subpaths.append(cur)
            cur = []
            x, y = next_f(), next_f()
            if cmd == "m":
                x += cx
                y += cy
            cx, cy = sx, sy = x, y
            cur.append((cx, cy))
            last_ctrl = None
            last_cmd = cmd
            while is_num():
                nx, ny = next_f(), next_f()
                if cmd == "m":
                    nx += cx
                    ny += cy
                cx, cy = nx, ny
                push_pt(cx, cy)
                last_cmd = "l" if cmd == "m" else "L"
        elif cmd in ("L", "l"):
            while is_num():
                x, y = next_f(), next_f()
                if cmd == "l":
                    x += cx
                    y += cy
                cx, cy = x, y
                push_pt(cx, cy)
            last_ctrl = None
            last_cmd = cmd
        elif cmd in ("H", "h"):
            while is_num():
                x = next_f()
                if cmd == "h":
                    x += cx
                cx = x
                push_pt(cx, cy)
            last_ctrl = None
            last_cmd = cmd
        elif cmd in ("V", "v"):
            while is_num():
                y = next_f()
                if cmd == "v":
                    y += cy
                cy = y
                push_pt(cx, cy)
            last_ctrl = None
            last_cmd = cmd
        elif cmd in ("C", "c"):
            while is_num():
                x1, y1, x2, y2, x, y = next_f(), next_f(), next_f(), next_f(), next_f(), next_f()
                if cmd == "c":
                    x1 += cx; y1 += cy; x2 += cx; y2 += cy; x += cx; y += cy
                for k in range(1, 6):
                    t = k / 5.0
                    mt = 1.0 - t
                    px = mt**3 * cx + 3 * mt**2 * t * x1 + 3 * mt * t**2 * x2 + t**3 * x
                    py = mt**3 * cy + 3 * mt**2 * t * y1 + 3 * mt * t**2 * y2 + t**3 * y
                    push_pt(px, py)
                last_ctrl = (x2, y2)
                cx, cy = x, y
            last_cmd = cmd
        elif cmd in ("S", "s"):
            while is_num():
                if last_cmd in ("C", "c", "S", "s") and last_ctrl:
                    x1 = 2 * cx - last_ctrl[0]
                    y1 = 2 * cy - last_ctrl[1]
                else:
                    x1, y1 = cx, cy
                x2, y2, x, y = next_f(), next_f(), next_f(), next_f()
                if cmd == "s":
                    x2 += cx; y2 += cy; x += cx; y += cy
                for k in range(1, 6):
                    t = k / 5.0
                    mt = 1.0 - t
                    px = mt**3 * cx + 3 * mt**2 * t * x1 + 3 * mt * t**2 * x2 + t**3 * x
                    py = mt**3 * cy + 3 * mt**2 * t * y1 + 3 * mt * t**2 * y2 + t**3 * y
                    push_pt(px, py)
                last_ctrl = (x2, y2)
                cx, cy = x, y
                last_cmd = cmd
        elif cmd in ("Q", "q"):
            while is_num():
                x1, y1, x, y = next_f(), next_f(), next_f(), next_f()
                if cmd == "q":
                    x1 += cx; y1 += cy; x += cx; y += cy
                for k in range(1, 5):
                    t = k / 4.0
                    mt = 1.0 - t
                    px = mt * mt * cx + 2 * mt * t * x1 + t * t * x
                    py = mt * mt * cy + 2 * mt * t * y1 + t * t * y
                    push_pt(px, py)
                last_ctrl = (x1, y1)
                cx, cy = x, y
            last_cmd = cmd
        elif cmd in ("A", "a"):
            while is_num():
                rx, ry, rot = next_f(), next_f(), next_f()
                laf = int(next_f())
                sf = int(next_f())
                x, y = next_f(), next_f()
                if cmd == "a":
                    x += cx; y += cy
                for px, py in arc_to_points(cx, cy, rx, ry, rot, laf, sf, x, y, segs=5):
                    push_pt(px, py)
                cx, cy = x, y
            last_ctrl = None
            last_cmd = cmd
        elif cmd in ("Z", "z"):
            if len(cur) >= 3:
                subpaths.append(cur)
            cur = []
            cx, cy = sx, sy
            last_ctrl = None
            last_cmd = cmd
        else:
            break

    if len(cur) >= 3:
        subpaths.append(cur)
    return subpaths


def encode_subpaths(subpaths):
    parts = []
    for sp in subpaths:
        pts = []
        for x, y in sp:
            ix = max(0, min(240, int(round(x * 10.0))))
            iy = max(0, min(240, int(round(y * 10.0))))
            tok = f"{ix},{iy}"
            if not pts or pts[-1] != tok:
                pts.append(tok)
        if len(pts) >= 3:
            parts.append(" ".join(pts))
    return ";".join(parts)


def main():
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    svg_path = os.path.join(root_dir, "..", "milo", "node_modules", "remixicon", "fonts", "remixicon.symbol.svg")
    if len(sys.argv) > 1:
        svg_path = sys.argv[1]
    tree = ET.parse(svg_path)
    syms = {s.attrib.get("id"): s for s in tree.getroot().findall(".//{http://www.w3.org/2000/svg}symbol")}

    lines = [
        "# upstudio/src/ide/remix_paths.up - Official Remix Icon 24x24 vector geometry (generated by scripts/gen_remix_icons.py)",
        "# Coordinate scale: 0..240 (10x of standard 24x24 Remix Icon viewBox), nonzero winding fill.",
        "",
        "func remixIconClass(name: str) -> str {",
    ]
    for alias, ri_id in ICONS.items():
        lines.append(f'    if name == "{alias}" {{ return "{ri_id}" }}')
    lines.append('    return "ri-code-s-slash-line"')
    lines.append("}")
    lines.append("")
    lines.append("func remixIconPolys(name: str) -> str {")

    for alias, ri_id in ICONS.items():
        sym = syms[ri_id]
        all_sp = []
        for p in sym.findall(".//{http://www.w3.org/2000/svg}path"):
            d = p.attrib.get("d", "")
            if d:
                all_sp.extend(parse_svg_path(d))
        enc = encode_subpaths(all_sp)
        lines.append(f'    if name == "{alias}" {{ return "{enc}" }}')

    lines.append('    return ""')
    lines.append("}")
    lines.append("")

    out_path = os.path.join(root_dir, "src", "ide", "remix_paths.up")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"Generated {out_path} with {len(ICONS)} official Remix Icons ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    main()
