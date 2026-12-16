# Native macOS Verification Runbook

Because the sandbox runs Linux `x86_64`, final native AppKit desktop execution and visual inspection on Apple Silicon macOS must be verified on a real macOS host (or macOS GitHub Actions runner).

## Prerequisites on macOS

1. `up` >= 0.2.0 (`up version`)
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
