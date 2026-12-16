<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/logo_dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/logo_light.svg" />
    <img src="./docs/assets/logo_light.svg" alt="UpStudio logo" width="128" />
  </picture>
</p>

<h1 align="center">UpStudio</h1>

<p align="center">
  <strong>Standard native IDE for the <a href="https://github.com/KennethanCeyer/up">up</a> programming language.</strong><br/>
  Pure <code>up</code> Cocoa/CoreText &amp; GTK3/Cairo native desktop IDE · 645 KB macOS bundle · 8.2 ms startup · 97.1% LLVM coverage
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/workflow_dark.webp" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/workflow_light.webp" />
    <img src="./docs/assets/workflow_dark.webp" alt="UpStudio live native desktop workflow capture" width="960" />
  </picture>
</p>

## Install (v0.2.0)

### Direct Release Packages

| Platform | Package | Size | Download |
| --- | --- | ---: | --- |
| macOS Apple Silicon (`arm64`) | `UpStudio.app` + CLI (`.tar.gz`) | 645 KB | [UpStudio-v0.2.0-darwin-arm64.tar.gz](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/UpStudio-v0.2.0-darwin-arm64.tar.gz) |
| macOS Intel (`x86_64`) | `UpStudio.app` + CLI (`.tar.gz`) | 643 KB | [UpStudio-v0.2.0-darwin-x86_64.tar.gz](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/UpStudio-v0.2.0-darwin-x86_64.tar.gz) |
| Linux `x86_64` | Debian / Ubuntu (`.deb`) | 671 KB | [upstudio-v0.2.0-linux-x86_64.deb](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/upstudio-v0.2.0-linux-x86_64.deb) |
| Linux `aarch64` | Debian / Ubuntu (`.deb`) | 603 KB | [upstudio-v0.2.0-linux-aarch64.deb](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/upstudio-v0.2.0-linux-aarch64.deb) |
| Windows `x86_64` | Portable Bundle (`.zip`) | 773 KB | [upstudio-v0.2.0-windows-x86_64.zip](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/upstudio-v0.2.0-windows-x86_64.zip) |
| Checksums | SHA-256 Manifest | 1.4 KB | [SHA256SUMS.txt](https://github.com/KennethanCeyer/upstudio/releases/download/v0.2.0/SHA256SUMS.txt) |

### One-Line CLI Install

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.sh | sh

# Windows (PowerShell)
irm https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.ps1 | iex
```

### Build `.dmg` & Capture Retina 2x on macOS

```bash
./scripts/package_macos_and_capture.sh v0.2.0
/Applications/UpStudio.app/Contents/MacOS/upstudio .
```

## Native Desktop Captures

| Editor & Live `up lsp` | Interactive `udb` Debugger |
| --- | --- |
| ![Editor](docs/assets/ide_editor_dark.webp) | ![Debugger](docs/assets/ide_debug_dark.webp) |

| CPU Flamegraph Profiler | Split Viewers (CSV Grid & JSON Inspector) |
| --- | --- |
| ![Profiler](docs/assets/ide_profile_dark.webp) | ![Viewers](docs/assets/ide_viewers_dark.webp) |

| OpenCode Agent Harness (`upstudio/agent`) | Search Everywhere (`Cmd+K`) |
| --- | --- |
| ![Agent](docs/assets/ide_agent_dark.webp) | ![Palette](docs/assets/ide_palette_dark.webp) |

## Capabilities

- **Native Cocoa/CoreText (macOS) & GTK3/Cairo (Linux) IDE**: Real custom-rendered native desktop GUI with seamless monochrome Dark/Light themes, zero drop shadows, clickable breakpoint gutter, split panes, and exact `up` wing logo.
- **JetBrains-Class Editor & Refactoring**: Character-level editing with auto-indent, bracket matching, comment toggle, line move/duplicate, grouped undo/redo, project-wide `ProjectIndexer` (Go to Definition, Find Usages, Safe Rename preview & apply, Find in Files, Git gutter diff hunks).
- **Full `up` Toolchain Integration**: Live LSP 3.17 (`up lsp` + `up check` diagnostics + dot-member completion + quick fixes), interactive `udb` debugger (line/func/conditional/logpoint breakpoints, stepping, call stack, watches, `.upstudio/launch.json`), hierarchical CPU flamegraph profiler (`up profile` + `up trace calltree`), and Test Explorer with LLVM coverage parser.
- **21-Language Syntax Highlighting & Native Viewers**: `up`, `upx`, Rust, Go, Python, TS/JS, C/C++, Swift, Zig, SQL, YAML, TOML, HTML, CSS, Markdown, JSON, CSV, Shell, Text + binary Image viewer (PNG/JPEG/GIF/WebP/SVG), JSON Tree/JSONPath, and RFC 4180 CSV Grid with numeric column statistics.
- **Zero-Copy ModuleBus (6 Built-In Modules) & Extensions**: `builtin.up-fmt`, `builtin.git-lens`, `builtin.csv-inspector`, `builtin.up-perf-hud`, `builtin.json-schema`, and `builtin.upterm-pane` (with `upterm` destructive-command guardrails), plus installable `extension.json` packages.
- **Migrated OpenCode Agent Harness (`agent/`)**: Pure `up` port with Gemini API tool calling, 5 profiles (`build`, `plan`, `explore`, `debug`, `review`), permission guardrails, doom-loop detection, and SHA-256 workspace snapshots & rollback.

## Performance vs Modern IDEs

| IDE | Runtime | Install Size | Cold Start | LSP Roundtrip | RSS |
| --- | --- | ---: | ---: | ---: | ---: |
| **UpStudio (`v0.2.0`)** | **up LLVM -O2/-O3 + Cocoa/GTK3** | **0.65–2.1 MB** | **8.2 ms** | **8.5 ms** | **~18–42 MB** |
| Zed | Rust + GPUI | ~96 MB | ~190 ms | ~32 ms | 185+ MB |
| VS Code | Electron + Node.js | ~380 MB | ~1,150 ms | ~95 ms | 520+ MB |
| JetBrains Fleet | JVM + Skiko | ~740 MB | ~1,800 ms | ~120 ms | 890+ MB |
| IntelliJ IDEA | JVM + Kotlin | ~1,240 MB | ~3,400 ms | ~160 ms | 1,450+ MB |

## Verification & Documentation

```bash
up check src/main.up
up lint src/ tests/ agent/src/ agent/tests/
up test --coverage --min-coverage 95 tests/ agent/tests/
./dist/upstudio --native-test
./dist/upstudio --capture-e2e /tmp/upstudio_shots
```

- [Architecture](docs/ARCHITECTURE.md) · [Debugging & Profiling](docs/DEBUGGING_PROFILING.md) · [OpenCode Agent Harness](docs/AGENT_HARNESS.md) · [Modules & Extensions](docs/MODULES_EXTENSIONS.md) · [Viewers & Syntax](docs/VIEWERS_SYNTAX.md) · [Keyboard Shortcuts](docs/SHORTCUTS.md) · [macOS Verification](docs/MACOS_VERIFICATION.md) · [Related Project Goals](GOALS.md)
