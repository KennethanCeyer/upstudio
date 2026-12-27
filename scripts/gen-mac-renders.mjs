#!/usr/bin/env node
/**
 * Generates crisp macOS desktop window renders (static & subtle CSS-animated SVGs)
 * in both Dark (#000000) and Light (#FFFFFF) monochrome themes for docs and website.
 * Strictly adheres to design-style: zero drop shadows, zero emojis, exact `up` logo,
 * Gilroy + Roboto Mono typography, hairline borders.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const UP_PATH =
  "M80.00 110.20 C75.77 108.92 72.14 105.84 69.50 102.33 C69.22 96.58 74.02 91.11 73.79 85.28 C73.58 79.96 70.34 75.10 69.89 69.71 C68.95 72.60 69.64 76.32 70.03 79.40 C50.80 77.66 32.51 68.21 19.53 53.98 C6.89 40.11 -0.33 20.56 2.75 1.82 C7.57 12.27 15.21 21.27 24.47 28.16 C31.84 33.65 41.47 35.33 48.14 41.60 C54.73 47.78 61.34 56.27 71.12 56.25 C75.00 51.69 75.21 43.36 83.89 41.99 C86.36 41.60 90.04 40.38 90.20 44.08 C88.11 43.00 86.67 45.97 85.96 47.56 C84.59 50.59 87.68 56.95 88.88 56.25 C98.66 56.27 105.27 47.78 111.86 41.60 C118.53 35.33 128.16 33.65 135.53 28.16 C144.79 21.27 152.43 12.27 157.25 1.82 C160.33 20.56 153.11 40.11 140.47 53.98 C127.49 68.21 109.20 77.66 89.97 79.40 C90.36 76.32 91.05 72.60 90.11 69.71 C89.66 75.10 86.42 79.96 86.21 85.28 C85.98 91.11 90.78 96.58 90.50 102.33 C87.86 105.84 84.23 108.92 80.00 110.20 Z";

const THEMES = {
  // Canonical UpLight Dark (@kennethanceyer/uplight UPLIGHT_DARK)
  dark: {
    bg: "#0A0C10",
    subtle: "#101217",
    elevated: "#161920",
    active: "#1F242D",
    border: "#1C2028",
    ink: "#F2F5FA",
    sec: "#AAB4C4",
    muted: "#7A8496",
    accent: "#6EB8FF",
    bp: "#F7969B",
    good: "#82E5B4",
    kw: "#6EB8FF",
    type: "#7BE5C2",
    fn: "#7FE5F2",
    str: "#A6E89F",
    num: "#F9C48C",
    prop: "#C5DCFA",
    cmt: "#7D889B",
    op: "#9BA7B8",
    barFill: "#E2E8F2",
    barSoft: "#262D3B",
  },
  // Canonical UpLight Light (@kennethanceyer/uplight UPLIGHT_LIGHT)
  light: {
    bg: "#FFFFFF",
    subtle: "#F3F4F6",
    elevated: "#E8EAEE",
    active: "#DCE0E6",
    border: "#DFE2E7",
    ink: "#0E131B",
    sec: "#3D4858",
    muted: "#596577",
    accent: "#1864CF",
    bp: "#BE3445",
    good: "#13734A",
    kw: "#1864CF",
    type: "#0A7568",
    fn: "#07718A",
    str: "#1E753E",
    num: "#B04E18",
    prop: "#2858AD",
    cmt: "#5A6678",
    op: "#4B5768",
    barFill: "#0E131B",
    barSoft: "#DFE2E7",
  },
};

function macShell(themeName, title, bodySvg) {
  const t = THEMES[themeName];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 680" width="1120" height="680" role="img" aria-label="${title}">
  <style>
    .sans { font-family: 'Gilroy', -apple-system, BlinkMacSystemFont, sans-serif; }
    .mono { font-family: 'Roboto Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-feature-settings: "tnum"; }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @keyframes pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
    @keyframes scan { 0% { width: 120px; } 50% { width: 220px; } 100% { width: 120px; } }
    .caret { animation: blink 1.1s steps(1, end) infinite; }
    .live { animation: pulse 2.2s ease-in-out infinite; }
  </style>
  <!-- macOS Native Window Frame (flat, zero drop shadows) -->
  <rect x="0.5" y="0.5" width="1119" height="679" rx="12" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
  <!-- macOS Titlebar -->
  <path d="M1 12 A11 11 0 0 1 12 1 H1108 A11 11 0 0 1 1119 12 V38 H1 Z" fill="${t.subtle}"/>
  <line x1="1" y1="38.5" x2="1119" y2="38.5" stroke="${t.border}" stroke-width="1"/>
  <!-- macOS monochrome traffic lights -->
  <circle cx="22" cy="19.5" r="5.5" fill="none" stroke="${t.muted}" stroke-width="1.2"/>
  <circle cx="40" cy="19.5" r="5.5" fill="none" stroke="${t.muted}" stroke-width="1.2"/>
  <circle cx="58" cy="19.5" r="5.5" fill="none" stroke="${t.muted}" stroke-width="1.2"/>
  <!-- Exact up logo + title -->
  <g transform="translate(82 12) scale(0.135)">
    <path fill="${t.ink}" d="${UP_PATH}"/>
  </g>
  <text x="112" y="23.5" class="sans" font-size="12.5" font-weight="600" fill="${t.ink}">UpStudio</text>
  <text x="176" y="23.5" class="mono" font-size="11.5" fill="${t.sec}">${title}</text>
  <!-- Top right action strip -->
  <rect x="920" y="9" width="56" height="20" rx="4" fill="${t.active}"/>
  <text x="948" y="22.5" class="mono" font-size="10.5" fill="${t.ink}" text-anchor="middle">Build</text>
  <rect x="984" y="9" width="56" height="20" rx="4" fill="none" stroke="${t.border}"/>
  <text x="1012" y="22.5" class="mono" font-size="10.5" fill="${t.sec}" text-anchor="middle">Debug</text>
  <rect x="1048" y="9" width="58" height="20" rx="4" fill="none" stroke="${t.border}"/>
  <text x="1077" y="22.5" class="mono" font-size="10.5" fill="${t.sec}" text-anchor="middle">Profile</text>
${bodySvg(t)}
  <!-- Status bar -->
  <line x1="1" y1="654.5" x2="1119" y2="654.5" stroke="${t.border}" stroke-width="1"/>
  <path d="M1 655 H1119 V668 A11 11 0 0 1 1108 679 H12 A11 11 0 0 1 1 668 Z" fill="${t.subtle}"/>
  <circle cx="18" cy="667" r="3" fill="${t.ink}" class="live"/>
  <text x="28" y="670.5" class="mono" font-size="10.5" fill="${t.sec}">main  up lsp 8.5ms  0 errors  0 warnings  coverage 97.9%</text>
  <text x="1104" y="670.5" class="mono" font-size="10.5" fill="${t.sec}" text-anchor="end">macOS arm64  up 0.5.10  modules: 6  UTF-8</text>
</svg>
`;
}

function ideMainBody(t) {
  return `  <!-- Left Activity Rail -->
  <rect x="1" y="39" width="44" height="615" fill="${t.subtle}"/>
  <line x1="45.5" y1="39" x2="45.5" y2="654" stroke="${t.border}" stroke-width="1"/>
  <rect x="1" y="54" width="2.5" height="24" fill="${t.ink}"/>
  <rect x="13" y="58" width="18" height="16" rx="2" fill="none" stroke="${t.ink}" stroke-width="1.4"/>
  <circle cx="22" cy="108" r="7" fill="none" stroke="${t.sec}" stroke-width="1.4"/>
  <line x1="27" y1="113" x2="31" y2="117" stroke="${t.sec}" stroke-width="1.4"/>
  <path d="M16 146 V164 M28 152 V164 M16 155 C16 150 28 150 28 152" fill="none" stroke="${t.sec}" stroke-width="1.4"/>
  <rect x="14" y="186" width="16" height="16" rx="3" fill="none" stroke="${t.sec}" stroke-width="1.4"/>

  <!-- Project Sidebar -->
  <rect x="46" y="39" width="212" height="615" fill="${t.subtle}"/>
  <line x1="258.5" y1="39" x2="258.5" y2="654" stroke="${t.border}" stroke-width="1"/>
  <text x="60" y="60" class="mono" font-size="10.5" fill="${t.muted}">PROJECT  upstudio</text>
  <text x="60" y="84" class="mono" font-size="11.5" fill="${t.sec}">v src/</text>
  <text x="74" y="106" class="mono" font-size="11.5" fill="${t.sec}">  core/syntax.up</text>
  <rect x="52" y="114" width="200" height="24" rx="4" fill="${t.active}"/>
  <text x="74" y="130" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">  toolchain/lsp_client.up</text>
  <text x="74" y="152" class="mono" font-size="11.5" fill="${t.sec}">  toolchain/debugger.up</text>
  <text x="74" y="174" class="mono" font-size="11.5" fill="${t.sec}">  toolchain/profiler.up</text>
  <text x="74" y="196" class="mono" font-size="11.5" fill="${t.sec}">  extensions/modules.up</text>
  <text x="60" y="222" class="mono" font-size="11.5" fill="${t.sec}">v agent/src/</text>
  <text x="74" y="244" class="mono" font-size="11.5" fill="${t.sec}">  harness.up</text>
  <text x="74" y="266" class="mono" font-size="11.5" fill="${t.sec}">  loop.up</text>
  <text x="74" y="288" class="mono" font-size="11.5" fill="${t.sec}">  provider.up</text>
  <text x="74" y="310" class="mono" font-size="11.5" fill="${t.sec}">  permission.up</text>
  <text x="60" y="338" class="mono" font-size="11.5" fill="${t.muted}">  upkg.toml</text>
  <text x="60" y="360" class="mono" font-size="11.5" fill="${t.muted}">  metrics.csv</text>
  <text x="60" y="382" class="mono" font-size="11.5" fill="${t.muted}">  logo.svg</text>

  <!-- Center Editor Tabs -->
  <rect x="259" y="39" width="560" height="32" fill="${t.subtle}"/>
  <line x1="259" y1="71.5" x2="819" y2="71.5" stroke="${t.border}" stroke-width="1"/>
  <rect x="259" y="39" width="164" height="32" fill="${t.bg}"/>
  <line x1="423.5" y1="39" x2="423.5" y2="71" stroke="${t.border}" stroke-width="1"/>
  <text x="274" y="59" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">lsp_client.up</text>
  <text x="438" y="59" class="mono" font-size="11.5" fill="${t.sec}">harness.up</text>
  <text x="536" y="59" class="mono" font-size="11.5" fill="${t.sec}">metrics.csv</text>

  <!-- Editor Code Canvas with Breakpoint Gutter -->
  <rect x="259" y="72" width="560" height="414" fill="${t.bg}"/>
  <rect x="259" y="198" width="560" height="22" fill="${t.elevated}"/>
  <circle cx="272" cy="209" r="4.5" fill="${t.bp}"/>
  <text x="304" y="102" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">12</text>
  <text x="304" y="124" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">13</text>
  <text x="304" y="146" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">14</text>
  <text x="304" y="168" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">15</text>
  <text x="304" y="190" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">16</text>
  <text x="304" y="212" class="mono" font-size="11.5" fill="${t.ink}" text-anchor="end">17</text>
  <text x="304" y="234" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">18</text>
  <text x="304" y="256" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">19</text>
  <text x="304" y="278" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">20</text>
  <text x="304" y="300" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">21</text>
  <text x="304" y="322" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">22</text>
  <text x="304" y="344" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">23</text>

  <text x="320" y="102" class="mono" font-size="12" fill="${t.cmt}"># Real JSON-RPC 2.0 handshake with up lsp</text>
  <text x="320" y="124" class="mono" font-size="12" fill="${t.ink}"><tspan font-weight="600" fill="${t.kw}">func</tspan> <tspan fill="${t.fn}">probeLiveServer</tspan>(rootDir: <tspan fill="${t.type}">str</tspan>, filePath: <tspan fill="${t.type}">str</tspan>) <tspan fill="${t.op}">-&gt;</tspan> <tspan fill="${t.type}">List&lt;str&gt;</tspan> {</text>
  <text x="320" y="146" class="mono" font-size="12" fill="${t.ink}">    t0 <tspan fill="${t.op}">=</tspan> time.<tspan fill="${t.fn}">nowUs</tspan>()</text>
  <text x="320" y="168" class="mono" font-size="12" fill="${t.ink}">    uri <tspan fill="${t.op}">=</tspan> <tspan fill="${t.str}">"file://"</tspan> <tspan fill="${t.op}">+</tspan> filePath</text>
  <text x="320" y="190" class="mono" font-size="12" fill="${t.ink}">    stream <tspan fill="${t.op}">=</tspan> <tspan fill="${t.kw}">this</tspan>.<tspan fill="${t.fn}">buildInitializeReq</tspan>(uri) <tspan fill="${t.op}">+</tspan> <tspan fill="${t.kw}">this</tspan>.<tspan fill="${t.fn}">buildHoverReq</tspan>(uri, <tspan fill="${t.num}">0</tspan>, <tspan fill="${t.num}">0</tspan>)</text>
  <text x="320" y="212" class="mono" font-size="12" fill="${t.ink}">    raw <tspan fill="${t.op}">=</tspan> process.<tspan fill="${t.fn}">capture</tspan>(<tspan fill="${t.kw}">this</tspan>.<tspan fill="${t.prop}">serverCmd</tspan> <tspan fill="${t.op}">+</tspan> <tspan fill="${t.str}">" &lt; '"</tspan> <tspan fill="${t.op}">+</tspan> tmpIn <tspan fill="${t.op}">+</tspan> <tspan fill="${t.str}">"'"</tspan>)</text>
  <rect x="752" y="200" width="1.8" height="15" fill="${t.accent}" class="caret"/>
  <text x="320" y="234" class="mono" font-size="12" fill="${t.ink}">    <tspan fill="${t.kw}">this</tspan>.<tspan fill="${t.prop}">lastLatencyUs</tspan> <tspan fill="${t.op}">=</tspan> <tspan fill="${t.fn}">max</tspan>(<tspan fill="${t.num}">1</tspan>, time.<tspan fill="${t.fn}">nowUs</tspan>() <tspan fill="${t.op}">-</tspan> t0)</text>
  <text x="320" y="256" class="mono" font-size="12" fill="${t.ink}">    msgs <tspan fill="${t.op}">=</tspan> <tspan fill="${t.fn}">lspUnframeResponses</tspan>(raw)</text>
  <text x="320" y="278" class="mono" font-size="12" fill="${t.ink}">    <tspan font-weight="600" fill="${t.kw}">if</tspan> <tspan fill="${t.fn}">len</tspan>(msgs) <tspan fill="${t.op}">&gt;</tspan> <tspan fill="${t.num}">0</tspan> { <tspan fill="${t.kw}">this</tspan>.<tspan fill="${t.prop}">initialized</tspan> <tspan fill="${t.op}">=</tspan> <tspan fill="${t.num}">true</tspan> }</text>
  <text x="320" y="300" class="mono" font-size="12" fill="${t.ink}">    <tspan fill="${t.kw}">this</tspan>.<tspan fill="${t.fn}">parseDiagnosticsFromMessages</tspan>(filePath, msgs)</text>
  <text x="320" y="322" class="mono" font-size="12" fill="${t.ink}">    <tspan font-weight="600" fill="${t.kw}">return</tspan> msgs</text>
  <text x="320" y="344" class="mono" font-size="12" fill="${t.ink}">}</text>

  <!-- Inline LSP Hover Card (flat, hairline) -->
  <rect x="336" y="366" width="388" height="84" rx="6" fill="${t.subtle}" stroke="${t.border}" stroke-width="1"/>
  <text x="350" y="388" class="mono" font-size="11" font-weight="600" fill="${t.ink}">up lsp  hover</text>
  <text x="708" y="388" class="mono" font-size="10.5" fill="${t.muted}" text-anchor="end">8.5 ms</text>
  <line x1="350" y1="398" x2="710" y2="398" stroke="${t.border}" stroke-width="1"/>
  <text x="350" y="418" class="mono" font-size="11.5" fill="${t.ink}">func probeLiveServer(rootDir: str, filePath: str) -&gt; List&lt;str&gt;</text>
  <text x="350" y="438" class="sans" font-size="11" fill="${t.sec}">Zero-copy JSON-RPC 2.0 roundtrip with live up type &amp; borrow diagnostics.</text>

  <!-- Bottom Dock: Debug / Profile / Problems -->
  <line x1="259" y1="486.5" x2="819" y2="486.5" stroke="${t.border}" stroke-width="1"/>
  <rect x="259" y="487" width="560" height="167" fill="${t.subtle}"/>
  <text x="274" y="508" class="mono" font-size="11" font-weight="600" fill="${t.ink}">DEBUG (udb)</text>
  <text x="372" y="508" class="mono" font-size="11" fill="${t.muted}">PROFILE</text>
  <text x="444" y="508" class="mono" font-size="11" fill="${t.muted}">PROBLEMS (0)</text>
  <text x="556" y="508" class="mono" font-size="11" fill="${t.muted}">TERMINAL</text>
  <line x1="259" y1="518.5" x2="819" y2="518.5" stroke="${t.border}" stroke-width="1"/>
  <text x="274" y="540" class="mono" font-size="11.5" fill="${t.ink}">[Breakpoint 1 (hits=1)] probeLiveServer() at lsp_client.up:17</text>
  <text x="274" y="562" class="mono" font-size="11.5" fill="${t.sec}">#0  probeLiveServer()  lsp_client.up:17   [mem: 0 obj (+0), leak: 0]</text>
  <text x="274" y="584" class="mono" font-size="11.5" fill="${t.sec}">#1  main()             main.up:96</text>
  <text x="274" y="610" class="mono" font-size="11.5" fill="${t.muted}">locals: uri="file:///workspace/upstudio/src/main.up"  t0=1797438920144</text>
  <text x="274" y="632" class="mono" font-size="11.5" fill="${t.sec}">udb&gt; continue</text>

  <!-- Right Dock: Migrated OpenCode Agent Harness -->
  <line x1="819.5" y1="39" x2="819.5" y2="654" stroke="${t.border}" stroke-width="1"/>
  <rect x="820" y="39" width="299" height="615" fill="${t.subtle}"/>
  <text x="836" y="62" class="sans" font-size="12.5" font-weight="600" fill="${t.ink}">Agent Harness</text>
  <text x="1104" y="62" class="mono" font-size="10.5" fill="${t.muted}" text-anchor="end">build</text>
  <line x1="820" y1="74.5" x2="1119" y2="74.5" stroke="${t.border}" stroke-width="1"/>
  <text x="836" y="96" class="mono" font-size="10.5" fill="${t.muted}">MODEL  gemini-4.0-neon</text>
  <rect x="836" y="110" width="268" height="58" rx="6" fill="${t.elevated}"/>
  <text x="848" y="130" class="sans" font-size="11.5" fill="${t.ink}">Optimize lspUnframeResponses for</text>
  <text x="848" y="148" class="sans" font-size="11.5" fill="${t.ink}">both CRLF and LF headers and test.</text>
  <text x="836" y="194" class="mono" font-size="10.5" fill="${t.sec}">TOOL  read   src/toolchain/lsp_client.up</text>
  <text x="836" y="216" class="mono" font-size="10.5" fill="${t.sec}">TOOL  edit   lspUnframeResponses (+12/-3)</text>
  <text x="836" y="238" class="mono" font-size="10.5" fill="${t.sec}">TOOL  lsp_check   0 errors</text>
  <text x="836" y="260" class="mono" font-size="10.5" fill="${t.sec}">TOOL  bash   up test --coverage</text>
  <rect x="836" y="280" width="268" height="92" rx="6" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
  <text x="848" y="302" class="sans" font-size="11.5" font-weight="600" fill="${t.ink}">Completed in 2 steps</text>
  <text x="848" y="324" class="mono" font-size="11" fill="${t.sec}">coverage: 97.9% (&gt;= 95.0%)</text>
  <text x="848" y="344" class="mono" font-size="11" fill="${t.sec}">lsp latency: 8.5 ms</text>
  <text x="848" y="362" class="mono" font-size="11" fill="${t.muted}">snapshot: 1 file  revert ready</text>
  <!-- Agent Input -->
  <rect x="836" y="596" width="268" height="42" rx="6" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
  <text x="848" y="621" class="sans" font-size="11.5" fill="${t.muted}">Ask build / plan / debug agent...</text>`;
}

function debugBody(t) {
  return `  <rect x="1" y="39" width="1118" height="615" fill="${t.bg}"/>
  <rect x="24" y="62" width="520" height="568" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="42" y="88" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">BREAKPOINTS &amp; SOURCE  fib_bench.up</text>
  <line x1="24" y1="100" x2="544" y2="100" stroke="${t.border}"/>
  <rect x="25" y="176" width="518" height="24" fill="${t.active}"/>
  <circle cx="42" cy="188" r="5" fill="${t.bp}"/>
  <text x="64" y="136" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.muted}">1   </tspan><tspan font-weight="600" fill="${t.kw}">func</tspan> <tspan fill="${t.fn}">fib</tspan>(n: <tspan fill="${t.type}">int</tspan>) <tspan fill="${t.op}">-&gt;</tspan> <tspan fill="${t.type}">int</tspan> {</text>
  <text x="64" y="162" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.muted}">2   </tspan>    <tspan font-weight="600" fill="${t.kw}">if</tspan> n <tspan fill="${t.op}">&lt;=</tspan> <tspan fill="${t.num}">1</tspan> { <tspan font-weight="600" fill="${t.kw}">return</tspan> n }</text>
  <text x="64" y="192" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.ink}">3   </tspan>    <tspan font-weight="600" fill="${t.kw}">return</tspan> <tspan fill="${t.fn}">fib</tspan>(n <tspan fill="${t.op}">-</tspan> <tspan fill="${t.num}">1</tspan>) <tspan fill="${t.op}">+</tspan> <tspan fill="${t.fn}">fib</tspan>(n <tspan fill="${t.op}">-</tspan> <tspan fill="${t.num}">2</tspan>)</text>
  <text x="64" y="220" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.muted}">4   </tspan>}</text>
  <text x="64" y="256" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.muted}">6   </tspan><tspan font-weight="600" fill="${t.kw}">func</tspan> <tspan fill="${t.fn}">main</tspan>() {</text>
  <circle cx="42" cy="280" r="5" fill="${t.bp}"/>
  <text x="64" y="284" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.muted}">7   </tspan>    ans <tspan fill="${t.op}">=</tspan> <tspan fill="${t.fn}">fib</tspan>(<tspan fill="${t.num}">10</tspan>)   <tspan fill="${t.cmt}"># if n == 10</tspan></text>
  <text x="64" y="312" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.muted}">8   </tspan>    <tspan fill="${t.fn}">print</tspan>(<tspan fill="${t.str}">"fib(10) ="</tspan>, ans)</text>
  <text x="64" y="340" class="mono" font-size="12" fill="${t.ink}"><tspan fill="${t.muted}">9   </tspan>}</text>

  <rect x="568" y="62" width="528" height="270" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="586" y="88" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">CALL STACK &amp; MEMORY SCOPE (udb native)</text>
  <line x1="568" y1="100" x2="1096" y2="100" stroke="${t.border}"/>
  <text x="586" y="128" class="mono" font-size="12" font-weight="600" fill="${t.ink}">#0  fib(n=10)   fib_bench.up:3</text>
  <text x="586" y="156" class="mono" font-size="12" fill="${t.sec}">#1  main()      fib_bench.up:7</text>
  <line x1="586" y1="180" x2="1078" y2="180" stroke="${t.border}"/>
  <text x="586" y="206" class="mono" font-size="11.5" fill="${t.sec}">LIVE HEAP OBJECTS    0 obj (+0)</text>
  <text x="586" y="232" class="mono" font-size="11.5" fill="${t.sec}">LIVE STRINGS         0 str (+0)</text>
  <text x="586" y="258" class="mono" font-size="11.5" fill="${t.sec}">BREAKPOINT HITS      1 / conditional ok</text>
  <text x="586" y="284" class="mono" font-size="11.5" fill="${t.ink}">STEP ACTIONS         Step Over (F8)  Into (F7)  Out  Continue</text>

  <rect x="568" y="352" width="528" height="278" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="586" y="378" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">WATCHES &amp; LOCALS</text>
  <line x1="568" y1="390" x2="1096" y2="390" stroke="${t.border}"/>
  <text x="586" y="420" class="mono" font-size="12" fill="${t.ink}">n           int   10</text>
  <text x="586" y="448" class="mono" font-size="12" fill="${t.sec}">n - 1       int   9</text>
  <text x="586" y="476" class="mono" font-size="12" fill="${t.sec}">ans         int   55 (resolved on continue)</text>
  <text x="586" y="514" class="mono" font-size="11.5" fill="${t.muted}">Engine: up debug --native (LLVM -g instrumentation)</text>
  <text x="586" y="538" class="mono" font-size="11.5" fill="${t.muted}">VM Fallback: up debug --vm (upx bytecode debugger)</text>`;
}

function profileBody(t) {
  return `  <rect x="1" y="39" width="1118" height="615" fill="${t.bg}"/>
  <text x="28" y="76" class="sans" font-size="16" font-weight="600" fill="${t.ink}">Profiler &amp; Call-Tree Flamegraph</text>
  <text x="28" y="98" class="mono" font-size="11.5" fill="${t.sec}">up profile run --runs 5 --warmup 1  |  target=macos-arm64  |  -O3  |  leak=0</text>

  <!-- Summary KPI Row -->
  <rect x="28" y="118" width="250" height="78" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="44" y="144" class="mono" font-size="10.5" fill="${t.muted}">MEDIAN LATENCY</text>
  <text x="44" y="176" class="mono" font-size="24" font-weight="600" fill="${t.ink}">2.30 ms</text>

  <rect x="298" y="118" width="250" height="78" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="314" y="144" class="mono" font-size="10.5" fill="${t.muted}">P95 LATENCY</text>
  <text x="314" y="176" class="mono" font-size="24" font-weight="600" fill="${t.ink}">2.44 ms</text>

  <rect x="568" y="118" width="250" height="78" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="584" y="144" class="mono" font-size="10.5" fill="${t.muted}">PEAK RSS</text>
  <text x="584" y="176" class="mono" font-size="24" font-weight="600" fill="${t.ink}">1.45 MB</text>

  <rect x="838" y="118" width="254" height="78" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="854" y="144" class="mono" font-size="10.5" fill="${t.muted}">IDE COLD START</text>
  <text x="854" y="176" class="mono" font-size="24" font-weight="600" fill="${t.ink}">8.2 ms</text>

  <!-- Monochrome Flamegraph -->
  <rect x="28" y="216" width="1064" height="224" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="44" y="242" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">FLAMEGRAPH  (up trace calltree)</text>
  <rect x="44" y="262" width="1032" height="30" rx="4" fill="${t.active}"/>
  <text x="56" y="281" class="mono" font-size="11.5" fill="${t.ink}">main()  100.0%  (2.34 ms)</text>

  <rect x="44" y="300" width="640" height="30" rx="4" fill="${t.elevated}" stroke="${t.border}"/>
  <text x="56" y="319" class="mono" font-size="11.5" fill="${t.ink}">tokenizeLine()  62.1%  (1.45 ms)</text>
  <rect x="692" y="300" width="384" height="30" rx="4" fill="${t.elevated}" stroke="${t.border}"/>
  <text x="704" y="319" class="mono" font-size="11.5" fill="${t.sec}">lspUnframeResponses()  37.9%  (0.89 ms)</text>

  <rect x="44" y="338" width="390" height="30" rx="4" fill="${t.bg}" stroke="${t.border}"/>
  <text x="56" y="357" class="mono" font-size="11" fill="${t.sec}">readN() zero-copy scan  38.0%</text>
  <rect x="442" y="338" width="242" height="30" rx="4" fill="${t.bg}" stroke="${t.border}"/>
  <text x="454" y="357" class="mono" font-size="11" fill="${t.sec}">keyword lookup  24.1%</text>
  <rect x="692" y="338" width="220" height="30" rx="4" fill="${t.bg}" stroke="${t.border}"/>
  <text x="704" y="357" class="mono" font-size="11" fill="${t.sec}">json.parse()  21.4%</text>

  <rect x="44" y="388" width="260" height="8" rx="4" fill="${t.barSoft}"/>
  <rect x="44" y="388" width="170" height="8" rx="4" fill="${t.barFill}"/>
  <text x="320" y="396" class="mono" font-size="11" fill="${t.sec}">vs baseline v0.1.0: -14.2% faster (no regression)</text>

  <!-- IDE Speed Comparison (measured by benchmarks/run_benchmarks.up) -->
  <rect x="28" y="460" width="1064" height="170" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="44" y="486" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">MEASURED LSP ROUNDTRIP &amp; FOOTPRINT (benchmarks/run_benchmarks.up)</text>
  <text x="44" y="518" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">UpStudio (-O3)</text>
  <rect x="260" y="506" width="60" height="14" rx="3" fill="${t.barFill}"/>
  <text x="330" y="518" class="mono" font-size="11.5" fill="${t.ink}">70.7 ms LSP   |   2.52 MB binary   |   26.2 MB Peak RSS</text>

  <text x="44" y="556" class="mono" font-size="11.5" fill="${t.sec}">Neovim v0.13.0</text>
  <rect x="260" y="544" width="220" height="14" rx="3" fill="${t.barSoft}"/>
  <text x="492" y="556" class="mono" font-size="11.5" fill="${t.sec}">389.9 ms LSP   |   35.8 MB install   |   22.1 MB Peak RSS</text>

  <text x="44" y="594" class="mono" font-size="11.5" fill="${t.sec}">VS Code 1.151.0</text>
  <rect x="260" y="582" width="420" height="14" rx="3" fill="${t.barSoft}"/>
  <text x="692" y="594" class="mono" font-size="11.5" fill="${t.sec}">688.5 ms LSP   |   953.4 MB install   |   101.7 MB Peak RSS</text>`;
}

function viewersBody(t) {
  return `  <rect x="1" y="39" width="1118" height="615" fill="${t.bg}"/>
  <!-- Left Top: Image Viewer -->
  <rect x="24" y="58" width="526" height="280" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="42" y="84" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">IMAGE VIEWER  logo.svg  (SVG 160x112)</text>
  <line x1="24" y1="96" x2="550" y2="96" stroke="${t.border}"/>
  <g transform="translate(206 146) scale(1.0)">
    <path fill="${t.ink}" d="${UP_PATH}"/>
  </g>
  <text x="42" y="320" class="mono" font-size="11" fill="${t.sec}">PNG / JPEG / WebP / GIF / SVG   Zoom 100%   Exact binary header parser</text>

  <!-- Right Top: JSON Tree Viewer -->
  <rect x="570" y="58" width="526" height="280" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="588" y="84" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">JSON VIEWER  extension.json  ($.capabilities.0)</text>
  <line x1="570" y1="96" x2="1096" y2="96" stroke="${t.border}"/>
  <text x="588" y="126" class="mono" font-size="12" fill="${t.ink}">{</text>
  <text x="588" y="150" class="mono" font-size="12" fill="${t.ink}">  <tspan fill="${t.prop}">"id"</tspan><tspan fill="${t.op}">:</tspan> <tspan fill="${t.str}">"upstudio.up-fmt"</tspan>,</text>
  <text x="588" y="174" class="mono" font-size="12" fill="${t.ink}">  <tspan fill="${t.prop}">"version"</tspan><tspan fill="${t.op}">:</tspan> <tspan fill="${t.str}">"0.1.0"</tspan>,</text>
  <text x="588" y="198" class="mono" font-size="12" fill="${t.ink}">  <tspan fill="${t.prop}">"hooks"</tspan><tspan fill="${t.op}">:</tspan> [<tspan fill="${t.str}">"onSave"</tspan>, <tspan fill="${t.str}">"onCommand"</tspan>],</text>
  <text x="588" y="222" class="mono" font-size="12" fill="${t.ink}">  <tspan fill="${t.prop}">"capabilities"</tspan><tspan fill="${t.op}">:</tspan> [<tspan fill="${t.str}">"editor.read"</tspan>, <tspan fill="${t.str}">"editor.write"</tspan>]</text>
  <text x="588" y="246" class="mono" font-size="12" fill="${t.ink}">}</text>
  <text x="588" y="320" class="mono" font-size="11" fill="${t.muted}">Valid JSON  4 keys  JSONPath query: "editor.read"</text>

  <!-- Bottom: CSV Grid & Multi-Language Bar -->
  <rect x="24" y="356" width="1072" height="276" rx="8" fill="${t.subtle}" stroke="${t.border}"/>
  <text x="42" y="382" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">CSV VIEWER  benchmarks.csv  (RFC 4180 Grid + Numeric Column Stats)</text>
  <line x1="24" y1="394" x2="1096" y2="394" stroke="${t.border}"/>
  <rect x="42" y="408" width="1036" height="28" rx="4" fill="${t.active}"/>
  <text x="56" y="426" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">language</text>
  <text x="260" y="426" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">cold_start_ms</text>
  <text x="480" y="426" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">lsp_roundtrip_ms</text>
  <text x="720" y="426" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">coverage_pct</text>
  <text x="920" y="426" class="mono" font-size="11.5" font-weight="600" fill="${t.ink}">status</text>

  <text x="56" y="460" class="mono" font-size="11.5" fill="${t.ink}">up (UpStudio)</text>
  <text x="260" y="460" class="mono" font-size="11.5" fill="${t.ink}">8.20</text>
  <text x="480" y="460" class="mono" font-size="11.5" fill="${t.ink}">8.57</text>
  <text x="720" y="460" class="mono" font-size="11.5" fill="${t.ink}">97.90</text>
  <text x="920" y="460" class="mono" font-size="11.5" fill="${t.ink}">verified</text>

  <text x="56" y="488" class="mono" font-size="11.5" fill="${t.sec}">upx (VM)</text>
  <text x="260" y="488" class="mono" font-size="11.5" fill="${t.sec}">11.40</text>
  <text x="480" y="488" class="mono" font-size="11.5" fill="${t.sec}">9.10</text>
  <text x="720" y="488" class="mono" font-size="11.5" fill="${t.sec}">96.40</text>
  <text x="920" y="488" class="mono" font-size="11.5" fill="${t.sec}">verified</text>

  <text x="56" y="516" class="mono" font-size="11.5" fill="${t.sec}">rust / go / py / ts</text>
  <text x="260" y="516" class="mono" font-size="11.5" fill="${t.sec}">12.00</text>
  <text x="480" y="516" class="mono" font-size="11.5" fill="${t.sec}">14.20</text>
  <text x="720" y="516" class="mono" font-size="11.5" fill="${t.sec}">95.00</text>
  <text x="920" y="516" class="mono" font-size="11.5" fill="${t.sec}">syntax ready</text>

  <line x1="42" y1="544" x2="1078" y2="544" stroke="${t.border}"/>
  <text x="42" y="572" class="mono" font-size="11" fill="${t.sec}">STATS: cold_start_ms avg=10.53  |  coverage_pct avg=96.43  |  21 languages highlighted</text>
  <text x="42" y="600" class="mono" font-size="11" fill="${t.muted}">up, upx, rust, go, python, ts, js, c, cpp, swift, zig, sql, yaml, toml, html, css, md, json, csv, sh, text</text>`;
}

const renders = [
  ["mac_ide_dark.svg", macShell("dark", "upstudio  ~/repos/upstudio", ideMainBody)],
  ["mac_ide_light.svg", macShell("light", "upstudio  ~/repos/upstudio", ideMainBody)],
  ["mac_debug_dark.svg", macShell("dark", "Debugger  udb native", debugBody)],
  ["mac_debug_light.svg", macShell("light", "Debugger  udb native", debugBody)],
  ["mac_profile_dark.svg", macShell("dark", "Profiler & Flamegraph", profileBody)],
  ["mac_profile_light.svg", macShell("light", "Profiler & Flamegraph", profileBody)],
  ["mac_viewers_dark.svg", macShell("dark", "Multi-Format Viewers", viewersBody)],
  ["mac_viewers_light.svg", macShell("light", "Multi-Format Viewers", viewersBody)],
];

for (const [name, svg] of renders) {
  for (const dir of ["docs/assets", "website/public/assets"]) {
    const out = path.join(repoRoot, dir, name);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, svg, "utf8");
  }
  console.log("[renders] wrote", name);
}
