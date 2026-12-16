# Modules &amp; Extensions Guide

UpStudio separates high-frequency in-process capabilities (**ModuleBus**) from installable third-party packages (**ExtensionManager**).

## Zero-Copy ModuleBus &amp; 5 Built-In Sample Modules

| Module ID | Kind | Commands | Description |
| --- | --- | --- | --- |
| `builtin.up-fmt` | Formatter | `format` | Normalizes trailing whitespace and blank lines in `.up` files |
| `builtin.git-lens` | VCS | `branch`, `status` | Live Git branch and working-tree status |
| `builtin.csv-inspector` | Viewer | `summary`, `filter` | Column type inference, numeric averages, and row filtering |
| `builtin.up-perf-hud` | Telemetry | `snapshot` | Active module count, invocations, and native latency metrics |
| `builtin.json-schema` | Viewer | `format`, `query` | JSON validation, pretty-printing, and JSONPath queries |

Invoke any module directly from the CLI or IDE command palette:

```bash
upstudio --modules
upstudio --module builtin.json-schema format '{"ide":"upstudio"}'
upstudio --module builtin.csv-inspector summary $'lang,ms\nup,2.3\nrust,2.5'
```

## Extension Manifest (`extension.json`)

Extensions declare hooks (`onOpen`, `onSave`, `onCommand`, `onBuild`, `onDiagnostic`) and minimal capabilities:

```json
{
  "id": "upstudio.up-fmt",
  "name": "Up Formatter",
  "version": "0.1.0",
  "entry": "main.up",
  "hooks": ["onSave", "onCommand"],
  "capabilities": ["editor.read", "editor.write"]
}
```
