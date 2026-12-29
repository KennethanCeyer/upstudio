import fs from "node:fs";
import path from "node:path";
import { checkHtmlEntities } from "./check-html-entities.mjs";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const UP_EMBLEM_PREFIX = "M80.00 110.20 C75.77 108.92";

const DOC_SLUGS = [
  "quick-start",
  "installation",
  "workspace-explorer",
  "editor-navigation",
  "syntax-themes",
  "lsp-intellisense",
  "git-workflow",
  "integrated-terminal",
  "agent-harness",
  "debugger",
  "profiler",
  "ssh-remote",
  "rich-viewers",
  "modules-extensions",
  "shortcuts-palette",
  "settings-config",
  "architecture",
  "troubleshooting",
];

const LEGACY_DOC_SLUGS = [
  "debugging-profiling",
  "viewers-syntax",
  "shortcuts",
  "macos-verification",
];

const requiredRoutes = [
  "index.html",
  "docs/index.html",
  ...DOC_SLUGS.map((s) => `docs/${s}/index.html`),
  ...LEGACY_DOC_SLUGS.map((s) => `docs/${s}/index.html`),
  "agent/index.html",
  "modules/index.html",
  "benchmarks/index.html",
  "install/index.html",
  "sitemap.xml",
  "favicon.svg",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "og-image.png",
  "images/ide_editor_dark.webp",
  "images/ide_editor_light.webp",
  "images/ide_debug_dark.webp",
  "images/ide_debug_light.webp",
  "images/ide_profile_dark.webp",
  "images/ide_profile_light.webp",
  "images/ide_viewers_dark.webp",
  "images/ide_viewers_light.webp",
  "images/ide_agent_dark.webp",
  "images/ide_agent_light.webp",
  "images/ide_palette_dark.webp",
  "images/ide_palette_light.webp",
  "images/workflow_dark.webp",
  "images/workflow_light.webp",
  "images/bench_ide_dark.svg",
  "images/bench_ide_light.svg",
  "docs/mac_editor_dark.webp",
  "docs/mac_editor_light.webp",
  "docs/mac_debug_dark.webp",
  "docs/mac_debug_light.webp",
  "docs/mac_profile_dark.webp",
  "docs/mac_profile_light.webp",
  "docs/mac_viewers_dark.webp",
  "docs/mac_viewers_light.webp",
  "docs/mac_agent_dark.webp",
  "docs/mac_agent_light.webp",
  "docs/mac_palette_dark.webp",
  "docs/mac_palette_light.webp",
  "docs/win_editor_dark.webp",
  "docs/win_editor_light.webp",
  "docs/win_debug_dark.webp",
  "docs/win_debug_light.webp",
  "docs/win_agent_dark.webp",
  "docs/win_agent_light.webp",
  "docs/win_palette_dark.webp",
  "docs/win_palette_light.webp",
];

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

let errors = 0;
for (const rel of requiredRoutes) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    console.error("[verify] missing or empty artifact:", rel);
    errors += 1;
  }
}

const homeHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
if (!homeHtml.includes(UP_EMBLEM_PREFIX)) {
  console.error("[verify] canonical up emblem missing from rendered home HTML");
  errors += 1;
}
if (!homeHtml.includes("UpStudio-v0.2.0-darwin-arm64.dmg") || !homeHtml.includes("upstudio-v0.2.0-linux-x86_64.deb")) {
  console.error("[verify] direct v0.2.0 installer links missing from hero");
  errors += 1;
}
if (!homeHtml.includes("/images/ide_editor_dark.webp")) {
  console.error("[verify] real native WebP capture missing from hero");
  errors += 1;
}
if (homeHtml.includes("box-shadow") || homeHtml.includes("drop-shadow") || homeHtml.includes("text-shadow")) {
  console.error("[verify] forbidden shadow detected in rendered HTML");
  errors += 1;
}

const benchHtml = fs.readFileSync(path.join(distDir, "benchmarks/index.html"), "utf8");
if (benchHtml.includes("/images/bench_ide_dark.svg") || benchHtml.includes("/images/bench_ide_light.svg")) {
  console.error("[verify] static bench_ide SVG <img> still present on benchmarks page; must use interactive BenchmarkChart");
  errors += 1;
}
for (const marker of ['data-testid="wu-benchmark-chart"', "chart-panel", "chart-row", "chart-track", "chart-fill", "Footprint", "Cold Start", "LSP Hover", "Peak RSS", "View Source"]) {
  if (!benchHtml.includes(marker)) {
    console.error(`[verify] benchmarks page missing interactive BenchmarkChart marker: ${marker}`);
    errors += 1;
  }
}
if (!homeHtml.includes('data-testid="wu-benchmark-chart"')) {
  console.error("[verify] home page missing compact interactive BenchmarkChart");
  errors += 1;
}
if (/~[0-9]/.test(benchHtml) || benchHtml.includes("IntelliJ IDEA") || benchHtml.includes("JetBrains Fleet")) {
  console.error("[verify] unmeasured ~ estimate found in benchmarks page");
  errors += 1;
}

// Verify static bench_ide SVGs in docs/assets and website/public/images use strict monochrome palette (zero slate-blue)
const repoRoot = path.resolve(rootDir, "..");
for (const svgRel of [
  "docs/assets/bench_ide_dark.svg",
  "docs/assets/bench_ide_light.svg",
  "website/public/images/bench_ide_dark.svg",
  "website/public/images/bench_ide_light.svg",
]) {
  const svgPath = path.join(repoRoot, svgRel);
  if (!fs.existsSync(svgPath)) {
    console.error(`[verify] missing monochrome SVG asset: ${svgRel}`);
    errors += 1;
    continue;
  }
  const svgTxt = fs.readFileSync(svgPath, "utf8");
  if (/#94a3b8|#1c202b|#252b39|#151820|#6b7280|#1f2937/i.test(svgTxt)) {
    console.error(`[verify] off-palette slate-blue color detected in ${svgRel}`);
    errors += 1;
  }
}

