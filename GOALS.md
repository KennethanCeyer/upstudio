# Cross-Project `/goal` Queue Roadmap for UpStudio

Building the full `up` standard IDE ecosystem spans multiple repositories. Queue the following `/goal` prompts in each related Milo project session so every dependency upgrades cleanly in lockstep with `upstudio`:

## 1. `repos/up` (Compiler, LSP, Debugger & Profiler)

```text
/goal For UpStudio IDE integration, add textDocument/documentSymbol, textDocument/formatting, textDocument/rename, semanticTokens/full, and workspace/symbol support to up lsp with consistent CRLF (\r\n\r\n) framing. Also add a DAP (Debug Adapter Protocol) JSON-RPC mode (--dap) to up debug (udb) for live breakpoint, stepping, watch, and local-variable streaming, then verify with up test --coverage >= 95%, 0 errors, and 0 warnings before committing and pushing.
```

## 2. `repos/upkit` (Native macOS AppKit / Linux GTK3 / Win32 IDE Canvas)

```text
/goal Extend upkit's macos_gui.up, linux_gui.up, and win32_gui.up with multi-dock panels (left project tree, central split code editor with breakpoint gutter and 21-language syntax highlighting, bottom debugger/profiler/terminal dock, right agent dock, command palette) and native image/JSON/CSV viewer render primitives so UpStudio runs as a seamless JetBrains-grade native IDE. Strictly follow design-style (flat monochrome #000000/#FFFFFF, 0 drop shadows, 0 emojis, Gilroy + Pretendard + Roboto Mono, Remix Icons) and verify >= 95% coverage plus macOS arm64 native capture tests.
```

## 3. `repos/upterm` (Embedded Terminal Module Integration)

```text
/goal Expose a module adapter API in upterm so its embedded PTY and VT100 terminal engine mounts directly as UpStudio's ModuleBus module (builtin.upterm-pane), enabling multi-shell tabs and inline media previews in the UpStudio bottom dock with zero overhead, accompanied by integration tests and documentation.
```

## 4. `repos/upx` (Logo Consistency & Sandboxed Extension VM)

```text
/goal Restore all upx brand logos (docs/assets, website, favicon) to match the canonical up emblem path in repos/up/docs/logo.svg 100%, and add a host bridge enabling UpStudio sandboxed extension hooks (onOpen/onSave/onCommand/onBuild) to execute inside the upx bytecode VM under memory and time limits, verified at >= 95% coverage.
```

## 5. `repos/upstudio` (Native macOS Execution, Live Gemini API & Retina Captures)

```text
/goal Perform a native -O3 build (0 warnings, 0 errors) and interactive AppKit desktop window verification of UpStudio on an actual macOS Apple Silicon host (opening files, editing code, breakpoint debugging, profiling, module invocation, and live Gemini API agent harness testing), capture real macOS Retina screenshots and animated WebP demos into docs/assets and website/public/assets, and deploy after verifying >= 95% coverage and website checks.
```
