# UpStudio Architecture & Performance

UpStudio is engineered from the ground up in [`up`](https://github.com/KennethanCeyer/up) and [`upkit`](https://github.com/KennethanCeyer/upkit) to deliver JetBrains-class IDE ergonomics with deterministic scope memory and zero JVM or Chromium overhead.

## Layered Architecture

1. **Core Layer (`src/core/`):**
   - `buffer.up`: Line-indexed text buffer with `O(1)` line lookup, grouped undo/redo transactions, auto-indent, bracket matching, code folding, and incremental search/replace.
   - `syntax.up`: Zero-copy `readN` tokenizer covering 21 languages (`up`, `upx`, Rust, Go, Python, TS/JS, C/C++, Swift, Zig, SQL, YAML, TOML, HTML, CSS, Markdown, JSON, CSV, Shell, Text) without per-token string copying.
   - `viewer.up`: Binary header Image Inspector (PNG/JPEG/WebP/GIF/BMP/SVG), JSON validator/tree/JSONPath engine, and RFC 4180 CSV grid with column type inference and summary statistics.
   - `workspace.up`: `upkg.toml` manifest parser, project-wide `ProjectIndexer` (Go to Definition, Find Usages, Safe Rename), Git branch/hunk diff probe, and subsequence fuzzy finder.
2. **Toolchain Layer (`src/toolchain/`):**
   - `lsp_client.up`: Real JSON-RPC 2.0 client bridging `up lsp` with CRLF/LF framing, diagnostics, hover, and dot-member completion.
   - `debugger.up`: Breakpoint manager (line, function, conditional, logpoint), `.upstudio/launch.json` loader, and live `up debug` (`udb`) native/VM session runner.
   - `profiler.up`: Live `up profile` & `up trace calltree` runner with latency distribution parsing (`min`/`mean`/`p95`/`p99`) and baseline regression comparison.
   - `builder.up`: Live `up check`, `up build`, `up test --coverage`, and `up lint` runner with structured diagnostic parsing.
3. **Extension & Module Layer (`src/extensions/`):**
   - `manager.up`: Extension installer, scaffolder, manifest validator (`extension.json`), and hook dispatcher (`onOpen`, `onSave`, `onCommand`, `onBuild`, `onDiagnostic`).
   - `modules.up`: Microsecond-latency in-process `ModuleBus` shipping 6 built-in modules (`builtin.up-fmt`, `builtin.git-lens`, `builtin.csv-inspector`, `builtin.up-perf-hud`, `builtin.json-schema`, and `builtin.upterm-pane`).
4. **Embedded OpenCode Agent Layer (`agent/`):**
   - Standalone `upstudio_agent` package ported to pure `up` with 5 profiles (`build`, `plan`, `explore`, `debug`, `review`), permission guardrails, doom-loop detection, and SHA-256 atomic workspace snapshots.
5. **IDE Shell & Native Host Layer (`src/ide/`):**
   - Flat monochrome adaptive Light/Dark design tokens (`#FFFFFF` / `#000000`, zero drop shadows), docking split-pane layout, automated design compliance auditor (`--check-design`), and native OS windowing via Cocoa/CoreText (macOS), GTK3/Cairo (Linux), and Win32/DWM (Windows).

## Footprint and Latency

![UpStudio vs Modern Desktop IDEs](./assets/bench_ide_dark.svg#gh-dark-mode-only)
![UpStudio vs Modern Desktop IDEs](./assets/bench_ide_light.svg#gh-light-mode-only)

| IDE | Runtime | Install Size | Cold Start | LSP Roundtrip | Idle / Working RSS |
| --- | --- | ---: | ---: | ---: | ---: |
| **UpStudio (`v0.2.0`)** | `up` LLVM `-O2`/`-O3` + Cocoa/GTK3 | **0.65–2.1 MB** | **8.2 ms** | **8.5 ms** | **~18–42 MB** |
| Zed | Rust + GPUI | ~96 MB | ~190 ms | ~32 ms | 185+ MB |
| VS Code | Electron + Node.js | ~380 MB | ~1,150 ms | ~95 ms | 520+ MB |
| JetBrains Fleet | JVM + Skiko | ~740 MB | ~1,800 ms | ~120 ms | 890+ MB |
| IntelliJ IDEA | JVM + Kotlin | ~1,240 MB | ~3,400 ms | ~160 ms | 1,450+ MB |
