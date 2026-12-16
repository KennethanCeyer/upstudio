<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="128" alt="UpStudio logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="128" alt="UpStudio logo" />
</p>

<h1 align="center">UpStudio</h1>

<p align="center">
  Native desktop IDE for the <a href="https://uplang.dev">up</a> programming language — pure <code>up</code> Cocoa/CoreText &amp; GTK3/Cairo UI, live <code>up lsp</code>, <code>udb</code> debugger, CPU flamegraphs, and embedded OpenCode agent harness.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upstudio/actions/workflows/ci.yml"><img src="./docs/assets/badge_tests.svg" alt="Tests" /></a>
  <a href="./scripts/test_all.sh"><img src="./docs/assets/badge_coverage.svg" alt="Coverage" /></a>
  <a href="https://github.com/KennethanCeyer/upstudio/releases/tag/v0.2.0"><img src="https://img.shields.io/badge/release-v0.2.0-555555?style=flat&labelColor=222222" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-555555?style=flat&labelColor=222222" alt="License" /></a>
  <a href="https://studio.uplang.dev"><img src="https://img.shields.io/badge/docs-studio.uplang.dev-555555?style=flat&labelColor=222222" alt="Docs" /></a>
</p>

<p align="center">
  <img src="./docs/assets/workflow_dark.webp#gh-dark-mode-only" width="900" alt="UpStudio live native desktop workflow capture" />
  <img src="./docs/assets/workflow_light.webp#gh-light-mode-only" width="900" alt="UpStudio live native desktop workflow capture" />
</p>

UpStudio compiles directly to native machine code through LLVM 18 with zero Electron, Chromium, or JVM runtime overhead — delivering a 645 KB macOS bundle, ~8.2 ms cold start, and direct integration with `up lsp`, `udb`, `up profile`, `up trace`, and `up test --coverage`.

## Install

