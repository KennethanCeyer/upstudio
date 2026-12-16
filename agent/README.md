# upstudio/agent

OpenCode's core agent harness migrated to pure [`up`](https://github.com/KennethanCeyer/up) and optimized for native zero-overhead execution inside UpStudio.

## Migrated OpenCode Subsystems

| OpenCode Source (`packages/core` &amp; `packages/ai`) | UpStudio Pure `up` Module | Optimizations |
| --- | --- | --- |
| `schema/` &amp; `ai/src/schema/` | `agent/src/types.up` | Flat value structs, zero-allocation token estimation |
| `core/src/bus.ts` | `agent/src/bus.up` | Bounded in-process ring event bus |
| `core/src/permission/policy.ts` | `agent/src/permission.up` | Glob matcher + destructive shell guardrails + session grants |
| `core/src/snapshot.ts` | `agent/src/snapshot.up` | Pre-edit SHA-256 capture, unified diff, atomic revert |
| `core/src/instruction-discovery.ts`, `skill.ts`, `compaction.ts` | `agent/src/context.up` | `UPSTUDIO.md`/`AGENTS.md`/`SKILL.md` loader + in-place compaction |
| `core/src/tool.ts` &amp; `tool/*` | `agent/src/tools.up` | 10 native coding tools (`read`, `write`, `edit`, `list`, `glob`, `grep`, `bash`, `todo`, `lsp_check`, `snapshot_diff`) |
| `ai/src/provider.ts` &amp; `providers/google.ts` | `agent/src/provider.up` | Native Gemini REST API (`v1beta:generateContent`), function calling, secure header-file auth, mock transport |
| `core/src/session/` | `agent/src/session.up` | Session history, fork, revert, JSON persistence |
| `ai/src/loop.ts` | `agent/src/loop.up` | Multi-step tool loop, doom-loop detection, step budget, auto-compaction |
| `core/src/agent.ts` | `agent/src/harness.up` | 5 built-in profiles (`build`, `plan`, `explore`, `debug`, `review`) |

## Testing with Gemini API

Run offline deterministic tests (97%+ coverage):

```bash
cd agent
up test --coverage --min-coverage 95 tests/
```

Run live with Gemini API:

```bash
export GEMINI_API_KEY="your-gemini-api-key"
upstudio --agent "Inspect src/main.up and suggest one optimization" plan
```
