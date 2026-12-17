#!/usr/bin/env python3
"""Fair installed-IDE peer benchmark probe for UpStudio (cold start, live `up lsp` roundtrip, Peak RSS, footprint)."""

import ctypes
import fcntl
import json
import os
import pty
import select
import shutil
import statistics
import struct
import subprocess
import sys
import tempfile
import termios
import threading
import time

STAGE_PEERS = os.environ.get("UPSTUDIO_BENCH_PEERS", "/tmp/upstudio-bench-stage/peers")


def dir_size_mb(path: str) -> float:
    total = 0
    for root, _, files in os.walk(path):
        for fn in files:
            fp = os.path.join(root, fn)
            if not os.path.islink(fp):
                try:
                    total += os.path.getsize(fp)
                except OSError:
                    pass
    return total / (1024.0 * 1024.0)


def file_size_mb(path: str) -> float:
    return os.path.getsize(path) / (1024.0 * 1024.0)


def tree_rss_kb(root_pid: int) -> int:
    if root_pid <= 0:
        return 0
    ppid_of = {}
    rss_of = {}
    try:
        entries = os.listdir("/proc")
    except OSError:
        return 0
    for nm in entries:
        if not nm.isdigit():
            continue
        pid = int(nm)
        try:
            with open(f"/proc/{nm}/status", "r", encoding="utf-8", errors="ignore") as f:
                ppid = 0
                rss = 0
                for line in f:
                    if line.startswith("PPid:"):
                        ppid = int(line[5:].strip())
                    elif line.startswith("VmRSS:"):
                        rss = int(line[6:].strip().split()[0])
                ppid_of[pid] = ppid
                rss_of[pid] = rss
        except OSError:
            continue
    tree = {root_pid}
    changed = True
    while changed:
        changed = False
        for pid, ppid in ppid_of.items():
            if pid not in tree and ppid in tree:
                tree.add(pid)
                changed = True
    return sum(rss_of.get(pid, 0) for pid in tree)


def _sample_tree_rss_bg(pid: int, stop_ev: threading.Event, out_box: list):
    peak = 0
    while not stop_ev.is_set():
        kb = tree_rss_kb(pid)
        if kb > peak:
            peak = kb
        stop_ev.wait(0.005)
    out_box[0] = peak


def run_measured(cmd, cwd, env=None, expected_sub=None):
    rss_file = tempfile.NamedTemporaryFile(prefix="bench-rss-", delete=False)
    rss_path = rss_file.name
    rss_file.close()
    use_time = os.path.exists("/usr/bin/time")
    run_cmd = ["/usr/bin/time", "-f", "%M", "-o", rss_path] + list(cmd) if use_time else list(cmd)
    t0 = time.perf_counter()
    proc = subprocess.Popen(
        run_cmd,
        cwd=cwd,
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        start_new_session=True,
    )
    stop_ev = threading.Event()
    peak_box = [0]
    th = threading.Thread(target=_sample_tree_rss_bg, args=(proc.pid, stop_ev, peak_box), daemon=True)
    th.start()
    out, err = proc.communicate()
    wall_ms = (time.perf_counter() - t0) * 1000.0
    stop_ev.set()
    th.join(timeout=0.5)
    ru_kb = 0
    try:
        raw_rss = open(rss_path, "r", encoding="utf-8").read().strip()
        if raw_rss.isdigit():
            ru_kb = int(raw_rss)
    except OSError:
        pass
    finally:
        try:
            os.remove(rss_path)
        except OSError:
            pass
    peak_kb = max(peak_box[0], ru_kb)
    txt = out.decode("utf-8", errors="replace") + err.decode("utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed rc={proc.returncode}: {cmd}\n{txt}")
    if expected_sub and expected_sub not in txt:
        raise RuntimeError(f"Missing token {expected_sub!r} in output of {cmd}:\n{txt}")
    return wall_ms, peak_kb / 1024.0


