#!/usr/bin/env node
/**
 * 100% Per-Snippet Compile, Execute & Output Parity Verifier for UpStudio.
 *
 * Covers EVERY `.up` snippet (ZERO skips) across:
 *   1. README.md (all ```up fenced blocks)
 *   2. docs/ markdown files (all ```up fenced blocks)
 *   3. website/src/data/snippets.upx (Home, Benchmarks, Modules CodeBlocks)
 *   4. website/src/data/docs/*.upx (all Docs chapters with codeLang: "up")
 *
 * Checks:
 *   - Static formatting/escaping hygiene (no literal newlines in single-line strings, no '//' comments, no ';')
 *   - Zero skips: every `.up` snippet must be a complete runnable program (`func main()`)
 *   - Native compilation & execution via real `up build -O0` (exit 0 + non-empty stdout)
 *   - Exact output parity with `website/src/data/verified_outputs.upx`
 *   - Browser sandbox parity via `website/.ssr/lib/upRunner.js` (when SSR bundle is present)
 *
 * Usage:
 *   node scripts/verify-doc-snippets.mjs                  # CI gate (100% pass required)
 *   node scripts/verify-doc-snippets.mjs --write-outputs  # Regenerate website/src/data/verified_outputs.upx
 */

import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const upBin = process.env.UP_BIN || "up";
const verifiedOutputsPath = path.join(repoRoot, "website", "src", "data", "verified_outputs.upx");
const writeOutputs = process.argv.includes("--write-outputs");

function snippetHash(rawCode) {
  const s = String(rawCode || "").replace(/\r\n/g, "\n").trim();
  let h1 = 0x811c9dc5 >>> 0;
  let h2 = 0x9e3779b9 >>> 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (c + ((i * 31) & 0xff)) & 0xff;
    h2 = Math.imul(h2, 0x01000193) >>> 0;
  }
  return "s_" + h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

function normalizeOutput(txt) {
  return String(txt || "").replace(/\r\n/g, "\n").trimEnd();
}

function walkFiles(dir, ext) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkFiles(full, ext));
    } else if (ent.isFile() && ent.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out.sort();
}

function unescapeTemplateLiteral(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === "\\" && i + 1 < raw.length) {
      const n = raw[i + 1];
      if (n === "n") { out += "\n"; i += 1; }
      else if (n === "r") { out += "\r"; i += 1; }
      else if (n === "t") { out += "\t"; i += 1; }
      else { out += n; i += 1; }
    } else {
      out += raw[i];
    }
  }
  return out;
}

function extractMarkdownUpSnippets(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
  const snippets = [];
  const re = /```up\s*\n([\s\S]*?)```/g;
  let idx = 0;
  for (const m of text.matchAll(re)) {
    idx += 1;
    snippets.push({
      label: `${path.relative(repoRoot, filePath)}#up-${idx}`,
      code: m[1].trim(),
      isWebsite: false,
    });
  }
  return snippets;
}

function extractSnippetsUpx(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
  const snippets = [];
  const re = /id:\s*"([^"]+)",\s*\n\s*title:\s*"[^"]*",\s*\n\s*lang:\s*"up",\s*\n\s*code:\s*`([\s\S]*?)`/g;
  for (const m of text.matchAll(re)) {
    snippets.push({
      label: `${path.relative(repoRoot, filePath)}#${m[1]}`,
      code: unescapeTemplateLiteral(m[2]).trim(),
      isWebsite: true,
    });
  }
  return snippets;
}

