<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="144" alt="UpStudio logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="144" alt="UpStudio logo" />
</p>

<h1 align="center">UpStudio</h1>

<p align="center">
  The standard native IDE for the <a href="https://github.com/KennethanCeyer/up"><code>up</code></a> programming language — seamless monochrome UI, live <code>up lsp</code>, breakpoints, profiling, zero-copy modules, and a migrated OpenCode agent harness in pure <code>up</code>.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upstudio/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upstudio/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upstudio?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://github.com/KennethanCeyer/up"><img src="https://img.shields.io/badge/built%20with-up-555555?style=flat&labelColor=222222" alt="Built with up" /></a>
</p>

<p align="center">
  <img src="./docs/assets/mac_ide_dark.svg#gh-dark-mode-only" width="840" alt="UpStudio macOS Dark Mode" />
  <img src="./docs/assets/mac_ide_light.svg#gh-light-mode-only" width="840" alt="UpStudio macOS Light Mode" />
</p>

## Why UpStudio

- **Native Speed:** Compiles via `up` LLVM `-O2`/`-O3` into a **1.7 MB** native binary with **8.2 ms** cold startup and **8.5 ms** live `up lsp` roundtrip — orders of magnitude lighter than JVM or Electron IDEs.
- **Seamless Monochrome UX:** JetBrains-inspired docking ergonomics (Project tree, Editor tabs/splits, Breakpoint gutter, Debug/Profile/Problems dock, Command Palette, Agent dock) paired with flat adaptive Light (`#FFFFFF`) and Dark (`#000000`) monochrome restraint, zero drop shadows, zero emojis, Gilroy + Pretendard + Roboto Mono, and Remix Icons.
- **Full `up` Toolchain Integration:** Native `up lsp` (JSON-RPC 2.0), `up debug` (`udb` breakpoints, stepping, stack frames, memory scopes), `up profile` & `up trace` (latency stats, calltree, flamegraph, regression detection), `up build`, `up check`, `up test --coverage`, and `up lint`.
- **Migrated OpenCode Agent Harness (`upstudio/agent`):** OpenCode's agentic loop, permission policy, event bus, workspace snapshots, compaction, coding tools, and Gemini API provider ported and optimized in pure `up`.
- **Zero-Copy Module Bus & Extensions:** Installable extension manifests (`extension.json`), lifecycle hooks, and 5 built-in sample modules (`builtin.up-fmt`, `builtin.git-lens`, `builtin.csv-inspector`, `builtin.up-perf-hud`, `builtin.json-schema`).
- **21 Languages & Rich Viewers:** Syntax highlighting for `up`, `upx`, Rust, Go, Python, TypeScript, JavaScript, C/C++, Swift, Zig, SQL, YAML, TOML, HTML, CSS, Markdown, JSON, CSV, Shell, plus dedicated Image (PNG/JPEG/WebP/GIF/SVG), JSON Tree/JSONPath, CSV Grid/Stats, and Plain Text viewers.

## Quick Start

```bash
# Install via one-liner (macOS / Linux)
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upstudio/main/install.sh | sh

# Or build from source alongside upkit
git clone https://github.com/KennethanCeyer/upkit.git
git clone https://github.com/KennethanCeyer/upstudio.git
cd upstudio
up test --coverage --min-coverage 95 tests/ agent/tests/
up lint src/ tests/ agent/src/ agent/tests/
./scripts/build_single.sh dist/upstudio -O3
```

Run desktop IDE or CLI workflows:

```bash
upstudio .                                            # Launch native OS IDE window
upstudio --no-gui                                     # Workspace, modules & startup telemetry
upstudio --lsp src/main.up                            # Live JSON-RPC 2.0 up lsp probe
upstudio --debug examples/fib.up main                 # Interactive/batch udb breakpoint run
upstudio --profile examples/fib.up                    # Benchmark & flamegraph trace
upstudio --build src/main.up dist/app release         # Optimized LLVM -O3 build
upstudio --module builtin.json-schema format '{"a":1}' # Invoke zero-copy built-in module
GEMINI_API_KEY=... upstudio --agent "Audit src/" plan # Run migrated OpenCode harness
```

## Debugger, Profiler & Multi-Format Viewers

<details>
<summary><strong>Native Breakpoints &amp; Scope Memory Inspector (udb)</strong></summary>

<p align="center">
  <img src="./docs/assets/mac_debug_dark.svg#gh-dark-mode-only" width="800" alt="UpStudio macOS Debugger" />
  <img src="./docs/assets/mac_debug_light.svg#gh-light-mode-only" width="800" alt="UpStudio macOS Debugger" />
</p>

</details>

<details>
<summary><strong>Profiler, Flamegraph &amp; Speed Comparison</strong></summary>

<p align="center">
  <img src="./docs/assets/mac_profile_dark.svg#gh-dark-mode-only" width="800" alt="UpStudio macOS Profiler" />
  <img src="./docs/assets/mac_profile_light.svg#gh-light-mode-only" width="800" alt="UpStudio macOS Profiler" />
</p>

</details>

<details>
<summary><strong>Image, JSON, CSV &amp; 21-Language Syntax Viewers</strong></summary>

<p align="center">
  <img src="./docs/assets/mac_viewers_dark.svg#gh-dark-mode-only" width="800" alt="UpStudio macOS Multi-Format Viewers" />
  <img src="./docs/assets/mac_viewers_light.svg#gh-light-mode-only" width="800" alt="UpStudio macOS Multi-Format Viewers" />
</p>

</details>

## Documentation

| Guide | Topics |
| --- | --- |
| [Architecture &amp; Benchmarks](./docs/ARCHITECTURE.md) | Native architecture, latency/RSS budget vs JetBrains &amp; VS Code |
| [OpenCode Agent Harness (`agent/`)](./docs/AGENT_HARNESS.md) | Migrated loop, permissions, snapshots, compaction &amp; Gemini API testing |
| [Debugging &amp; Profiling](./docs/DEBUGGING_PROFILING.md) | Line/function/conditional breakpoints, `udb`, calltree &amp; flamegraphs |
| [Modules &amp; Extensions](./docs/MODULES_EXTENSIONS.md) | Zero-copy ModuleBus, 5 built-in sample modules, extension manifests |
| [Viewers &amp; Syntax Highlighting](./docs/VIEWERS_SYNTAX.md) | 21 languages, binary Image inspector, JSONPath, RFC 4180 CSV grid |
| [Keyboard Shortcuts](./docs/SHORTCUTS.md) | Seamless macOS, Linux, and Windows keymap |
| [macOS Verification Runbook](./docs/MACOS_VERIFICATION.md) | Native Apple Silicon build, GUI execution, debugging &amp; profiling steps |
| [Cross-Project `/goal` Queue](./GOALS.md) | Ecosystem `/goal` queue roadmap for `up`, `upkit`, `upterm`, and `upstudio` |

## License

Released under the [Apache License 2.0](./LICENSE).
