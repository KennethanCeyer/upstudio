# Keyboard Shortcuts & Command Palette

UpStudio supports familiar shortcuts for developers migrating from both VS Code (`Cmd+K`, `Cmd+D`, `F2`, `F12`) and JetBrains IDEs (`Shift+Shift`, `Ctrl+Shift+A`, `Alt+Enter`, `Ctrl+T`). Every binding can be customized under `keybindings` in `~/.config/upstudio/settings.json` or `.upstudio/settings.json`.

## Search Everywhere & Command Palette

- **Search Everywhere (`Cmd+K` / `Ctrl+K` or Double-Tap `Shift` within 420 ms):** Unified fuzzy search across Actions, Files, and Symbols. Press `Tab` to switch scope (`All` -> `Actions` -> `Files` -> `Symbols`).
- **Find Action (`Cmd+Shift+A` / `Ctrl+Shift+A`):** Opens directly in Action mode with fuzzy character highlighting and Most Recently Used (MRU) priority sorting.

## Cross-OS Keybinding Reference

| Action | macOS | Linux / Windows | Action ID |
| --- | --- | --- | --- |
| Search Everywhere / Command Palette | `Cmd+K` or `Shift` x2 | `Ctrl+K` or `Shift` x2 | `palette.toggle` |
| Find Action | `Cmd+Shift+A` | `Ctrl+Shift+A` | `palette.actions` |
| Quick Fix & Code Actions | `Alt+Enter` / `Cmd+.` | `Alt+Enter` / `Ctrl+.` | `edit.quickFix` |
| Apply All Safe Fixes | `Cmd+Shift+.` | `Ctrl+Shift+.` | `edit.fixAll` |
| Refactor This Popup | `Ctrl+T` / `Cmd+Shift+R` | `Ctrl+Alt+Shift+T` | `refactor.menu` |
| Safe Symbol Rename | `F2` / `Shift+F6` | `F2` / `Shift+F6` | `refactor.rename` |
| Format Active File (`.up` / `.json`) | `Shift+Option+F` | `Shift+Alt+F` | `format.active` |
| Multi-Cursor Next Occurrence | `Cmd+D` | `Ctrl+D` | `edit.addNextOccurrence` |
| Inline Find / Replace All | `Cmd+F` / `Cmd+H` | `Ctrl+F` / `Ctrl+H` | `find.toggle` |
| Workspace Regex Find & Replace | `Cmd+Shift+F` | `Ctrl+Shift+F` | `search.workspace` |
| Go to Definition / Line | `F12` / `Cmd+G` | `F12` / `Ctrl+G` | `go.line` |
| Go to File Symbol / Workspace Symbol | `Cmd+Shift+O` / `Cmd+T` | `Ctrl+Shift+O` / `Ctrl+T` | `go.symbol` |
| Recent Files | `Cmd+E` | `Ctrl+E` | `go.recent` |
| Next / Previous Problem | `F8` / `Shift+F8` | `F8` / `Shift+F8` | `problems.next` |
| Build Project (`-O3`) / Run Active File | `Cmd+F9` / `Ctrl+R` | `Ctrl+F9` / `Shift+F10` | `build.run` |
| Debug (`udb` / DAP) / Toggle Breakpoint | `Ctrl+D` / `Cmd+F8` | `Shift+F9` / `Ctrl+F8` | `debug.start` |
| Live Performance Profiler | `Cmd+Shift+P` | `Ctrl+Shift+P` | `profile.run` |
| Markdown Live Preview / Color Palette | `Cmd+Shift+V` / `Option+C` | `Ctrl+Shift+V` / `Alt+C` | `viewer.markdown` |
| Toggle Left / Bottom / AI Docks | `Cmd+B` / `Cmd+J` / `Cmd+I` | `Ctrl+B` / `Ctrl+J` / `Ctrl+I` | `dock.toggle` |
| Split Editor Right / New Terminal | `Cmd+\` / `Ctrl+`` | `Ctrl+\` / `Ctrl+`` | `split.vertical` |
| Toggle Light / Dark Theme | `Cmd+Shift+T` | `Ctrl+Shift+T` | `theme.toggle` |
| Open 7-Category Settings | `Cmd+,` | `Ctrl+,` | `settings.toggle` |

## Customizing Keybindings

Add a `keybindings` object to `~/.config/upstudio/settings.json` (global) or `.upstudio/settings.json` (workspace):

```json
{
  "keybindings": {
    "refactor.rename": "Shift+F6",
    "edit.quickFix": "Alt+Enter",
    "palette.toggle": "Cmd+K",
    "go.symbol": "Cmd+O"
  }
}
```
