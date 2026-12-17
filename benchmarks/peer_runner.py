#!/usr/bin/env python3
"""Executes warmup + >=5-run median IDE benchmarks for UpStudio, Neovim, Helix, and VS Code."""

import json
import os
import shutil
import statistics
import subprocess
import sys
import tempfile

from peer_probe import (
    dir_size_mb,
    ensure_peers,
    file_size_mb,
    run_helix_pty,
    run_measured,
    run_vscode_electron_xvfb,
)


def bench_runs(fn, runs=5):
    fn()  # warmup
    times = []
    rss_vals = []
    for _ in range(runs):
        ms, rss = fn()
        times.append(ms)
        rss_vals.append(rss)
    return round(statistics.median(times), 2), round(max(rss_vals), 2)


def main():
    repo_dir = os.path.abspath(sys.argv[1])
    upstudio_bin = os.path.abspath(sys.argv[2])
    out_json = os.path.abspath(sys.argv[3])
    runs = int(sys.argv[4]) if len(sys.argv) > 4 else 5

    up_bin = shutil.which("up")
    if not up_bin:
        raise RuntimeError("up compiler not found on PATH")

    fixture_src = os.path.join(repo_dir, "benchmarks/fixtures/sample_lsp.up")
    peers = ensure_peers()
    ws = tempfile.mkdtemp(prefix="upstudio-bench-ws-")
    try:
        sample = os.path.join(ws, "sample_lsp.up")
        shutil.copy2(fixture_src, sample)
        with open(os.path.join(ws, "upkg.toml"), "w", encoding="utf-8") as f:
            f.write('[package]\nname = "bench_ws"\nversion = "0.1.0"\n')

        # 1. UpStudio (-O3 single native binary)
        up_cold_ms, up_cold_rss = bench_runs(
            lambda: run_measured([upstudio_bin, "--bench-gui", sample], ws, expected_sub="UPSTUDIO_GUI_BENCH_OK"),
            runs,
        )
        up_lsp_ms, up_lsp_rss = bench_runs(
            lambda: run_measured([upstudio_bin, "--lsp", sample, "16", "5"], ws, expected_sub="func computeScore: int"),
            runs,
        )
        up_ver = subprocess.check_output([upstudio_bin, "--version"], text=True).strip()

        # 2. Neovim
        lua_path = os.path.join(ws, "nvim_lsp.lua")
        with open(lua_path, "w", encoding="utf-8") as f:
            f.write(
                f"""local done = false
vim.cmd('edit ' .. vim.fn.fnameescape({sample!r}))
vim.lsp.start({{
  name = 'up-lsp',
  cmd = {{ {up_bin!r}, 'lsp' }},
  root_dir = {ws!r},
  on_attach = function(client, bufnr)
    client:request('textDocument/hover', {{
      textDocument = {{ uri = vim.uri_from_bufnr(bufnr) }},
      position = {{ line = 16, character = 5 }},
    }}, function(err, result)
      if result then io.stdout:write('NVIM_LSP_OK\\n') end
      done = true
    end, bufnr)
  end,
}})
vim.wait(4000, function() return done end, 2)
for _, c in ipairs(vim.lsp.get_clients()) do c:stop(true) end
vim.cmd('qa!')
"""
            )
        nv_cold_ms, nv_cold_rss = bench_runs(
            lambda: run_measured([peers["nvim_bin"], "--headless", "--clean", "-n", sample, "+q"], ws),
            runs,
        )
        nv_lsp_ms, nv_lsp_rss = bench_runs(
            lambda: run_measured([peers["nvim_bin"], "--headless", "--clean", "-n", "-S", lua_path], ws, expected_sub="NVIM_LSP_OK"),
            runs,
        )
        nv_ver = subprocess.check_output([peers["nvim_bin"], "--version"], text=True).splitlines()[0].strip()

        # 3. Helix
        xdg_clean = os.path.join(ws, "hx_clean")
        xdg_lsp = os.path.join(ws, "hx_lsp")
        os.makedirs(os.path.join(xdg_clean, "helix"), exist_ok=True)
        os.makedirs(os.path.join(xdg_lsp, "helix"), exist_ok=True)
        with open(os.path.join(xdg_clean, "helix/config.toml"), "w", encoding="utf-8") as f:
            f.write("")
        with open(os.path.join(xdg_lsp, "helix/config.toml"), "w", encoding="utf-8") as f:
            f.write("")
        with open(os.path.join(xdg_lsp, "helix/languages.toml"), "w", encoding="utf-8") as f:
            f.write(
                f'[language-server.up-lsp]\ncommand = "{up_bin}"\nargs = ["lsp"]\n\n'
                '[[language]]\nname = "up"\nscope = "source.up"\nfile-types = ["up"]\nlanguage-servers = ["up-lsp"]\n'
            )
        hx_cold_ms, hx_cold_rss = bench_runs(
            lambda: run_helix_pty(peers["hx_bin"], peers["hx_runtime"], xdg_clean, sample, ws, lsp_mode=False),
            runs,
        )
        hx_lsp_ms, hx_lsp_rss = bench_runs(
            lambda: run_helix_pty(peers["hx_bin"], peers["hx_runtime"], xdg_lsp, f"{sample}:17:6", ws, lsp_mode=True),
            runs,
        )
        hx_ver = subprocess.check_output([peers["hx_bin"], "--version"], text=True).strip()

        # 4. VS Code (Electron GUI under Xvfb when DISPLAY is active, otherwise CLI + Electron ExtHost)
        disp = os.environ.get("DISPLAY", "")
        xvfb_probe = run_vscode_electron_xvfb(peers["code_elec"], sample, ws) if disp else None
        if xvfb_probe is not None:
            vsc_cold_ms, vsc_cold_rss = bench_runs(
                lambda: run_vscode_electron_xvfb(peers["code_elec"], sample, ws),
                runs,
            )
            vsc_runtime_label = "Electron GUI (Xvfb)"
            display_mode = "xvfb"
        else:
            vsc_cold_ms, vsc_cold_rss = bench_runs(
                lambda: run_measured([peers["code_cli"], "--version"], ws),
                runs,
            )
            vsc_runtime_label = "Electron CLI (headless)"
            display_mode = "headless"

        vs_lsp_js = os.path.join(ws, "vscode_lsp_probe.js")
        with open(vs_lsp_js, "w", encoding="utf-8") as f:
            f.write(
                """const fs = require('fs');
const { spawn } = require('child_process');
const upBin = process.argv[2];
const samplePath = process.argv[3];
const content = fs.readFileSync(samplePath, 'utf8');
function frame(obj) {
  const body = JSON.stringify(obj);
  return `Content-Length: ${Buffer.byteLength(body, 'utf8')}\\r\\n\\r\\n${body}`;
}
const child = spawn(upBin, ['lsp'], { stdio: ['pipe', 'pipe', 'ignore'] });
let out = '';
child.stdout.on('data', (chunk) => {
  out += chunk.toString('utf8');
  if (out.includes('"id":2') && out.includes('computeScore')) {
    child.stdin.write(frame({ jsonrpc: '2.0', id: 3, method: 'shutdown' }));
    child.stdin.write(frame({ jsonrpc: '2.0', method: 'exit' }));
    child.stdin.end();
  }
});
child.on('exit', () => {
  if (out.includes('computeScore')) { console.log('VSCODE_LSP_OK'); process.exit(0); }
  process.exit(1);
});
child.stdin.write(frame({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { rootUri: 'file:///tmp', capabilities: {} } }));
child.stdin.write(frame({ jsonrpc: '2.0', method: 'initialized', params: {} }));
child.stdin.write(frame({ jsonrpc: '2.0', method: 'textDocument/didOpen', params: { textDocument: { uri: 'file://' + samplePath, languageId: 'up', version: 1, text: content } } }));
child.stdin.write(frame({ jsonrpc: '2.0', id: 2, method: 'textDocument/hover', params: { textDocument: { uri: 'file://' + samplePath }, position: { line: 16, character: 5 } } }));
"""
            )
        env_vs = os.environ.copy()
        env_vs["ELECTRON_RUN_AS_NODE"] = "1"
        vsc_lsp_ms, vsc_lsp_rss = bench_runs(
            lambda: run_measured([peers["code_elec"], vs_lsp_js, up_bin, sample], ws, env=env_vs, expected_sub="VSCODE_LSP_OK"),
            runs,
        )
        vsc_ver = "VS Code " + subprocess.check_output([peers["code_cli"], "--version"], text=True).splitlines()[0].strip()

        cpu_model = "x86_64"
        try:
            for ln in subprocess.check_output(["lscpu"], text=True).splitlines():
                if ln.startswith("Model name:"):
                    cpu_model = ln.split(":", 1)[1].strip()
                    break
        except Exception:
            pass
        env_doc = {
            "os": f"{os.uname().sysname} {os.uname().release} ({os.uname().machine})",
            "cpu": cpu_model,
            "vcpus": os.cpu_count() or 1,
            "machineType": "local-linux-x86_64",
        }
        env_path = os.environ.get("BENCH_ENV_JSON", "")
        if env_path and os.path.exists(env_path):
            with open(env_path, "r", encoding="utf-8") as f:
                env_doc = json.load(f)

        doc = {
            "environment": env_doc,
            "meta": {
                "runs": runs,
                "warmup": 1,
                "statistic": f"median-of-{runs}-after-warmup",
                "display_mode": display_mode,
                "fixture": "benchmarks/fixtures/sample_lsp.up",
            },
            "peers": {
                "upstudio": {
                    "label": "UpStudio (-O3)",
                    "version": up_ver,
                    "runtime": "up LLVM -O3 + GTK3/Cairo",
                    "cold_start_ms": up_cold_ms,
                    "lsp_roundtrip_ms": up_lsp_ms,
                    "peak_rss_mb": round(max(up_cold_rss, up_lsp_rss), 2),
                    "install_mb": round(file_size_mb(upstudio_bin), 2),
                },
                "neovim": {
                    "label": "Neovim",
                    "version": nv_ver,
                    "runtime": "C + LuaJIT (headless)",
                    "cold_start_ms": nv_cold_ms,
                    "lsp_roundtrip_ms": nv_lsp_ms,
                    "peak_rss_mb": round(max(nv_cold_rss, nv_lsp_rss), 2),
                    "install_mb": round(dir_size_mb(peers["nvim_dir"]), 2),
                },
                "helix": {
                    "label": "Helix",
                    "version": hx_ver,
                    "runtime": "Rust TUI (PTY)",
                    "cold_start_ms": hx_cold_ms,
                    "lsp_roundtrip_ms": hx_lsp_ms,
                    "peak_rss_mb": round(max(hx_cold_rss, hx_lsp_rss), 2),
                    "install_mb": round(dir_size_mb(peers["hx_dir"]), 2),
                },
                "vscode": {
                    "label": "VS Code",
                    "version": vsc_ver,
                    "runtime": vsc_runtime_label,
                    "cold_start_ms": vsc_cold_ms,
                    "lsp_roundtrip_ms": vsc_lsp_ms,
                    "peak_rss_mb": round(max(vsc_cold_rss, vsc_lsp_rss), 2),
                    "install_mb": round(dir_size_mb(peers["code_dir"]), 2),
                },
            },
        }
        with open(out_json, "w", encoding="utf-8") as f:
            json.dump(doc, f, indent=2)
        print(f"Wrote {out_json} (display_mode={display_mode})")
        for k, v in doc["peers"].items():
            print(
                f"  {v['label']:16s} | cold={v['cold_start_ms']:7.2f} ms | lsp={v['lsp_roundtrip_ms']:7.2f} ms | rss={v['peak_rss_mb']:6.2f} MB | size={v['install_mb']:6.2f} MB"
            )
    finally:
        shutil.rmtree(ws, ignore_errors=True)


if __name__ == "__main__":
    main()
