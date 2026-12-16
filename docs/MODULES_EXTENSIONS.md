# Modules & Extensions Guide

UpStudio separates high-frequency in-process capabilities (**ModuleBus**) from installable third-party packages (**ExtensionManager**).

## Zero-Copy ModuleBus & 6 Built-In Modules

| Module ID | Kind | Commands | Description |
| --- | --- | --- | --- |
| `builtin.up-fmt` | Formatter | `format` | Normalizes trailing whitespace, indentation, and blank lines in `.up` files |
| `builtin.git-lens` | VCS | `branch`, `status`, `diff` | Live Git branch, working-tree status, and inline gutter diff hunks |
| `builtin.csv-inspector` | Viewer | `summary`, `filter` | Column type inference, numeric averages/min/max, and RFC 4180 row filtering |
| `builtin.up-perf-hud` | Telemetry | `snapshot` | Active module count, invocations, frame timing, and native latency metrics |
| `builtin.json-schema` | Viewer | `format`, `query` | Structural JSON validation, 2-space pretty-printing, and JSONPath queries |
| `builtin.upterm-pane` | Terminal | `exec`, `guard` | Embedded `upterm` terminal pane with destructive-command safety guardrails |

Invoke any module directly from the CLI or IDE command palette:

```bash
upstudio --modules
upstudio --module builtin.json-schema format '{"ide":"upstudio"}'
upstudio --module builtin.csv-inspector summary $'lang,ms\nup,2.3\nrust,2.5'
```

## Extension Manifest (`extension.json`)

Third-party extensions declare lifecycle hooks (`onOpen`, `onSave`, `onCommand`, `onBuild`, `onDiagnostic`) and explicit least-privilege capabilities so untrusted extensions cannot read or mutate files outside declared scopes:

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
