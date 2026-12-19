# Multi-Format Viewers, Syntax Highlighting & UpLight Themes

UpStudio ships a zero-copy syntax highlighter for 21 languages, four WCAG AA+ UpLight themes (`uplight-dark`, `uplight-light`, `uplight-dusk`, `uplight-paper`), inline color swatches with an automatic Color Palette popover, and native viewers for Markdown, Images, CSV/TSV, JSON, and Side-by-Side Git Diffs.

## Supported Languages (21)

`up`, `upx`, `rust`, `go`, `python`, `typescript`, `javascript`, `c`, `cpp`, `swift`, `zig`, `sql`, `yaml`, `toml`, `html`, `css`, `markdown`, `json`, `csv`, `shell`, `text`.

Verify from the CLI:

```bash
upstudio --languages
```

## Inline Color Swatches & Auto Color Palette Popover

Color literals (`#RGB`, `#RRGGBB`, `#RRGGBBAA`, `0xRRGGBB`, `rgb(r, g, b)`) render clickable inline swatches beside the token. Moving the cursor onto a color literal (when `editor.colorPickerAuto` is enabled) or pressing `Option+C` / `Alt+C` opens a 24-preset + `R/G/B` + `Darker/Lighter` popover that rewrites the token in its original syntax format with full Undo support.

## Built-In File Viewers

- **Markdown Live Viewer (`.md`, `.markdown`, `.mdx`):** Opens in **Split** mode by default (editable source + live rendered preview with headings, checklists, fenced code blocks, tables, and quotes). Toggle **Source / Split / Preview** with `Cmd+Shift+V` (`Ctrl+Shift+V`).
- **Image Header Inspector (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp`, `.svg`, `.ico`):** Parses binary headers directly to show pixel dimensions, format, file size, and SVG `viewBox`.
- **JSON Schema & Tree Viewer (`.json`):** Validates syntax, formats with 2-space indentation, builds a collapsible tree, and evaluates JSONPath queries (`$.a.b.1`).
- **CSV / TSV Grid Inspector (`.csv`, `.tsv`):** Parses quoted CSV/TSV files, filters rows, and computes min/max/average statistics for numeric columns.
- **Side-by-Side Diff & 3-Way Merge Conflicts:** Displays synchronized Git diffs with hunk-level staging/revert and inline `Accept Current / Incoming / Both / Base` merge conflict actions.

```bash
upstudio --open docs/assets/upstudio.png
upstudio --open extensions/up-fmt/extension.json
upstudio --module builtin.json-schema query '{"toolchain":{"lsp":"up lsp"}}' toolchain.lsp
upstudio --module builtin.csv-inspector summary $'ide,ms\nupstudio,19.6\nvscode,176.5'
```
