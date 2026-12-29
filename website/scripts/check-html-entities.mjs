import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAW_ENTITY_RE = /&(amp|lt|gt|quot|apos|nbsp|mdash|ndash|hellip|copy|reg|trade|#[0-9]+|#x[0-9a-fA-F]+);/g;
const DOUBLE_ESCAPED_RE = /&amp;(amp|lt|gt|quot|apos|nbsp|mdash|ndash|hellip|copy|reg|trade|#[0-9]+|#x[0-9a-fA-F]+);/g;

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (predicate(full)) {
      out.push(full);
    }
  }
  return out;
}

function decodeOnce(htmlText) {
  return htmlText
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&#x27;", "'")
    .replaceAll("&apos;", "'");
}

function stripNonVisibleHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
}

export function checkHtmlEntities(websiteRootDir) {
  const srcDir = path.join(websiteRootDir, "src");
  const distDir = path.join(websiteRootDir, "dist");
  const docsDir = path.resolve(websiteRootDir, "..", "docs");
  const issues = [];

  // 1. Source .upx / .js / .jsx files must not contain raw HTML entities
  const srcFiles = walkFiles(srcDir, (f) => /\.(upx|jsx?|tsx?)$/.test(f));
  for (const filePath of srcFiles) {
    const text = fs.readFileSync(filePath, "utf8");
    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i += 1) {
      RAW_ENTITY_RE.lastIndex = 0;
      const m = RAW_ENTITY_RE.exec(lines[i]);
      if (m) {
        issues.push(`source raw entity ${m[0]} in ${path.relative(websiteRootDir, filePath)}:${i + 1}`);
      }
    }
  }

  // 2. Repo docs/*.md must not contain unnecessary raw HTML entities
  if (fs.existsSync(docsDir)) {
    const mdFiles = walkFiles(docsDir, (f) => f.endsWith(".md"));
    for (const filePath of mdFiles) {
      const text = fs.readFileSync(filePath, "utf8");
      const lines = text.split("\n");
      for (let i = 0; i < lines.length; i += 1) {
        RAW_ENTITY_RE.lastIndex = 0;
        const m = RAW_ENTITY_RE.exec(lines[i]);
        if (m) {
          issues.push(`docs raw entity ${m[0]} in ${path.relative(websiteRootDir, filePath)}:${i + 1}`);
        }
      }
    }
  }

  // 3. Built JS bundles (dist/**/*.js) must not contain literal HTML entities
  if (!fs.existsSync(distDir)) {
    issues.push("dist/ directory does not exist (run npm run build first)");
    return { issues, htmlCount: 0, jsCount: 0, srcCount: srcFiles.length };
  }

  const jsFiles = walkFiles(distDir, (f) => f.endsWith(".js"));
  for (const filePath of jsFiles) {
    const text = fs.readFileSync(filePath, "utf8");
    RAW_ENTITY_RE.lastIndex = 0;
    let m;
    while ((m = RAW_ENTITY_RE.exec(text)) !== null) {
      const snippet = text.slice(Math.max(0, m.index - 24), Math.min(text.length, m.index + 32)).replace(/\s+/g, " ");
      issues.push(`JS bundle literal entity ${m[0]} in ${path.relative(websiteRootDir, filePath)} (...${snippet}...)`);
      if (issues.length >= 25) break;
    }
  }

  // 4. Built HTML pages (dist/**/*.html) must have zero double-escaped or literal visible HTML entities
  const htmlFiles = walkFiles(distDir, (f) => f.endsWith(".html"));
  for (const filePath of htmlFiles) {
    const html = fs.readFileSync(filePath, "utf8");
    DOUBLE_ESCAPED_RE.lastIndex = 0;
    let m;
    while ((m = DOUBLE_ESCAPED_RE.exec(html)) !== null) {
      const snippet = html.slice(Math.max(0, m.index - 24), Math.min(html.length, m.index + 32)).replace(/\s+/g, " ");
      issues.push(`HTML double-escaped entity ${m[0]} in ${path.relative(websiteRootDir, filePath)} (...${snippet}...)`);
      if (issues.length >= 25) break;
    }
    const visibleOnceDecoded = decodeOnce(stripNonVisibleHtml(html));
    RAW_ENTITY_RE.lastIndex = 0;
    const visHit = RAW_ENTITY_RE.exec(visibleOnceDecoded);
    if (visHit) {
      const snippet = visibleOnceDecoded
        .slice(Math.max(0, visHit.index - 24), Math.min(visibleOnceDecoded.length, visHit.index + 32))
        .replace(/\s+/g, " ");
      issues.push(`HTML visible literal entity ${visHit[0]} in ${path.relative(websiteRootDir, filePath)} (...${snippet}...)`);
    }
  }

  return { issues, htmlCount: htmlFiles.length, jsCount: jsFiles.length, srcCount: srcFiles.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const { issues, htmlCount, jsCount, srcCount } = checkHtmlEntities(rootDir);
  if (issues.length > 0) {
    for (const iss of issues) console.error("[entities] FAIL:", iss);
    process.exit(1);
  }
  console.log(`[entities] PASS: ${srcCount} source file(s), ${htmlCount} HTML page(s), and ${jsCount} JS bundle(s) verified with 0 literal or double-escaped HTML entities.`);
}
