# Debugging & Profiling Guide

UpStudio connects directly to standalone `up v0.5.10` debugging (`up debug` native/VM `udb` and `up debug --dap` JSON-RPC stdio) and profiling (`up profile run` + `up trace calltree`) with zero external plugins required.

## Breakpoints & `udb` / DAP Debugging

All breakpoints and watch expressions persist automatically in `.upstudio/breakpoints.json` and support five modes:

- **Line Breakpoints:** Click the editor gutter or press `Cmd+F8` (`Ctrl+F8` on Windows/Linux) (`src/main.up:42`).
- **Function Breakpoints:** Stop on entry to any `up` function (`main`, `probeLiveServer`).
- **Conditional Breakpoints:** Attach boolean predicates (`n == 10`, `startupUs > 8000`); malformed expressions surface immediately in the Debug Console.
- **Hit-Count Breakpoints:** Trigger only when hit counts satisfy `>= 5`, `== 3`, or `% 10` (invalid expressions such as `% 0` are rejected cleanly).
- **Logpoints:** Format interpolated log strings (`"req={id} len={n}"`) to the Debug Console without pausing execution.
- **Live DAP Inspection (`up debug --dap`):** Negotiates adapter capabilities, verifies breakpoints, switches Call Stack frames, updates expandable `VariableNode` Locals, Watches, and DataTips, evaluates REPL expressions, and reports scope memory telemetry (`liveObjects`, `liveStrings`, `scopeDepth`, `rssKiB`).

```bash
# Run a live DAP session, stop at line 19, and evaluate an expression
upstudio --dap examples/fib.up 19 "n + 1"

# Run a batch udb native debugger trace
upstudio --debug src/main.up main
```

### Example Debug Target (`examples/fib_debug.up`)

```up
# Iterative Fibonacci target for conditional breakpoints & Watch evaluation
func fib(n: int) -> int {
    a = 0
    b = 1
    for i in range(n) {
        nextVal = a + b
        a = b
        b = nextVal
    }
    return a
}

func main() {
    for n in [6, 8, 10] {
        print("fib(" + str(n) + ") = " + str(fib(n)))
    }
}
```

### `.upstudio/launch.json`

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Service (native udb)",
      "program": "src/main.up",
      "engine": "native",
      "args": ["--port", "8080"],
      "stopOnEntry": false,
      "env": { "UP_LOG_LEVEL": "debug" }
    }
  ]
}
```

## Performance Profiling, Flamegraphs & Heap Leak Diff

Press `Cmd+Shift+P` (`Ctrl+Shift+P`) or run `upstudio --profile` to launch UpStudio's Live Profiler:

- **CPU Flamegraph & Call Tree:** Zoom into inclusive/self-time hotspots and click any frame to jump directly to source.
- **Baseline Regression Alerts:** Save a performance baseline and highlight `+delta%` regressions automatically.
- **Live 2 Hz Telemetry Sparklines:** Real-time vector area charts for CPU %, RSS (MB), and LSP/frame latency (ms).
- **Heap Snapshot A-vs-B Diff:** Compare live allocations before and after a workload to verify `up`'s 0-byte memory leak invariant.

```bash
upstudio --profile src/main.up
upstudio --test tests/
```
