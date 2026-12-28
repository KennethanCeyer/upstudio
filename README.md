<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="128" alt="UpStudio logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="128" alt="UpStudio logo" />
</p>

<h1 align="center">UpStudio</h1>

<p align="center">
  Desktop IDE for the <a href="https://uplang.dev">up</a> programming language with live code intelligence, an interactive debugger, CPU flamegraphs, and a built-in AI coding assistant.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upstudio/actions/workflows/ci.yml"><img src="./docs/assets/badge_tests.svg" alt="Tests" /></a>
  <a href="./scripts/test_all.sh"><img src="./docs/assets/badge_coverage.svg" alt="Coverage" /></a>
  <a href="https://github.com/KennethanCeyer/upstudio/releases/latest"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upstudio?style=flat&labelColor=222222&color=555555" alt="Latest Release" /></a>
  <a href="https://github.com/KennethanCeyer/up/releases/tag/v0.5.11"><img src="https://img.shields.io/badge/toolchain-up%200.5.11-555555?style=flat&labelColor=222222" alt="up 0.5.11 Toolchain" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-555555?style=flat&labelColor=222222" alt="License" /></a>
  <a href="https://upstudio.uplang.dev"><img src="https://img.shields.io/badge/docs-upstudio.uplang.dev-555555?style=flat&labelColor=222222" alt="Docs" /></a>
</p>

<p align="center">
  <img src="./docs/assets/workflow_dark.webp#gh-dark-mode-only" width="900" alt="UpStudio desktop IDE preview" />
  <img src="./docs/assets/workflow_light.webp#gh-light-mode-only" width="900" alt="UpStudio desktop IDE preview" />
</p>

UpStudio builds directly with `up` and LLVM 18 using Cocoa on macOS, Win32 on Windows, and GTK3 on Linux, without bundling Electron, Chromium, or a JVM. The macOS Apple Silicon `.dmg` is 3.0 MB (Linux `.deb`: 1.2 MB), and it integrates directly with `up lsp` (semantic tokens, inlay hints, rename, formatting, workspace symbols, and diagnostics), `up debug --dap` / `udb`, `up lint`, `up profile`, `up trace`, and `up test`.

## Install

### Quick Install

macOS and Linux (downloads the SHA-256 verified release binary for your platform):

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.sh | sh
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.ps1 | iex
```

### Direct Release Downloads (Latest Release)

| Platform | Package | Size | Download |
| --- | --- | ---: | --- |
| macOS Apple Silicon (`arm64`) | Disk Image (`.dmg`, `UpStudio.app`) | 3.0 MB | [UpStudio-darwin-arm64.dmg](https://github.com/KennethanCeyer/upstudio/releases/latest/download/UpStudio-darwin-arm64.dmg) |
| macOS Apple Silicon (`arm64`) | Portable Bundle (`.tar.gz`) | 2.5 MB | [upstudio-darwin-arm64.tar.gz](https://github.com/KennethanCeyer/upstudio/releases/latest/download/upstudio-darwin-arm64.tar.gz) |
| macOS Intel (`x86_64`) | Disk Image (`.dmg`, `UpStudio.app`) | 2.9 MB | [UpStudio-darwin-x86_64.dmg](https://github.com/KennethanCeyer/upstudio/releases/latest/download/UpStudio-darwin-x86_64.dmg) |
| macOS Intel (`x86_64`) | Portable Bundle (`.tar.gz`) | 1.1 MB | [upstudio-darwin-x86_64.tar.gz](https://github.com/KennethanCeyer/upstudio/releases/latest/download/upstudio-darwin-x86_64.tar.gz) |
| Linux `x86_64` | Debian / Ubuntu (`.deb`) | 1.2 MB | [upstudio-linux-x86_64.deb](https://github.com/KennethanCeyer/upstudio/releases/latest/download/upstudio-linux-x86_64.deb) |
| Linux `x86_64` | Portable Archive (`.tar.gz`) | 1.6 MB | [upstudio-linux-x86_64.tar.gz](https://github.com/KennethanCeyer/upstudio/releases/latest/download/upstudio-linux-x86_64.tar.gz) |
| Linux `aarch64` | Debian / Ubuntu (`.deb`) | 1.3 MB | [upstudio-linux-aarch64.deb](https://github.com/KennethanCeyer/upstudio/releases/latest/download/upstudio-linux-aarch64.deb) |
| Windows `x86_64` | Setup Installer (`.msi`) | 2.1 MB | [UpStudio-windows-x86_64.msi](https://github.com/KennethanCeyer/upstudio/releases/latest/download/UpStudio-windows-x86_64.msi) |
| Windows `x86_64` | Portable Bundle (`.zip`) | 1.8 MB | [upstudio-windows-x86_64.zip](https://github.com/KennethanCeyer/upstudio/releases/latest/download/upstudio-windows-x86_64.zip) |
| Checksums | SHA-256 Manifest | 2.1 KB | [SHA256SUMS.txt](https://github.com/KennethanCeyer/upstudio/releases/latest/download/SHA256SUMS.txt) |

### Step-by-Step Platform Setup

- **macOS (`.dmg`):** Download `UpStudio-darwin-arm64.dmg` → mount in Finder → drag `UpStudio.app` into `/Applications` → run `Install UpStudio CLI.command` inside the DMG (or clear quarantine with `/usr/bin/xattr -dr com.apple.quarantine ~/Downloads/UpStudio-darwin-arm64.dmg`).
- **Linux (`.deb` / `.tar.gz`):** Download `upstudio-linux-x86_64.deb` → verify `sha256sum` → install with `sudo apt install ./upstudio-linux-x86_64.deb` → launch `upstudio .`.
- **Windows (`.msi` / `.zip` / PowerShell):** Download `UpStudio-windows-x86_64.msi` and run the Setup Wizard (registers `upstudio` on `PATH` and adds a Start Menu shortcut), run `irm https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.ps1 | iex`, or extract the portable `.zip`.
- **Remote SSH:** Run `upstudio ssh dev@your-server:/srv/project` or open the **Remote SSH** panel (`ri-server-line`) to auto-discover `~/.ssh/config`, probe remote `up` toolchains, and forward ports.

## Quick Start

Open any `up` project in the desktop IDE, connect over SSH, or run diagnostics, debugging, and profiling from the terminal:

```bash
upstudio .                                    # open the current project in UpStudio
upstudio ssh dev@prod-up.internal:/srv/app    # connect & save a Remote SSH workspace
upstudio --ssh-list                           # list ~/.ssh/config and saved SSH targets
upstudio --lsp src/main.up                    # check live diagnostics and completion
upstudio --debug src/main.up main             # start an interactive udb debugging session
upstudio --profile examples/fib.up            # measure runtime latency and generate a flamegraph
```

Write extensions and workspace automation directly in `up` (`extensions/<id>/main.up`):

```up
# UpStudio Extension SDK — lifecycle hook compiled natively in up
const SPDX = "# SPDX-License-Identifier: Apache-2.0"