function extractDocsUpxSnippets(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
  const snippets = [];
  // Match either JSON-quoted strings or template literals following codeLang: "up"
  const reQuoted = /codeLang:\s*"up",\s*\n(?:\s*(?:runnable|verifiedLabel|actionLabel|codeOutput):[^\n]*\n)*\s*code:\s*"((?:\\.|[^"\\])*)"/g;
  const reTpl = /codeLang:\s*"up",\s*\n(?:\s*(?:runnable|verifiedLabel|actionLabel|codeOutput):[^\n]*\n)*\s*code:\s*`([\s\S]*?)`/g;
  let idx = 0;
  for (const m of text.matchAll(reQuoted)) {
    idx += 1;
    snippets.push({
      label: `${path.relative(repoRoot, filePath)}#up-${idx}`,
      code: JSON.parse(`"${m[1]}"`).trim(),
      isWebsite: true,
    });
  }
  for (const m of text.matchAll(reTpl)) {
    idx += 1;
    snippets.push({
      label: `${path.relative(repoRoot, filePath)}#up-${idx}`,
      code: unescapeTemplateLiteral(m[1]).trim(),
      isWebsite: true,
    });
  }
  return snippets;
}

function lintUpSnippet(code) {
  const errs = [];
  let i = 0;
  const n = code.length;
  let line = 1;
  while (i < n) {
    const ch = code[i];
    if (ch === "#") {
      while (i < n && code[i] !== "\n") i++;
      continue;
    }
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch === '"' || ch === "`") {
      if (code.slice(i, i + 3) === ch + ch + ch) {
        i += 3;
        while (i < n && code.slice(i, i + 3) !== ch + ch + ch) {
          if (code[i] === "\n") line++;
          i++;
        }
        i += 3;
        continue;
      }
      const startLine = line;
      i++;
      while (i < n && code[i] !== ch) {
        if (code[i] === "\\" && i + 1 < n) {
          if (code[i + 1] === "\n") line++;
          i += 2;
          continue;
        }
        if (code[i] === "\n") line++;
        i++;
      }
      if (i >= n) {
        errs.push(`unterminated ${ch} string at line ${startLine}`);
      } else {
        if (line > startLine) {
          errs.push(`literal newline inside single-line ${ch}...${ch} string at line ${startLine}-${line}`);
        }
        i++;
      }
      continue;
    }
    i++;
  }

  const lines = code.split("\n");
  for (let idx = 0; idx < lines.length; idx++) {
    const stripped = lines[idx]
      .replace(/"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'/g, '""')
      .replace(/#.*$/, "");
    if (stripped.includes(";")) {
      errs.push(`crammed semicolon statement at line ${idx + 1}: ${lines[idx].trim()}`);
    }
    if (/^\s*\/\//.test(stripped) || /\s\/\/\s+[A-Za-z]/.test(stripped)) {
      errs.push(`C/JS '//' comment in up snippet at line ${idx + 1} (use '#'): ${lines[idx].trim()}`);
    }
  }
  return errs;
}

function loadVerifiedOutputsMap() {
  if (!fs.existsSync(verifiedOutputsPath)) return {};
  const text = fs.readFileSync(verifiedOutputsPath, "utf8");
  const m = text.match(/export const VERIFIED_SNIPPET_OUTPUTS = (\{[\s\S]*?\n\})/);
  if (!m) return {};
  return JSON.parse(m[1]);
}

function writeVerifiedOutputsFile(outputsByHash) {
  const sorted = {};
  for (const k of Object.keys(outputsByHash).sort()) {
    sorted[k] = outputsByHash[k];
  }
  const content = [
    "// AUTO-GENERATED by scripts/verify-doc-snippets.mjs --write-outputs from real `up build -O0` executions.",
    "// Verified against 100% of website `.up` snippets in CI.",
    "",
    `export const VERIFIED_SNIPPET_OUTPUTS = ${JSON.stringify(sorted, null, 4)}`,
    "",
    "export func snippetOutputKey(rawCode) {",
    "    const s = String(rawCode || \"\").replace(/\\r\\n/g, \"\\n\").trim()",
    "    let h1 = 0x811c9dc5 >>> 0",
    "    let h2 = 0x9e3779b9 >>> 0",
    "    for (let i = 0; i < s.length; i = i + 1) {",
    "        const c = s.charCodeAt(i)",
    "        h1 = h1 ^ c",
    "        h1 = Math.imul(h1, 0x01000193) >>> 0",
    "        h2 = h2 ^ ((c + ((i * 31) & 0xff)) & 0xff)",
    "        h2 = Math.imul(h2, 0x01000193) >>> 0",
    "    }",
    "    return \"s_\" + h1.toString(16).padStart(8, \"0\") + h2.toString(16).padStart(8, \"0\")",
    "}",
    "",
    "export func lookupVerifiedOutput(rawCode) {",
    "    const key = snippetOutputKey(rawCode)",
    "    const val = VERIFIED_SNIPPET_OUTPUTS[key]",
    "    return typeof val === \"string\" ? val : \"\"",
    "}",
    "",
  ].join("\n");
  fs.writeFileSync(verifiedOutputsPath, content, "utf8");
}

async function main() {
  const snippets = [
    ...extractMarkdownUpSnippets(path.join(repoRoot, "README.md")),
    ...walkFiles(path.join(repoRoot, "docs"), ".md").flatMap(extractMarkdownUpSnippets),
    ...extractSnippetsUpx(path.join(repoRoot, "website", "src", "data", "snippets.upx")),
    ...walkFiles(path.join(repoRoot, "website", "src", "data", "docs"), ".upx").flatMap(extractDocsUpxSnippets),
  ];

  if (snippets.length === 0) {
    console.error("[verify-doc-snippets] FAILED: no .up snippets found across README.md, docs/, or website/");
    process.exit(1);
  }

  // Enforce coverage across all three surfaces (README.md, docs/, website/)
  const hasReadme = snippets.some((s) => s.label.startsWith("README.md#"));
  const hasDocsMd = snippets.some((s) => s.label.startsWith("docs/"));
  const hasWebsite = snippets.some((s) => s.isWebsite);
  if (!hasReadme || !hasDocsMd || !hasWebsite) {
    console.error(
      `[verify-doc-snippets] FAILED: incomplete surface coverage (readme=${hasReadme}, docs=${hasDocsMd}, website=${hasWebsite})`
    );
    process.exit(1);
  }

  // Zero-skip enforcement + static formatting lint
  const lintFailures = [];
  for (const s of snippets) {
    const lerrs = lintUpSnippet(s.code);
    if (lerrs.length > 0) {
      lintFailures.push(`${s.label} [lint]:\n  - ${lerrs.join("\n  - ")}`);
    }
    if (!/^\s*func\s+main\s*\(/m.test(s.code)) {
      lintFailures.push(`${s.label}: missing func main() — zero skips allowed`);
    }
  }
  if (lintFailures.length > 0) {
    console.error(`[verify-doc-snippets] FAILED static/zero-skip gate (${lintFailures.length}):`);
    for (const f of lintFailures) console.error(f);
    process.exit(1);
  }

  // Deduplicate identical programs for fast native compilation while checking every snippet individually
  const uniqueByHash = new Map();
  for (const s of snippets) {
    const h = snippetHash(s.code);
    s.hash = h;
    if (!uniqueByHash.has(h)) {
      uniqueByHash.set(h, { hash: h, code: s.code, labels: [s.label], stdout: null, error: null });
    } else {
      uniqueByHash.get(h).labels.push(s.label);
    }
  }

  const uniqueList = Array.from(uniqueByHash.values());
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "upstudio-snippets-"));
  const isWin = process.platform === "win32";
  const concurrency = Math.max(1, Number(process.env.UP_SNIPPET_JOBS || Math.min(4, os.cpus().length)));
  let nextIdx = 0;

  async function worker() {
    while (true) {
      const i = nextIdx++;
      if (i >= uniqueList.length) return;
      const u = uniqueList[i];
      const srcFile = path.join(tmpDir, `snippet_${i}.up`);
      const binFile = path.join(tmpDir, isWin ? `snippet_${i}.exe` : `snippet_${i}`);
      fs.writeFileSync(srcFile, u.code + "\n", "utf8");
      try {
        await execFileAsync(upBin, ["build", "-O0", "-o", binFile, srcFile], {
          cwd: repoRoot,
          encoding: "utf8",
          maxBuffer: 4 * 1024 * 1024,
        });
        const runRes = await execFileAsync(binFile, [], {
          cwd: repoRoot,
          encoding: "utf8",
          timeout: 15000,
          maxBuffer: 4 * 1024 * 1024,
        });
        u.stdout = normalizeOutput(runRes.stdout);
        if (!u.stdout) {
          u.error = "snippet produced empty stdout";
          console.error(`[verify-doc-snippets] FAIL ${u.labels.join(", ")} (empty output)`);
        } else {
          console.log(`[verify-doc-snippets] OK   ${u.labels.join(", ")}`);
        }
      } catch (err) {
        const msg = (err.stderr || err.stdout || err.message || String(err)).toString().trim();
        u.error = msg;
        console.error(`[verify-doc-snippets] FAIL ${u.labels.join(", ")}`);
      }
    }
  }

  try {
    const workers = [];
    for (let w = 0; w < concurrency; w++) workers.push(worker());
    await Promise.all(workers);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Optional browser sandbox parity check when website/.ssr/lib/upRunner.js is built
  const ssrRunnerPath = path.join(repoRoot, "website", ".ssr", "lib", "upRunner.js");
  let runUpInBrowser = null;
  if (fs.existsSync(ssrRunnerPath)) {
    const runnerMod = await import(pathToFileURL(ssrRunnerPath).href);
    runUpInBrowser = runnerMod.runUpInBrowser;
  }

  const failures = [];
  const recordedOutputs = writeOutputs ? {} : loadVerifiedOutputsMap();
  let browserChecked = 0;

  for (const s of snippets) {
    const u = uniqueByHash.get(s.hash);
    if (u.error != null) {
      failures.push(`${s.label}:\n${u.error}`);
      continue;
    }

    if (s.isWebsite) {
      if (writeOutputs) {
        recordedOutputs[s.hash] = u.stdout;
      } else if (typeof recordedOutputs[s.hash] !== "string") {
        failures.push(
          `${s.label}: missing verified output entry (${s.hash}) in website/src/data/verified_outputs.upx (run with --write-outputs)`
        );
      } else if (normalizeOutput(recordedOutputs[s.hash]) !== u.stdout) {
        failures.push(
          `${s.label}: verified_outputs.upx parity mismatch (${s.hash})!\n  Recorded:\n${recordedOutputs[s.hash]}\n  Actual:\n${u.stdout}`
        );
      }

      if (runUpInBrowser) {
        browserChecked += 1;
        const bRes = runUpInBrowser(s.code);
        if (!bRes.ok) {
          failures.push(`${s.label}: browser sandbox FAILED: ${bRes.error}`);
        } else if (normalizeOutput(bRes.output) !== u.stdout) {
          failures.push(
            `${s.label}: browser sandbox vs native up mismatch!\n  Native:\n${u.stdout}\n  Browser:\n${bRes.output}`
          );
        }
      }
    }
  }

  if (failures.length > 0) {
    console.error(`\n[verify-doc-snippets] FAILED (${failures.length}/${snippets.length} broken):`);
    for (const f of failures) console.error(f + "\n");
    process.exit(1);
  }

  if (writeOutputs) {
    writeVerifiedOutputsFile(recordedOutputs);
    console.log(
      `[verify-doc-snippets] Wrote ${Object.keys(recordedOutputs).length} verified website snippet outputs to website/src/data/verified_outputs.upx`
    );
  }

  console.log(
    `[verify-doc-snippets] PASS: ${snippets.length}/${snippets.length} snippets (${uniqueList.length} unique programs, 0 skips, browser_parity=${browserChecked}, 100% output parity) compiled and executed cleanly.`
  );
}

main().catch((e) => {
  console.error("[verify-doc-snippets] fatal:", e);
  process.exit(1);
});
