# OpenCode Agent Harness Migration (`upstudio/agent`)

UpStudio embeds OpenCode's agentic coding architecture directly inside `agent/` as a native `up` package (`upstudio_agent`), eliminating Node.js/Bun runtime latency and garbage-collection pauses.

## Built-In Agent Profiles

| Profile | Mode | Write / Bash | Purpose |
| --- | --- | --- | --- |
| `build` | Primary | Enabled | End-to-end feature implementation, edits, builds, and tests |
| `plan` | Primary | Read-only | Spec inspection, impact analysis, and implementation planning |
| `explore` | Subagent | Read-only | Fast `glob`, `grep`, and symbol discovery across workspaces |
| `debug` | Primary | Enabled | Breakpoint analysis, `udb` trace inspection, and bug fixes |
| `review` | Subagent | Read-only | Diff audits for safety, coverage, and design-style compliance |

## Safety &amp; Loop Reliability

- **Permission Policy:** Glob-scoped `allow` / `ask` / `deny` rules, per-session grants, and built-in guardrails blocking destructive shell commands (`rm -rf /`, `mkfs.*`, `dd of=/dev/`, fork bombs, force pushes).
- **Atomic Workspace Snapshots:** Every `write` or `edit` snapshots original bytes + SHA-256 first, enabling instant `snapshot_diff` review and one-call `revertAll()`.
- **Doom-Loop Guard:** Halts automatically if the model repeats an identical tool call signature 3 times consecutively.
- **Context Compaction:** Summarizes older turns in place without memory leaks when estimated tokens exceed the configured threshold.
- **Gemini API Security:** Passes `x-goog-api-key` through a short-lived local curl config file rather than CLI arguments so keys never leak into process listings.
