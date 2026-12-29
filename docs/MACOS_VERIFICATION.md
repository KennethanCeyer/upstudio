# Native macOS Verification Runbook

Run this checklist on an Apple Silicon (`arm64`) or Intel (`x86_64`) macOS host to verify native AppKit desktop execution, CLI subcommands, and coverage gates.

## Prerequisites on macOS

1. Standalone `up` v0.5.14 (`up version`, pinned via `[toolchain] up = "0.5.14"` in `upkg.toml`)
2. `git`, `node` >= 20, `uptrans` (for website build)
3. Sibling clone of `upkit` (`../upkit`)

## Verification Checklist (0 Warnings, 0 Errors)

```bash
git clone https://github.com/KennethanCeyer/upkit.git
git clone https://github.com/KennethanCeyer/upstudio.git
cd upstudio

# 1. Static checks & 95%+ native coverage gate
up lint src/ tests/ agent/src/ agent/tests/
up test --coverage --min-coverage 95 tests/ agent/tests/

# 2. Optimized native macOS arm64 binary build
./scripts/build_single.sh dist/upstudio -O3

# 3. CLI, LSP, Debugger, Profiler & Module verification
./dist/upstudio --no-gui
./dist/upstudio --check-design
./dist/upstudio --lsp src/main.up
./dist/upstudio --debug src/main.up main
./dist/upstudio --profile src/main.up
./dist/upstudio --modules

# 4. Launch real macOS AppKit desktop window and interact (tabs, theme toggle, build, debug)
./dist/upstudio .

# 5. Live Gemini API agent harness check
export GEMINI_API_KEY="your-key"
./dist/upstudio --agent "Inspect src/ide/theme.up and summarize tokens" plan
```