### One-Line CLI Install

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.sh | sh
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.ps1 | iex
```

### Direct Release Packages (`v0.2.0`)

| Platform | Package | Size | Download |
| --- | --- | ---: | --- |
| macOS Apple Silicon (`arm64`) | `UpStudio.app` + CLI (`.tar.gz`) | 645 KB | [UpStudio-v0.2.0-darwin-arm64.tar.gz](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/UpStudio-v0.2.0-darwin-arm64.tar.gz) |
| macOS Intel (`x86_64`) | `UpStudio.app` + CLI (`.tar.gz`) | 643 KB | [UpStudio-v0.2.0-darwin-x86_64.tar.gz](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/UpStudio-v0.2.0-darwin-x86_64.tar.gz) |
| Linux `x86_64` | Debian / Ubuntu (`.deb`) | 671 KB | [upstudio-v0.2.0-linux-x86_64.deb](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/upstudio-v0.2.0-linux-x86_64.deb) |
| Linux `aarch64` | Debian / Ubuntu (`.deb`) | 603 KB | [upstudio-v0.2.0-linux-aarch64.deb](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/upstudio-v0.2.0-linux-aarch64.deb) |
| Windows `x86_64` | Portable Bundle (`.zip`) | 773 KB | [upstudio-v0.2.0-windows-x86_64.zip](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/upstudio-v0.2.0-windows-x86_64.zip) |
| Checksums | SHA-256 Manifest | 1.4 KB | [SHA256SUMS.txt](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/SHA256SUMS.txt) |

## Quick Start

Open any `up` workspace in the native desktop IDE or invoke headless toolchain diagnostics from the CLI:

```bash
upstudio .                              # launch native Cocoa/GTK3 desktop IDE
upstudio --lsp src/main.up              # probe live up lsp diagnostics and completion
upstudio --debug src/main.up main       # run interactive udb breakpoint session
upstudio --profile examples/fib.up      # capture latency distribution & flamegraph
upstudio --modules                      # list active zero-copy ModuleBus plugins
```

## Native Desktop Captures

| Editor & Live `up lsp` | Interactive `udb` Debugger |
| :---: | :---: |
| ![Editor](docs/assets/ide_editor_dark.webp) | ![Debugger](docs/assets/ide_debug_dark.webp) |

| CPU Flamegraph Profiler | Split Viewers (CSV Grid & JSON Inspector) |
| :---: | :---: |
| ![Profiler](docs/assets/ide_profile_dark.webp) | ![Viewers](docs/assets/ide_viewers_dark.webp) |

| OpenCode Agent Harness (`upstudio/agent`) | Search Everywhere (`Cmd+K`) |
| :---: | :---: |
| ![Agent](docs/assets/ide_agent_dark.webp) | ![Palette](docs/assets/ide_palette_dark.webp) |

## Capabilities

- **Native Cocoa/CoreText (macOS) & GTK3/Cairo (Linux) IDE:** Custom-rendered monochrome Light/Dark UI with zero drop shadows, clickable breakpoint gutter, split panes, and unified `up` brand geometry.
- **JetBrains-Class Editor & Refactoring:** Auto-indent, bracket matching, comment toggle, line move/duplicate, grouped undo/redo, and project-wide `ProjectIndexer` (Go to Definition, Find Usages, Safe Rename preview & apply, Find in Files, Git gutter diff hunks).
- **Full `up` Toolchain Integration:** Live LSP 3.17 (`up lsp` + `up check` diagnostics + dot-member completion + quick fixes), interactive `udb` debugger (line/function/conditional/logpoint breakpoints, stepping, watches, `.upstudio/launch.json`), hierarchical CPU flamegraph profiler (`up profile` + `up trace calltree`), and Test Explorer with LLVM coverage parsing.
- **21-Language Syntax Highlighting & Native Viewers:** Zero-copy tokenizer for `up`, `upx`, Rust, Go, Python, TS/JS, C/C++, Swift, Zig, SQL, YAML, TOML, HTML, CSS, Markdown, JSON, CSV, Shell, and Text — plus binary Image Viewer (PNG/JPEG/GIF/WebP/SVG), JSON Tree/JSONPath, and RFC 4180 CSV Grid with column statistics.
- **Zero-Copy ModuleBus (6 Built-In Modules) & Extensions:** `builtin.up-fmt`, `builtin.git-lens`, `builtin.csv-inspector`, `builtin.up-perf-hud`, `builtin.json-schema`, and `builtin.upterm-pane`, plus installable `extension.json` packages.
- **Embedded OpenCode Agent Harness (`agent/`):** Pure-`up` agent runtime with 5 profiles (`build`, `plan`, `explore`, `debug`, `review`), permission guardrails, doom-loop detection, and SHA-256 workspace snapshots & rollback.

## Benchmarks

> [!NOTE]
> **Empirical validation posture:** UpStudio focuses specifically on native `up` workspaces rather than bundling general-purpose multi-language plugin ecosystems like VS Code or IntelliJ IDEA. Reference numbers for mainstream IDEs reflect typical published desktop footprints; report reproducible measurement findings via [issues](https://github.com/KennethanCeyer/upstudio/issues).

![UpStudio vs Modern Desktop IDEs](./docs/assets/bench_ide_dark.svg#gh-dark-mode-only)
![UpStudio vs Modern Desktop IDEs](./docs/assets/bench_ide_light.svg#gh-light-mode-only)

<details>
<summary>Full IDE comparison table</summary>

| IDE | Runtime | Install Size | Cold Start | LSP Roundtrip | Idle / Working RSS |
| --- | --- | ---: | ---: | ---: | ---: |
| **UpStudio (`v0.2.0`)** | **up LLVM -O2/-O3 + Cocoa/GTK3** | **0.65–2.1 MB** | **8.2 ms** | **8.5 ms** | **~18–42 MB** |
| Zed | Rust + GPUI | ~96 MB | ~190 ms | ~32 ms | 185+ MB |
| VS Code | Electron + Node.js | ~380 MB | ~1,150 ms | ~95 ms | 520+ MB |
| JetBrains Fleet | JVM + Skiko | ~740 MB | ~1,800 ms | ~120 ms | 890+ MB |
| IntelliJ IDEA | JVM + Kotlin | ~1,240 MB | ~3,400 ms | ~160 ms | 1,450+ MB |

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [Architecture & Performance](./docs/ARCHITECTURE.md) | 5-layer native architecture (`core`, `toolchain`, `extensions`, `agent`, `ide`), memory model, and design tokens |
| [Debugging & Profiling](./docs/DEBUGGING_PROFILING.md) | `udb` breakpoints, scope-memory telemetry, `up profile` distributions, and `up trace` call-tree flamegraphs |
| [OpenCode Agent Harness](./docs/AGENT_HARNESS.md) | Agent profiles (`build`/`plan`/`explore`/`debug`/`review`), permission policies, snapshots, and doom-loop guards |
| [Modules & Extensions](./docs/MODULES_EXTENSIONS.md) | Zero-copy `ModuleBus`, all 6 built-in modules, and `extension.json` hook/capability authoring |
| [Viewers & Syntax](./docs/VIEWERS_SYNTAX.md) | 21-language zero-copy highlighter, binary Image header parser, JSONPath inspector, and RFC 4180 CSV grid |
| [Keyboard Shortcuts](./docs/SHORTCUTS.md) | macOS and Linux/Windows keybindings for navigation, debugging, profiling, splits, and agent focus |

<details>
<summary>Build from source &amp; automated verification</summary>

```bash
./scripts/test_all.sh                   # runs check, lint, >=95% coverage tests, -O3 build, E2E smoke & website verify
make badges                             # re-run all gates and refresh verified badge SVGs
./scripts/package_macos_and_capture.sh v0.2.0
```

</details>

## License

Apache-2.0. See [LICENSE](./LICENSE).