func onSave(source: str) -> str {
    if source.startsWith(SPDX) {
        return "ok:spdx-present"
    }
    return "warn:missing-spdx-header"
}

func main() {
    print(onSave(SPDX + "\nfunc main() {}"))
    print(onSave("func main() {}"))
}
```

## Screenshots

| Editor and Live `up lsp` | Interactive `udb` Debugger |
| :---: | :---: |
| ![Editor](docs/assets/ide_editor_dark.webp) | ![Debugger](docs/assets/ide_debug_dark.webp) |

| CPU Flamegraph Profiler | Split Viewers (CSV Grid and JSON Inspector) |
| :---: | :---: |
| ![Profiler](docs/assets/ide_profile_dark.webp) | ![Viewers](docs/assets/ide_viewers_dark.webp) |

| Built-In AI Coding Assistant | Search Everywhere (`Cmd+K`) |
| :---: | :---: |
| ![Agent](docs/assets/ide_agent_dark.webp) | ![Palette](docs/assets/ide_palette_dark.webp) |

## What Is Included

- **Desktop Interface and Persistent Settings:** Built with Cocoa/CoreText on macOS, Win32/DWM/GDI+ on Windows, and GTK3/Cairo on Linux with a top application menu bar (`File`..`Help`), Remix Icons, 4 UpLight themes, 7 settings categories (`.upstudio/settings.json`), resizable dock splitters, and layout persistence (`.upstudio/session.json`).
- **Editing, Navigation, and Refactoring:** Multi-cursor editing (`Cmd+D`, `Alt+Click`), code folding, workspace regex Find and Replace, quick navigation (`Cmd+G`, `Cmd+Shift+O`, `Cmd+T`, `Cmd+E`), automated refactorings (`Extract Variable/Constant/Function/Method`, `Inline`, `Safe Rename`, `Change Signature`, `Move File/Symbol`, `Optimize Imports`), and declarative migration refactors with SHA-256 rollback.
- **Live `up lint`, Diagnostics, and Quick Fix (`Alt+Enter` / `Cmd+.`):** Combines `up lsp`, `up check`, and `up lint` into inline squiggles, gutter severity markers, a filterable Problems dock, and single-undo Quick Fixes.
- **Debugger and Profiler:** Conditional, hit-count, logpoint, function, and exception breakpoints with expandable `VariableNode` trees, call-stack frame switching, Debug Console REPL, and DataTips, paired with a CPU flamegraph, Top-Down/Bottom-Up call tree, hotspots with baseline regression delta, heap snapshot diff, and live CPU/RSS metrics.
- **Integrated Terminal, Git Source Control, and Test Explorer:** Multi-tab and split terminals, tab context menus (`Close Others/Right/Left/Unmodified/All`, `Pin/Unpin`, `Split Right`), interactive Git hunk staging, commits, branches, stashes, inline blame, side-by-side diffs, and a Test Explorer with line-coverage gutter bars.
- **Syntax Highlighting, Viewers, Extensions, and AI Coding Assistant:** Highlighting for 21 languages, built-in Image/JSONPath/CSV viewers, 6 built-in tools plus `extension.json` packages, Remote SSH (`~/.ssh/config`), and an interactive AI coding assistant with 5 modes (`build`, `plan`, `explore`, `debug`, `review`) and SHA-256 file rollback.

## Benchmarks

Measured head-to-head by [benchmarks/run_benchmarks.up](./benchmarks/run_benchmarks.up) on an isolated ephemeral GCP `n2-standard-8` (`Intel Ice Lake`, 8 vCPU, Ubuntu 24.04.5 LTS, `gui-xvfb` display mode, OS page caches dropped, 1 warmup + median of 5 runs; [`up 0.4.1`, run `#50236061767`](https://github.com/KennethanCeyer/up/actions/runs/50236061767), [benchmarks/results.json](./benchmarks/results.json), [methodology](./benchmarks/README.md)) against real installed upstream releases of Neovim, Helix, and VS Code on the same `.up` workspace and `up lsp` server.