def ensure_peers():
    os.makedirs(STAGE_PEERS, exist_ok=True)
    nvim_bin = shutil.which("nvim") or os.path.join(STAGE_PEERS, "nvim/bin/nvim")
    if not os.path.exists(nvim_bin):
        tgz = os.path.join(STAGE_PEERS, "nvim.tar.gz")
        subprocess.run(
            ["curl", "-fsSL", "https://github.com/neovim/neovim/releases/latest/download/nvim-linux-x86_64.tar.gz", "-o", tgz],
            check=True,
        )
        os.makedirs(os.path.join(STAGE_PEERS, "nvim"), exist_ok=True)
        subprocess.run(["tar", "-xzf", tgz, "--strip-components=1", "-C", os.path.join(STAGE_PEERS, "nvim")], check=True)
        os.remove(tgz)
        nvim_bin = os.path.join(STAGE_PEERS, "nvim/bin/nvim")

    hx_bin = shutil.which("hx") or os.path.join(STAGE_PEERS, "helix/hx")
    hx_runtime = os.path.join(STAGE_PEERS, "helix/runtime")
    if not os.path.exists(hx_bin):
        txz = os.path.join(STAGE_PEERS, "helix.tar.xz")
        subprocess.run(
            ["curl", "-fsSL", "https://github.com/helix-editor/helix/releases/download/25.07.1/helix-25.07.1-x86_64-linux.tar.xz", "-o", txz],
            check=True,
        )
        os.makedirs(os.path.join(STAGE_PEERS, "helix"), exist_ok=True)
        subprocess.run(["tar", "-xJf", txz, "--strip-components=1", "-C", os.path.join(STAGE_PEERS, "helix")], check=True)
        os.remove(txz)
        hx_bin = os.path.join(STAGE_PEERS, "helix/hx")

    code_cli = shutil.which("code") or os.path.join(STAGE_PEERS, "vscode/bin/code")
    code_root = os.path.join(STAGE_PEERS, "vscode")
    if not os.path.exists(code_cli):
        tgz = os.path.join(STAGE_PEERS, "vscode.tar.gz")
        subprocess.run(
            ["curl", "-fsSL", "https://code.visualstudio.com/sha/download?build=stable&os=linux-x64", "-o", tgz],
            check=True,
        )
        os.makedirs(code_root, exist_ok=True)
        subprocess.run(["tar", "-xzf", tgz, "--strip-components=1", "-C", code_root], check=True)
        os.remove(tgz)
        code_cli = os.path.join(code_root, "bin/code")
    else:
        code_root = os.path.dirname(os.path.dirname(os.path.realpath(code_cli)))

    return {
        "nvim_bin": nvim_bin,
        "nvim_dir": os.path.dirname(os.path.dirname(os.path.realpath(nvim_bin))),
        "hx_bin": hx_bin,
        "hx_dir": os.path.dirname(os.path.realpath(hx_bin)),
        "hx_runtime": hx_runtime if os.path.isdir(hx_runtime) else "/usr/lib/helix/runtime",
        "code_cli": code_cli,
        "code_elec": os.path.join(code_root, "code"),
        "code_dir": code_root,
    }


def run_helix_pty(hx_bin, hx_runtime, xdg_home, target_arg, cwd, lsp_mode=False):
    env = os.environ.copy()
    env["HELIX_RUNTIME"] = hx_runtime
    env["XDG_CONFIG_HOME"] = xdg_home
    env["TERM"] = "xterm-256color"
    t0 = time.perf_counter()
    master, slave = pty.openpty()
    fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 40, 120, 0, 0))
    proc = subprocess.Popen(
        [hx_bin, target_arg],
        cwd=cwd,
        stdin=slave,
        stdout=slave,
        stderr=slave,
        env=env,
        close_fds=True,
        start_new_session=True,
    )
    os.close(slave)
    buf = b""
    replied_osc = False
    replied_da = False
    rendered = False
    sent_q = False
    got_hover = False
    last_probe = 0.0
    stop_ev = threading.Event()
    peak_box = [0]
    th = threading.Thread(target=_sample_tree_rss_bg, args=(proc.pid, stop_ev, peak_box), daemon=True)
    th.start()
    deadline = time.perf_counter() + 6.0
    while time.perf_counter() < deadline:
        rlist, _, _ = select.select([master], [], [], 0.002)
        if rlist:
            try:
                chunk = os.read(master, 8192)
                if not chunk:
                    break
                buf += chunk
                if not replied_osc and b"\x1b]11;?" in buf:
                    os.write(master, b"\x1b]11;rgb:1111/1313/1818\x07")
                    replied_osc = True
                if not replied_da and (b"\x1b[c" in buf or b"\x1b[0c" in buf or b"\x1b[?u" in buf):
                    os.write(master, b"\x1b[?62;c")
                    replied_da = True
                if not rendered and b"computeScore" in buf:
                    rendered = True
                    if not lsp_mode and not sent_q:
                        os.write(master, b":q!\r")
                        sent_q = True
                if lsp_mode and rendered and not got_hover and b"func computeScore: int" in buf:
                    got_hover = True
                    os.write(master, b"\x1b")
                    time.sleep(0.01)
                    os.write(master, b":q!\r")
                    sent_q = True
            except OSError:
                break
        if lsp_mode and rendered and not got_hover and (time.perf_counter() - last_probe) >= 0.03:
            try:
                os.write(master, b" k")
            except OSError:
                break
            last_probe = time.perf_counter()
        if proc.poll() is not None:
            break
    wall_ms = (time.perf_counter() - t0) * 1000.0
    stop_ev.set()
    th.join(timeout=0.5)
    peak_kb = peak_box[0]
    if proc.poll() is None:
        proc.kill()
        proc.wait()
    os.close(master)
    if (lsp_mode and not got_hover) or (not lsp_mode and not sent_q):
        raise RuntimeError(f"Helix probe incomplete (lsp={lsp_mode}, rendered={rendered}, hover={got_hover})")
    return wall_ms, peak_kb / 1024.0