const cssPath = path.join(rootDir, "src/styles/app.css");
const css = fs.readFileSync(cssPath, "utf8");
if (css.includes("box-shadow") || css.includes("drop-shadow") || css.includes("text-shadow")) {
  console.error("[verify] forbidden shadow detected in app.css");
  errors += 1;
}
if (/--tok-[a-z]+\s*:\s*#[0-9a-fA-F]{3,8}/.test(css)) {
  console.error("[verify] hardcoded hex --tok-* syntax color detected in app.css; must bind to var(--ul-syn-*)");
  errors += 1;
}
if (!css.includes("--tok-kw: var(--ul-syn-keyword);")) {
  console.error("[verify] --tok-kw must bind to canonical var(--ul-syn-keyword) in app.css");
  errors += 1;
}
for (const tok of ["--bar-primary:", "--bar-secondary:", "--bar-track:"]) {
  if (!css.includes(tok)) {
    console.error(`[verify] missing canonical benchmark bar token ${tok} in app.css`);
    errors += 1;
  }
}
if (/#94a3b8|#1c202b|#252b39/i.test(css)) {
  console.error("[verify] off-palette slate-blue hex found in app.css");
  errors += 1;
}
if (!css.includes(":focus-visible")) {
  console.error("[verify] missing :focus-visible styles in app.css");
  errors += 1;
}
if (!homeHtml.includes('class="skip-link"') || !homeHtml.includes('id="main-content"')) {
  console.error("[verify] missing skip-to-content link or #main-content landmark in rendered HTML");
  errors += 1;
}
if (!homeHtml.includes('aria-live="polite"')) {
  console.error("[verify] missing aria-live=\"polite\" status region in rendered HTML");
  errors += 1;
}

// Verify canonical wrapup CodeBlock (zero legacy <pre class="code-block">) and verified Run + Output panels on .up snippets
const allBuiltHtml = walkHtml(distDir);
for (const htmlFile of allBuiltHtml) {
  const html = fs.readFileSync(htmlFile, "utf8");
  if (html.includes('<pre class="code-block">')) {
    console.error(`[verify] legacy raw <pre class="code-block"> found in ${path.relative(distDir, htmlFile)}`);
    errors += 1;
  }
}
for (const runnableRoute of [
  "index.html",
  "benchmarks/index.html",
  "modules/index.html",
  "docs/quick-start/index.html",
  "docs/debugger/index.html",
  "docs/modules-extensions/index.html",
]) {
  const rHtml = fs.readFileSync(path.join(distDir, runnableRoute), "utf8");
  if (!rHtml.includes("code-run-btn") || !rHtml.includes("code-output-verified")) {
    console.error(`[verify] ${runnableRoute} missing wrapup CodeBlock Run button or verified output panel`);
    errors += 1;
  }
}

// Verify Docs Standard v2 layout features on every docs chapter
for (const slug of DOC_SLUGS) {
  const docHtml = fs.readFileSync(path.join(distDir, "docs", slug, "index.html"), "utf8");
  for (const marker of ["docs-shell", "docs-sidebar", "docs-search-input", "docs-toc", "docs-pager", "docs-mobile-toggle", "us-related-grid"]) {
    if (!docHtml.includes(marker)) {
      console.error(`[verify] docs/${slug} missing Docs Standard v2 marker: ${marker}`);
      errors += 1;
    }
  }
}

// Verify every local <img src="/..."> across all built HTML files exists on disk (0 image 404s)
const allHtmlFiles = walkHtml(distDir);
const checkedImgSrcs = new Set();
const imgRe = /<img[^>]+src="(\/[^"]+)"/g;
for (const htmlFile of allHtmlFiles) {
  const html = fs.readFileSync(htmlFile, "utf8");
  imgRe.lastIndex = 0;
  let m;
  while ((m = imgRe.exec(html)) !== null) {
    const src = m[1];
    checkedImgSrcs.add(src);
    const diskPath = path.join(distDir, src.replace(/^\/+/, ""));
    if (!fs.existsSync(diskPath) || fs.statSync(diskPath).size === 0) {
      console.error(`[verify] broken image 404 (${src}) in ${path.relative(distDir, htmlFile)}`);
      errors += 1;
    }
  }
}

const entityAudit = checkHtmlEntities(rootDir);
for (const iss of entityAudit.issues) {
  console.error("[verify][entities] FAIL:", iss);
  errors += 1;
}

for (const page of ["index.html", "benchmarks/index.html", "agent/index.html", "modules/index.html", "install/index.html"]) {
  const html = fs.readFileSync(path.join(distDir, page), "utf8");
  const tables = html.match(/<table class="data-table">/g) || [];
  const wraps = html.match(/<div class="table-wrap"><table class="data-table">/g) || [];
  if (tables.length !== wraps.length) {
    console.error(`[verify] unwrapped data-table in ${page}: ${tables.length} tables vs ${wraps.length} wrapped`);
    errors += 1;
  }
}

if (errors > 0) {
  process.exit(1);
}
console.log(`[verify] PASS: ${requiredRoutes.length} routes & native macOS/Windows WebP captures verified (${DOC_SLUGS.length} Docs v2 chapters, ${checkedImgSrcs.size} unique img refs 0 404s), ${entityAudit.htmlCount} HTML & ${entityAudit.jsCount} JS bundles entity-clean, 0 shadows, 0 errors.`);