![UpStudio vs Installed IDE Peers](./docs/assets/bench_ide_dark.svg#gh-dark-mode-only)
![UpStudio vs Installed IDE Peers](./docs/assets/bench_ide_light.svg#gh-light-mode-only)

<details>
<summary>Full measured IDE comparison table (lower is better)</summary>

| IDE | Version & Runtime | Installed Footprint | Cold Start | Live `up lsp` Hover | Peak Process-Tree RSS |
| --- | --- | ---: | ---: | ---: | ---: |
| **UpStudio (`-O3`)** | **`upstudio 0.2.0` (`up` LLVM `-O3` + GTK3/Cairo)** | **4.16 MB** | **82.6 ms** | **5.3 ms** | **86.4 MB** |
| Neovim | `NVIM v0.13.0` (C + LuaJIT, headless) | 35.8 MB | 15.8 ms | 33.3 ms | 19.0 MB |
| Helix | `helix 25.07.1` (Rust TUI, PTY) | 202.3 MB | 22.0 ms | 64.9 ms | 24.1 MB |
| VS Code | `VS Code 1.151.0` (Electron GUI, Xvfb) | 953.4 MB | 160.9 ms | 53.1 ms | 630.5 MB |

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [Remote SSH Workspaces](./docs/SSH_REMOTE.md) | Auto-discovering `~/.ssh/config`, `upstudio ssh user@host:/path`, remote toolchain probes, and port forwarding |
| [Debugging and Profiling](./docs/DEBUGGING_PROFILING.md) | `udb` breakpoints, inline variable hints, live execution trace, `up profile` telemetry charts, and call-tree flamegraphs |
| [Viewers and Syntax](./docs/VIEWERS_SYNTAX.md) | Syntax highlighting across 21 languages, image header viewer, JSONPath inspector, and CSV grid |
| [AI Coding Assistant](./docs/AGENT_HARNESS.md) | Assistant modes (`build`, `plan`, `explore`, `debug`, `review`), permissions, snapshots, and safety checks |
| [Keyboard Shortcuts](./docs/SHORTCUTS.md) | macOS, Linux, and Windows keybindings for navigation, debugging, profiling, splits, and assistant focus |
| [Modules and Extensions](./docs/MODULES_EXTENSIONS.md) | Built-in tools, extension manifests (`extension.json`), and how to author custom extensions |
| [Architecture and Performance](./docs/ARCHITECTURE.md) | Internal 5 layer architecture (`core`, `toolchain`, `extensions`, `agent`, `ide`), memory model, and design tokens |

<details>
<summary>Build from source and contributor verification</summary>

```bash
./scripts/test_all.sh                   # runs check, lint, >=95% coverage tests, -O3 build, E2E smoke & website verify
make badges                             # re-run all gates and refresh verified badge SVGs
./scripts/package_macos_and_capture.sh v0.3.0
```

</details>

## License

Apache-2.0. See [LICENSE](./LICENSE).
