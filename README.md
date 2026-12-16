<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="144" alt="UpStudio logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="144" alt="UpStudio logo" />
</p>

<h1 align="center">UpStudio</h1>

<p align="center">
  The native desktop IDE for <a href="https://uplang.dev">up</a> — fast startup, live <code>up lsp</code>, visual debugging and profiling, multi-format viewers, and a built-in AI coding agent.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upstudio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upstudio/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upstudio?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://upstudio.uplang.dev"><img src="https://img.shields.io/badge/docs-upstudio.uplang.dev-555555?style=flat&labelColor=222222" alt="Docs" /></a>
</p>

<p align="center">
  <img src="./docs/assets/mac_ide_dark.svg#gh-dark-mode-only" width="820" alt="UpStudio macOS Dark Mode" />
  <img src="./docs/assets/mac_ide_light.svg#gh-light-mode-only" width="820" alt="UpStudio macOS Light Mode" />
</p>

## Install

Requires the [`up`](https://uplang.dev/install) toolchain on `PATH`.

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.sh | sh
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.ps1 | iex
```

<details>
<summary>Build manually from source</summary>

```bash
git clone https://github.com/KennethanCeyer/upkit.git
git clone https://github.com/KennethanCeyer/upstudio.git
cd upstudio
./scripts/build_single.sh dist/upstudio -O3
```

</details>

## Quick Start

Open a project in the native IDE window, or invoke debugging, profiling, LSP, and agent workflows directly from the CLI:

```bash
upstudio .                                            # launch native IDE window
upstudio --lsp src/main.up                            # live up lsp diagnostics
upstudio --debug examples/fib.up main                 # udb breakpoint session
upstudio --profile examples/fib.up                    # benchmark and flamegraph
upstudio --build src/main.up dist/app release         # optimized LLVM -O3 build
GEMINI_API_KEY=... upstudio --agent "Audit src/" plan # run built-in coding agent
```

## Features

- **Native performance:** Compiles to a 1.7 MB native binary with ~8 ms cold startup and no JVM or Electron overhead.
- **Integrated `up` toolchain:** Live `up lsp`, breakpoint debugging (`udb`) with scope memory inspection, `up profile`/`up trace` flamegraphs, `up build`, `up test`, and `up lint`.
- **Built-in AI coding agent:** Integrated agent dock with permission controls, workspace snapshots, and context compaction.
- **21-language editor & rich viewers:** Syntax highlighting across 21 languages plus built-in Image, JSON Tree/JSONPath, CSV Grid, and extension modules.

<details>
<summary>Debugger, profiler, and viewer previews</summary>

<p align="center">
  <img src="./docs/assets/mac_debug_dark.svg#gh-dark-mode-only" width="780" alt="UpStudio Debugger" />
  <img src="./docs/assets/mac_debug_light.svg#gh-light-mode-only" width="780" alt="UpStudio Debugger" />
</p>

<p align="center">
  <img src="./docs/assets/mac_profile_dark.svg#gh-dark-mode-only" width="780" alt="UpStudio Profiler" />
  <img src="./docs/assets/mac_profile_light.svg#gh-light-mode-only" width="780" alt="UpStudio Profiler" />
</p>

<p align="center">
  <img src="./docs/assets/mac_viewers_dark.svg#gh-dark-mode-only" width="780" alt="UpStudio Multi-Format Viewers" />
  <img src="./docs/assets/mac_viewers_light.svg#gh-light-mode-only" width="780" alt="UpStudio Multi-Format Viewers" />
</p>

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [Debugging &amp; Profiling](./docs/DEBUGGING_PROFILING.md) | Breakpoints, `udb` stepping, call trees, and flamegraphs |
| [Coding Agent](./docs/AGENT_HARNESS.md) | Agent loop, permissions, snapshots, and compaction |
| [Modules &amp; Extensions](./docs/MODULES_EXTENSIONS.md) | Built-in modules and `extension.json` authoring |
| [Viewers &amp; Syntax](./docs/VIEWERS_SYNTAX.md) | 21-language highlighting, Image inspector, JSONPath, and CSV grid |
| [Keyboard Shortcuts](./docs/SHORTCUTS.md) | macOS, Linux, and Windows keymaps |
| [Architecture &amp; Benchmarks](./docs/ARCHITECTURE.md) | Native architecture and startup/RSS comparisons |

## License

Released under the [Apache License 2.0](./LICENSE).