def x11_window_count(display_str: str) -> int:
    try:
        x11 = ctypes.CDLL("libX11.so.6")
        x11.XOpenDisplay.argtypes = [ctypes.c_char_p]
        x11.XOpenDisplay.restype = ctypes.c_void_p
        x11.XDefaultRootWindow.argtypes = [ctypes.c_void_p]
        x11.XDefaultRootWindow.restype = ctypes.c_ulong
        x11.XQueryTree.argtypes = [
            ctypes.c_void_p, ctypes.c_ulong,
            ctypes.POINTER(ctypes.c_ulong), ctypes.POINTER(ctypes.c_ulong),
            ctypes.POINTER(ctypes.c_void_p), ctypes.POINTER(ctypes.c_uint),
        ]
        x11.XFree.argtypes = [ctypes.c_void_p]
        x11.XCloseDisplay.argtypes = [ctypes.c_void_p]
        dpy = x11.XOpenDisplay(display_str.encode())
        if not dpy:
            return -1
        root = x11.XDefaultRootWindow(dpy)
        r_ret = ctypes.c_ulong()
        p_ret = ctypes.c_ulong()
        children = ctypes.c_void_p()
        n = ctypes.c_uint()
        x11.XQueryTree(dpy, root, ctypes.byref(r_ret), ctypes.byref(p_ret), ctypes.byref(children), ctypes.byref(n))
        if children.value:
            x11.XFree(children)
        x11.XCloseDisplay(dpy)
        return int(n.value)
    except Exception:
        return -1


def run_vscode_electron_xvfb(code_elec, sample_path, ws_dir):
    disp = os.environ.get("DISPLAY", "")
    base_wins = x11_window_count(disp)
    if base_wins < 0:
        return None
    tmp_ud = tempfile.mkdtemp(prefix="vsc-ud-")
    tmp_ext = tempfile.mkdtemp(prefix="vsc-ext-")
    t0 = time.perf_counter()
    proc = subprocess.Popen(
        [
            code_elec,
            "--no-sandbox",
            "--disable-gpu",
            "--skip-welcome",
            "--skip-release-notes",
            "--disable-workspace-trust",
            f"--user-data-dir={tmp_ud}",
            f"--extensions-dir={tmp_ext}",
            sample_path,
        ],
        cwd=ws_dir,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        start_new_session=True,
    )
    peak_kb = 0
    mapped_ms = None
    deadline = time.perf_counter() + 15.0
    while time.perf_counter() < deadline:
        kb = tree_rss_kb(proc.pid)
        if kb > peak_kb:
            peak_kb = kb
        cur_wins = x11_window_count(disp)
        if cur_wins > base_wins and kb > 60000:
            mapped_ms = (time.perf_counter() - t0) * 1000.0
            # Sample briefly for renderer initialization RSS
            for _ in range(10):
                time.sleep(0.03)
                kb2 = tree_rss_kb(proc.pid)
                if kb2 > peak_kb:
                    peak_kb = kb2
            break
        time.sleep(0.015)
    try:
        os.killpg(proc.pid, 15)
    except Exception:
        proc.terminate()
    try:
        proc.wait(timeout=3)
    except Exception:
        proc.kill()
    shutil.rmtree(tmp_ud, ignore_errors=True)
    shutil.rmtree(tmp_ext, ignore_errors=True)
    if mapped_ms is None:
        return None
    return mapped_ms, peak_kb / 1024.0
