import fs from "node:fs";
import path from "node:path";
import { checkHtmlEntities } from "./check-html-entities.mjs";

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const distDir = path.join(rootDir, "dist");
const UP_EMBLEM_PREFIX = "M80.00 110.20 C75.77 108.92";

const requiredRoutes = [
  "index.html",
  "docs/index.html",
  "docs/architecture/index.html",
  "docs/ssh-remote/index.html",
  "docs/debugging-profiling/index.html",
  "docs/agent-harness/index.html",
  "docs/modules-extensions/index.html",
  "docs/viewers-syntax/index.html",
  "docs/shortcuts/index.html",
  "docs/macos-verification/index.html",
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
];

let errors = 0;
for (const rel of requiredRoutes) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full)) {
    console.error("[verify] missing artifact:", rel);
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
if (!benchHtml.includes("/images/bench_ide_dark.svg")) {
  console.error("[verify] generated bench_ide SVG chart missing from benchmarks page");
  errors += 1;
}
if (/~[0-9]/.test(benchHtml) || benchHtml.includes("IntelliJ IDEA") || benchHtml.includes("JetBrains Fleet")) {
  console.error("[verify] unmeasured ~ estimate found in benchmarks page");
  errors += 1;
}

const cssPath = path.join(rootDir, "src/styles/app.css");
const css = fs.readFileSync(cssPath, "utf8");
if (css.includes("box-shadow") || css.includes("drop-shadow") || css.includes("text-shadow")) {
  console.error("[verify] forbidden shadow detected in app.css");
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
console.log(`[verify] PASS: ${requiredRoutes.length} routes & native WebP captures verified, ${entityAudit.htmlCount} HTML & ${entityAudit.jsCount} JS bundles entity-clean, hero installers present, exact up logo present, 0 shadows, 0 errors.`);
