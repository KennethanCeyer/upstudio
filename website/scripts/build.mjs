import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkHtmlEntities } from "./check-html-entities.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const ssrDir = path.join(rootDir, ".ssr");
const cacheDir = path.join(rootDir, ".cache");
const SITE_URL = "https://upstudio.uplang.dev";
const UPTRANS_RELEASE_URL =
  process.env.UPTRANS_DOWNLOAD_URL ||
  "https://github.com/KennethanCeyer/uptrans/releases/download/v0.3.16/uptrans-linux-x86_64";

function isExecutable(filePath) {
  try {
    fs.accessSync(filePath, process.platform === "win32" ? fs.constants.F_OK : fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

async function resolveBundlerBinary() {
  const isWin = process.platform === "win32";
  const binName = isWin ? "uptrans.exe" : "uptrans";
  const candidates = [
    process.env.UPTRANS_BIN,
    path.join(os.homedir(), ".local", "bin", binName),
    isWin && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "up", "bin", binName) : null,
    path.join(cacheDir, binName),
    isWin ? null : "/usr/local/bin/uptrans",
  ].filter(Boolean);
  for (const c of candidates) {
    if (isExecutable(c)) return c;
  }
  try {
    const found = execFileSync(isWin ? "where" : "which", [binName], { encoding: "utf8" }).split(/\r?\n/)[0].trim();
    if (found && isExecutable(found)) return found;
  } catch {}
  if (process.platform === "linux" && process.arch === "x64") {
    fs.mkdirSync(cacheDir, { recursive: true });
    const target = path.join(cacheDir, "uptrans");
    console.log(`[build] downloading uptrans binary from ${UPTRANS_RELEASE_URL}`);
    const resp = await fetch(UPTRANS_RELEASE_URL, { redirect: "follow" });
    if (!resp.ok) {
      throw new Error(`Failed to download uptrans (${resp.status} ${resp.statusText})`);
    }
    const buf = Buffer.from(await resp.arrayBuffer());
    fs.writeFileSync(target, buf, { mode: 0o755 });
    fs.chmodSync(target, 0o755);
    return target;
  }
  throw new Error("uptrans binary not found. Install uptrans or set UPTRANS_BIN.");
}

function escapeAttr(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function injectSeo(baseHtml, routePath, ssrHtml, meta) {
  const canonical = `${SITE_URL}${routePath === "/" ? "/" : routePath}`;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "UpStudio",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "macOS, Linux, Windows",
    url: canonical,
    description: meta.description,
  });
  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(meta.title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeAttr(meta.description)}" />`);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeAttr(canonical)}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeAttr(meta.title)}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeAttr(meta.description)}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escapeAttr(canonical)}" />`);
  html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`);
  html = html.replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`);
  html = html.replace("<!--SEO_EXTRA-->", `<script type="application/ld+json">${jsonLd}</script>`);
  html = html.replace("<!--SSR_OUTLET-->", ssrHtml);
  return html;
}

async function main() {
  const bundlerBin = await resolveBundlerBinary();
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(`[build] bundling UpStudio website with ${bundlerBin}`);
  execFileSync(
    bundlerBin,
    ["web", "bundle", "src/main.upx", "-o", "dist", "--minify", "--sourcemap", "--html", "index.html", "--public-dir", "public"],
    { cwd: rootDir, stdio: "inherit" }
  );

  console.log(`[build] emitting SSR modules via ${bundlerBin} emit-js`);
  execFileSync(bundlerBin, ["emit-js", "src", "-o", ".ssr"], { cwd: rootDir, stdio: "inherit" });

  const ssrMod = await import(pathToFileURL(path.join(ssrDir, "ssr.js")).href);
  const routes = ssrMod.getPrerenderRoutes();
  const baseHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");

  for (const r of routes) {
    const rendered = ssrMod.renderRoute(r.path);
    const fullHtml = injectSeo(baseHtml, r.path, rendered, r);
    const outFile = r.path === "/" ? path.join(distDir, "index.html") : path.join(distDir, r.path.replace(/^\/+/, ""), "index.html");
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, "utf8");
  }

  const today = new Date().toISOString().slice(0, 10);
  const sitemapUrls = routes
    .map((r) => `  <url>\n    <loc>${SITE_URL}${r.path === "/" ? "/" : r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.path === "/" ? "1.0" : "0.8"}</priority>\n  </url>`)
    .join("\n");
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`, "utf8");
  const entityAudit = checkHtmlEntities(rootDir);
  if (entityAudit.issues.length > 0) {
    for (const iss of entityAudit.issues) console.error("[build][entities] FAIL:", iss);
    process.exit(1);
  }
  console.log(`[build] pre-rendered ${routes.length} SSR/SEO route(s) into dist/ (0 HTML entity issues across ${entityAudit.htmlCount} HTML & ${entityAudit.jsCount} JS files)`);
}

main().catch((err) => {
  console.error("[build] fatal:", err);
  process.exit(1);
});
