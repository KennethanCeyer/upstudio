# Modules and Extensions Guide

UpStudio ships with 6 built-in tools that run in-process for fast response times, and supports installable third-party extension packages. Most users only need the built-in tools; the extension manifest section below is for developers writing custom extensions.

## Using the 6 Built-In Tools

| Tool ID | Category | Commands | What it does |
| --- | --- | --- | --- |
| `builtin.up-fmt` | Formatter | `format` | Cleans up indentation, trailing whitespace, and blank lines in `.up` files |
| `builtin.git-lens` | VCS | `branch`, `status`, `diff` | Shows the current Git branch, working-tree status, and inline editor diff markers |
| `builtin.csv-inspector` | Viewer | `summary`, `filter` | Infers column types, calculates min/max/average for numeric columns, and filters CSV rows |
| `builtin.up-perf-hud` | Telemetry | `snapshot` | Reports active tool counts, call counts, frame timing, and memory usage |
| `builtin.json-schema` | Viewer | `format`, `query` | Validates JSON syntax, formats with 2 space indentation, and runs JSONPath queries |
| `builtin.upterm-pane` | Terminal | `exec`, `guard` | Runs commands in an embedded terminal pane with checks blocking destructive shell commands |

You can also invoke any built-in tool from the command palette or CLI:

```bash
upstudio --modules
upstudio --module builtin.json-schema format '{"ide":"upstudio"}'
upstudio --module builtin.csv-inspector summary $'lang,ms\nup,2.3\nrust,2.5'
```

## Writing a Custom Extension (`extension.json`)

To build a custom extension, create a folder with an `extension.json` manifest that declares which lifecycle events it listens to (`onOpen`, `onSave`, `onCommand`, `onBuild`, `onDiagnostic`) and the exact permissions it needs:

```json
{
  "id": "upstudio.up-fmt",
  "name": "Up Formatter",
  "version": "0.2.0",
  "entry": "main.up",
  "hooks": ["onSave", "onCommand"],
  "capabilities": ["editor.read", "editor.write"]
}
```

### Extension Entrypoint (`main.up`)

```up
# License Header Guard — UpStudio Extension SDK example
const SPDX = "# SPDX-License-Identifier: Apache-2.0"

func onSave(payload: str) -> str {
    if payload.startsWith(SPDX) {
        return "ok:spdx-present"
    }
    return "warn:missing-spdx-header"
}

func onCommand(arg: str) -> str {
    if arg == "insert-spdx" {
        return SPDX
    }
    return "ok:" + arg
}

func main() {
    print(onSave(SPDX + "\nfunc main() {}"))
    print(onSave("func main() {}"))
    print(onCommand("insert-spdx"))
}
```
