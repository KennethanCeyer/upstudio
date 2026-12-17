# Debugging &amp; Profiling Guide

<p align="center">
  <img src="./assets/mac_debug_dark.svg#gh-dark-mode-only" width="760" alt="UpStudio Debugger" />
  <img src="./assets/mac_debug_light.svg#gh-light-mode-only" width="760" alt="UpStudio Debugger" />
</p>

## Breakpoints &amp; `udb` / DAP Debugging

UpStudio connects directly to standalone `up v0.3.0`'s `up debug` (`udb`) in `--native` (LLVM `-g` instrumented), `--vm` (`upx` bytecode), and `--dap` (Debug Adapter Protocol JSON-RPC stdio) modes:

- **Line Breakpoints:** Click the editor gutter or press `Cmd+F8` (`src/main.up:42`).
- **Function Breakpoints:** Stop on entry to any `up` function (`main`, `probeLiveServer`).
- **Conditional Breakpoints:** Attach predicates (`n == 10`, `len(items) > 0`).
- **Live DAP Inspection (`up debug --dap`):** Negotiates adapter capabilities, verifies breakpoints, inspects call-stack frames, scopes (`Locals`, `Watches`, `Memory & Runtime`), evaluates live expressions, and reports scope memory telemetry (`liveObjects`, `liveStrings`, `scopeDepth`, `rssKiB`).
- **Scope Memory Telemetry:** Displays live object/string counts and deltas at every stop (`[mem: 0 obj (+0), 0 str (+0)]`).

```bash
upstudio --debug src/main.up main
```

## Profiling &amp; Flamegraphs

<p align="center">
  <img src="./assets/mac_profile_dark.svg#gh-dark-mode-only" width="760" alt="UpStudio Profiler" />
  <img src="./assets/mac_profile_light.svg#gh-light-mode-only" width="760" alt="UpStudio Profiler" />
</p>

UpStudio invokes `up profile run` and `up trace calltree` to measure min/mean/median/p95/p99 latency, Peak RSS, and zero-leak invariants, plus baseline regression checks:

```bash
upstudio --profile examples/fib.up
```
