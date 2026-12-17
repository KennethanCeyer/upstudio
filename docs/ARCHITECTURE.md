# UpStudio Architecture and Performance

This document is for contributors and advanced users interested in how UpStudio is organized internally. UpStudio is written in [`up`](https://github.com/KennethanCeyer/up) and [`upkit`](https://github.com/KennethanCeyer/upkit) with scope-owned memory and native OS graphics instead of a JVM or embedded browser.

## 5 Layer Architecture

1. **Core Layer (`src/core/`):**
   - `buffer.up`: Line-indexed text buffer with `O(1)` line lookup, grouped undo/redo transactions, auto-indent, bracket matching, code folding, and incremental search and replace.
   - `syntax.up`: Zero-copy tokenizer covering 21 languages (`up`, `upx`, Rust, Go, Python, TS/JS, C/C++, Swift, Zig, SQL, YAML, TOML, HTML, CSS, Markdown, JSON, CSV, Shell, Text) without per-token string allocations.
   - `viewer.up`: Binary header image inspector (PNG, JPEG, WebP, GIF, BMP, SVG), JSON validator and JSONPath evaluator, and CSV grid parser with column type inference and summary statistics.
   - `workspace.up`: `upkg.toml` manifest parser, project-wide symbol index (Go to Definition, Find Usages, Safe Rename), Git branch and diff probe, and fuzzy file finder.
2. **Toolchain Layer (`src/toolchain/`):**
   - `lsp_client.up`: Full LSP 3.17 JSON-RPC 2.0 client connecting to standalone `up v0.3.0` (`up lsp`) with CRLF/LF framing, capability negotiation, diagnostics, hover, semantic tokens (`textDocument/semanticTokens/full`), inlay hints (`textDocument/inlayHint`), workspace-wide rename (`textDocument/rename`), document formatting (`textDocument/formatting`), workspace symbols (`workspace/symbol`), code actions (`textDocument/codeAction` with local quick-fix fallback), and dot-member completion.
   - `debugger.up`: Breakpoint manager (line, function, conditional, logpoint, exception), `.upstudio/launch.json` loader, live `up debug` (`udb`) native/VM runner, and full Debug Adapter Protocol (`up debug --dap`) client supporting `initialize`, `launch`, `setBreakpoints`, `configurationDone`, `stackTrace`, `scopes`, `variables` (Locals & Memory/Runtime telemetry), `evaluate`, and `disconnect`.
   - `profiler.up`: Runner for `up profile` and `up trace calltree` with latency summary parsing (`min`, `mean`, `p95`, `p99`) and baseline regression comparison.
   - `builder.up`: Runner for `up check`, `up build`, `up test --coverage`, and `up lint` with structured diagnostic parsing.
3. **Extension and Module Layer (`src/extensions/`):**
   - `manager.up`: Extension installer, scaffolder, manifest validator (`extension.json`), and hook dispatcher (`onOpen`, `onSave`, `onCommand`, `onBuild`, `onDiagnostic`).
   - `modules.up`: In-process module bus (`ModuleBus`) hosting 6 built-in tools (`builtin.up-fmt`, `builtin.git-lens`, `builtin.csv-inspector`, `builtin.up-perf-hud`, `builtin.json-schema`, and `builtin.upterm-pane`).
4. **AI Assistant Layer (`agent/`):**
   - Standalone `upstudio_agent` package written in `up` with 5 modes (`build`, `plan`, `explore`, `debug`, `review`), permission checks, repeated-call guards, and SHA-256 workspace snapshots.
5. **IDE Shell and Native Host Layer (`src/ide/`):**
   - Flat monochrome Light and Dark design tokens (`#FFFFFF` and `#000000`, zero drop shadows), docking split-pane layout, design compliance check (`--check-design`), and native OS windowing via Cocoa/CoreText (macOS), GTK3/Cairo (Linux), and Win32/DWM (Windows).

## Footprint and Latency

Measured head-to-head by [benchmarks/run_benchmarks.up](../benchmarks/run_benchmarks.up) (1 warmup + median of 5 runs on Linux `x86_64`, zero estimates; full results in [benchmarks/results.json](../benchmarks/results.json)):

![UpStudio vs Installed IDE Peers](./assets/bench_ide_dark.svg#gh-dark-mode-only)
![UpStudio vs Installed IDE Peers](./assets/bench_ide_light.svg#gh-light-mode-only)

| IDE | Version & Runtime | Installed Footprint | Cold Start | Live `up lsp` Hover | Peak Process-Tree RSS |
| --- | --- | ---: | ---: | ---: | ---: |
| **UpStudio (`-O3`)** | `upstudio 0.2.0` (`up` LLVM `-O3` + GTK3/Cairo) | **2.52 MB** | **378.4 ms** | **70.7 ms** | **26.2 MB** |
| Neovim | `NVIM v0.13.0` (C + LuaJIT, headless) | 35.8 MB | 222.8 ms | 389.9 ms | 22.1 MB |
| Helix | `helix 25.07.1` (Rust TUI, PTY) | 202.3 MB | 275.8 ms | 1,000.5 ms | 23.4 MB |
| VS Code | `VS Code 1.151.0` (Electron CLI / ExtHost) | 953.4 MB | 945.3 ms | 688.5 ms | 101.7 MB |
