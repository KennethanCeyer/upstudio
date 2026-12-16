import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const distDir = path.join(rootDir, "dist");
const UP_EMBLEM_PREFIX = "M80.00 110.20 C75.77 108.92";

const requiredRoutes = [
  "index.html",
  "docs/index.html",
  "docs/architecture/index.html",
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
  "assets/mac_ide_dark.svg",
  "assets/mac_ide_light.svg",
  "assets/mac_debug_dark.svg",
  "assets/mac_profile_dark.svg",
  "assets/mac_viewers_dark.svg",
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
if (homeHtml.includes("box-shadow") || homeHtml.includes("drop-shadow") || homeHtml.includes("text-shadow")) {
  console.error("[verify] forbidden shadow detected in rendered HTML");
  errors += 1;
}

const cssPath = path.join(rootDir, "src/styles/app.css");
const css = fs.readFileSync(cssPath, "utf8");
if (css.includes("box-shadow") || css.includes("drop-shadow") || css.includes("text-shadow")) {
  console.error("[verify] forbidden shadow detected in app.css");
  errors += 1;
}

if (errors > 0) {
  process.exit(1);
}
console.log(`[verify] PASS: ${requiredRoutes.length} routes & assets verified, exact up logo present, 0 shadows, 0 errors.`);
