# UpStudio Fair IDE Benchmarks

Reproducible head-to-head benchmark harness comparing **UpStudio (`-O3`)** against real installed desktop and terminal IDE peers on identical hardware and an identical `.up` workspace fixture (`benchmarks/fixtures/sample_lsp.up`).

## Peers Measured

- **UpStudio (`-O3`):** Single native binary compiled via `up build -O3 --no-cache`, rendering via native GTK3/Cairo (`--bench-gui`) and probing `up lsp` over JSON-RPC 2.0 (`--lsp`).
- **Neovim:** Official Linux `x86_64` release (`nvim`), measuring clean file open (`--headless --clean -n`) and built-in `vim.lsp.start` `textDocument/hover` roundtrip against `up lsp`.
- **Helix:** Official Linux `x86_64` release (`hx`), measuring PTY first-render startup and built-in LSP hover (`<Space>k`) against `up lsp`.
- **VS Code:** Official Microsoft Linux `x64` release (`code`), measuring Electron window launch under Xvfb (or CLI when headless), Extension Host (`ELECTRON_RUN_AS_NODE=1`) JSON-RPC 2.0 `up lsp` hover roundtrip, full process-tree Peak RSS, and installed directory footprint.

## Methodology

- **Zero fabricated estimates:** Every value in `benchmarks/results.json`, `docs/assets/bench_ide_{dark,light}.svg`, `README.md`, and `website/` is produced directly by running `benchmarks/run_benchmarks.up`.
- **Warmup + Median of 5 runs:** Each metric executes 1 warmup run followed by 5 timed runs; latency reports the median (`ms`), and Peak RSS reports the maximum observed full process-tree `VmRSS` across `/proc` (`MB`).
- **Identical workspace & LSP server:** Every peer opens an isolated temporary copy of `benchmarks/fixtures/sample_lsp.up` and requests `textDocument/hover` on `computeScore` (line 15, col 5) from the same `up lsp` binary.

## Reproduce Locally

```bash
cd repos/upstudio
up run benchmarks/run_benchmarks.up
```

## Reproduce on Isolated Ephemeral GCP `n2-standard-8`

Requires `BENCH_PRIVATE_REPO_TOKEN` configured on `KennethanCeyer/up` (see host action `hst_81bfb38e5517`):

```bash
gh workflow run bench-n2-gcp.yml -R KennethanCeyer/up --ref main \
  -f suite=repo -f target_repo=upstudio -f bench_profile=gui-xvfb
```
