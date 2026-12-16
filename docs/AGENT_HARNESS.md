# Built-In AI Coding Assistant

UpStudio includes a native AI coding assistant inside the IDE dock (adapted from the OpenCode workflow and compiled directly in `up`), avoiding Node.js or Bun startup overhead.

## Assistant Modes

| Mode | Scope | File Edits / Shell | Purpose |
| --- | --- | --- | --- |
| `build` | Primary | Enabled | Implement features, edit files, build, and run tests |
| `plan` | Primary | Read-only | Inspect specs, check impact, and draft an implementation plan |
| `explore` | Subagent | Read-only | Fast file, text, and symbol search across the workspace |
| `debug` | Primary | Enabled | Inspect breakpoints and `udb` stack traces to fix bugs |
| `review` | Subagent | Read-only | Audit diffs for safety, test coverage, and design consistency |

## Safety and Rollback

- **Permission Policy:** Glob-scoped `allow`, `ask`, and `deny` rules, per-session approvals, and built-in checks that block destructive shell commands (`rm -rf /`, `mkfs.*`, `dd of=/dev/`, fork bombs, and force pushes).
- **Automatic File Snapshots:** Before any file write or edit, UpStudio records the original file contents and SHA-256 hash so you can review diffs and restore everything in one step with `revertAll()`.
- **Repeated-Call Guard:** Stops automatically if the assistant repeats the exact same tool call 3 times in a row.
- **Context Compaction:** Summarizes earlier conversation turns automatically when context grows past the configured token limit.
- **API Key Protection:** Passes `x-goog-api-key` through a temporary local curl config file instead of command-line arguments so keys never appear in process listings.
