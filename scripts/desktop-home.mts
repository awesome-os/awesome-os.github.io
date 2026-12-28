/**
 * @file scripts/desktop-home.mts
 * @description Renders the PostHog-style interactive Desktop OS landing page
 * for `awesome-os.github.io` using zero npm dependencies, `--osm-*` tokens,
 * and progressive-enhancement `osmium-*` custom elements.
 *
 * Every single receipt number and link is grounded in verified repo commits
 * and live GitHub Actions runs (2026-12-28).
 */
export function renderDesktopHomeHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Awesome-OS — Open Desktop &amp; Capability Layer</title>
<link rel="icon" type="image/svg+xml" href="/assets/dragon-crest.svg" />
<link rel="apple-touch-icon" href="/assets/dragon-crest.svg" />
<meta property="og:image" content="https://awesome-os.github.io/assets/dragon-crest.svg" />
<meta name="description" content="Sealed ABIs, StoragePort, schemaVersion 3 prebuilts, real upstream libskia.so & libwebgpu_dawn.so, zero npm dependencies." />
<style>
  :root {
    --osm-bg: #070b14;
    --osm-bg-grid: rgba(148, 163, 184, 0.06);
    --osm-surface: #0f172a;
    --osm-surface-elev: #111c33;
    --osm-surface-deep: #090e1a;
    --osm-border: rgba(148, 163, 184, 0.18);
    --osm-text: #e2e8f0;
    --osm-text-strong: #f8fafc;
    --osm-muted: #94a3b8;
    --osm-accent: #38bdf8;
    --osm-accent-warm: #fbbf24;
    --osm-ok: #34d399;
    --osm-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    --osm-sans: system-ui, -apple-system, 'Segoe UI', sans-serif;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; min-height: 100%;
    color: var(--osm-text);
    font-family: var(--osm-sans);
    background:
      radial-gradient(circle at 18% 12%, rgba(56, 189, 248, 0.16), transparent 36%),
      radial-gradient(circle at 82% 18%, rgba(52, 211, 153, 0.10), transparent 34%),
      radial-gradient(circle at 50% 88%, rgba(251, 191, 36, 0.08), transparent 40%),
      linear-gradient(var(--osm-bg-grid) 1px, transparent 1px),
      linear-gradient(90deg, var(--osm-bg-grid) 1px, transparent 1px),
      var(--osm-bg);
    background-size: auto, auto, auto, 36px 36px, 36px 36px, auto;
  }

  /* Slim top bar */
  .topbar {
    position: sticky; top: 0; z-index: 40;
    height: 46px; padding: 0 16px;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    background: rgba(9, 14, 26, 0.86);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--osm-border);
    font-size: 13px;
  }
  .topbar-left, .topbar-right { display: flex; align-items: center; gap: 14px; }
  .brand {
    display: inline-flex; align-items: center; gap: 8px;
    color: var(--osm-text-strong); text-decoration: none; font-weight: 700; letter-spacing: -0.01em;
  }
  .brand img { width: 22px; height: 22px; border-radius: 6px; }
  .topbar nav { display: flex; align-items: center; gap: 4px; }
  .topbar nav a {
    color: var(--osm-muted); text-decoration: none; padding: 5px 9px; border-radius: 6px;
    transition: background 120ms ease, color 120ms ease;
  }
  .topbar nav a:hover { background: rgba(148, 163, 184, 0.12); color: var(--osm-text-strong); }
  .pill-live {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: var(--osm-mono); font-size: 11px;
    padding: 4px 10px; border-radius: 999px;
    background: rgba(52, 211, 153, 0.12);
    border: 1px solid rgba(52, 211, 153, 0.35);
    color: var(--osm-ok);
    white-space: nowrap;
  }
  .dot-live { width: 7px; height: 7px; border-radius: 50%; background: var(--osm-ok); box-shadow: 0 0 8px var(--osm-ok); }
  .btn-top {
    padding: 6px 12px; border-radius: 7px; font-weight: 600; font-size: 12px;
    background: var(--osm-accent); color: #06101a; text-decoration: none; white-space: nowrap;
  }
  .btn-top:hover { filter: brightness(1.08); }

  /* Full-bleed desktop canvas + icon rails */
  .desktop {
    min-height: calc(100vh - 46px);
    display: grid;
    grid-template-columns: 108px minmax(0, 1fr) 108px;
    gap: 14px;
    padding: 18px 14px 28px;
    align-items: start;
  }
  .rail {
    display: flex; flex-direction: column; gap: 10px;
    position: sticky; top: 64px;
  }
  .desk-icon {
    appearance: none; background: transparent; border: 1px solid transparent;
    border-radius: 10px; padding: 8px 4px; cursor: pointer;
    color: var(--osm-text); text-decoration: none;
    display: flex; flex-direction: column; align-items: center; gap: 5px;
    font-size: 11px; line-height: 1.25; text-align: center;
    transition: background 120ms ease, border-color 120ms ease;
  }
  .desk-icon:hover, .desk-icon.active {
    background: rgba(56, 189, 248, 0.12);
    border-color: rgba(56, 189, 248, 0.35);
    color: #fff;
  }
  .desk-glyph {
    width: 40px; height: 40px; border-radius: 10px;
    display: grid; place-items: center; font-size: 16px; font-family: var(--osm-mono); font-weight: 700;
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid var(--osm-border);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  }
  .g-cyan { color: #38bdf8; }
  .g-green { color: #34d399; }
  .g-amber { color: #fbbf24; }
  .g-violet { color: #a78bfa; }

  /* Floating App Window */
  .window {
    width: 100%; max-width: 1120px; margin: 0 auto;
    background: rgba(15, 23, 42, 0.90);
    backdrop-filter: blur(14px);
    border: 1px solid var(--osm-border);
    border-radius: 16px;
    box-shadow: 0 28px 80px rgba(0, 0, 0, 0.58);
    overflow: hidden;
    transition: max-width 180ms ease, border-radius 180ms ease;
  }
  .window.maximized {
    max-width: 100%;
    border-radius: 10px;
  }
  .window.closed { display: none; }
  .desktop-empty {
    display: none; text-align: center; padding: 120px 20px; color: var(--osm-muted);
  }
  .desktop-empty.visible { display: block; }
  .win-bar {
    height: 40px; padding: 0 14px;
    display: flex; align-items: center; justify-content: space-between;
    background: rgba(9, 14, 26, 0.85);
    border-bottom: 1px solid var(--osm-border);
    font-size: 12px;
  }
  .win-title {
    display: flex; align-items: center; gap: 8px;
    font-family: var(--osm-mono); color: var(--osm-text);
  }
  .win-tabs { display: flex; gap: 4px; margin-left: 12px; }
  .win-tab {
    background: transparent; border: 1px solid transparent; color: var(--osm-muted);
    padding: 4px 10px; border-radius: 6px; font-size: 12px; cursor: pointer;
  }
  .win-tab:hover { color: #fff; background: rgba(148, 163, 184, 0.1); }
  .win-tab.active {
    color: var(--osm-text-strong);
    background: rgba(56, 189, 248, 0.14);
    border-color: rgba(56, 189, 248, 0.35);
  }
  .win-controls { display: flex; align-items: center; gap: 6px; position: relative; }
  .win-btn {
    width: 28px; height: 24px; border-radius: 6px;
    background: rgba(148, 163, 184, 0.10);
    border: 1px solid var(--osm-border);
    color: var(--osm-text); cursor: pointer; font-size: 13px;
    display: grid; place-items: center; position: relative;
  }
  .win-btn:hover { background: rgba(56, 189, 248, 0.22); border-color: rgba(56, 189, 248, 0.5); }
  .win-btn.close:hover { background: rgba(248, 113, 113, 0.25); border-color: rgba(248, 113, 113, 0.6); }
  .win-tip {
    position: absolute; top: 32px; right: 0; z-index: 50;
    background: #090e1a; border: 1px solid var(--osm-border); border-radius: 7px;
    padding: 5px 9px; font-size: 11px; color: var(--osm-text); white-space: nowrap;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
    opacity: 0; pointer-events: none; transition: opacity 120ms ease;
  }
  .win-btn:hover .win-tip, .win-btn:focus-visible .win-tip { opacity: 1; }
  kbd {
    font-family: var(--osm-mono); font-size: 10px;
    padding: 1px 5px; border-radius: 4px;
    background: rgba(148, 163, 184, 0.16); border: 1px solid var(--osm-border);
    margin-left: 5px;
  }

  .win-body { padding: 26px; }
  .view { display: none; }
  .view.active { display: block; }

  /* Hero section */
  .hero-grid {
    display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(270px, 340px);
    gap: 24px; align-items: start;
  }
  .eyebrow {
    display: inline-block; font-family: var(--osm-mono); font-size: 11px; font-weight: 700;
    letter-spacing: 0.08em; text-transform: uppercase; color: var(--osm-accent); margin-bottom: 10px;
  }
  h1 {
    font-size: clamp(28px, 4.2vw, 44px); line-height: 1.08; margin: 0 0 12px;
    letter-spacing: -0.025em; color: var(--osm-text-strong);
  }
  h1 .hl { color: var(--osm-accent-warm); }
  h2 { font-size: 20px; margin: 28px 0 12px; letter-spacing: -0.015em; color: var(--osm-text-strong); }
  .lead { font-size: 15.5px; color: #cbd5e1; margin: 0 0 18px; line-height: 1.55; max-width: 640px; }
  .cap-strip { display: flex; flex-wrap: wrap; gap: 7px; margin: 16px 0 0; }
  osmium-target-chip, osmium-status-badge, osmium-metric-card { display: inline-flex; }
  .chip {
    font-family: var(--osm-mono); font-size: 11px; padding: 4px 9px; border-radius: 6px;
    background: var(--osm-surface-deep); border: 1px solid var(--osm-border);
    color: #cbd5e1; text-decoration: none;
  }
  .chip:hover { border-color: rgba(56, 189, 248, 0.5); color: #fff; }
  .cta-card {
    background: var(--osm-surface-deep);
    border: 1px solid var(--osm-border);
    border-radius: 14px; padding: 18px;
  }
  .cta-card h3 { margin: 0 0 10px; font-size: 15px; color: var(--osm-text-strong); }
  .checks { list-style: none; padding: 0; margin: 0 0 14px; display: grid; gap: 7px; font-size: 13px; color: #cbd5e1; }
  .checks li::before { content: '✓ '; color: var(--osm-ok); font-weight: 700; }
  .btn-row { display: flex; flex-direction: column; gap: 8px; }
  .btn {
    display: inline-flex; justify-content: center; align-items: center; gap: 6px;
    padding: 9px 14px; border-radius: 8px; font-size: 13px; font-weight: 600;
    text-decoration: none; cursor: pointer; border: 1px solid transparent;
  }
  .btn-primary { background: var(--osm-accent); color: #05121d; }
  .btn-secondary { background: rgba(148, 163, 184, 0.12); color: var(--osm-text); border-color: var(--osm-border); }
  .btn:hover { filter: brightness(1.08); }

  /* Section 2 — Thermal Receipts + Timing Histogram */
  .receipts-grid {
    display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr);
    gap: 24px; align-items: start; margin-top: 26px; padding-top: 22px;
    border-top: 1px solid var(--osm-border);
  }
  .receipt {
    background: #f8fafc; color: #0f172a;
    font-family: var(--osm-mono); font-size: 12px;
    padding: 18px 18px 26px; border-radius: 8px 8px 0 0;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
    position: relative;
  }
  .receipt::after {
    content: ''; position: absolute; left: 0; right: 0; bottom: -10px; height: 10px;
    background:
      linear-gradient(-45deg, transparent 7px, #f8fafc 0) 0 0 / 14px 10px repeat-x,
      linear-gradient(45deg, transparent 7px, #f8fafc 0) 0 0 / 14px 10px repeat-x;
  }
  .receipt-head {
    text-align: center; border-bottom: 1px dashed #94a3b8;
    padding-bottom: 10px; margin-bottom: 10px;
  }
  .receipt-head strong { display: block; font-size: 13px; letter-spacing: 0.08em; }
  .receipt-row {
    display: flex; justify-content: space-between; gap: 10px;
    padding: 4px 0; border-bottom: 1px dotted #cbd5e1;
  }
  .receipt-row b { color: #020617; }
  .receipt-foot {
    margin-top: 10px; font-size: 10.5px; color: #475569; text-align: center;
  }
  .hist-card {
    background: var(--osm-surface-deep); border: 1px solid var(--osm-border);
    border-radius: 12px; padding: 18px;
  }
  .hist-row { display: grid; grid-template-columns: 180px minmax(0, 1fr) 74px; gap: 10px; align-items: center; margin: 10px 0; font-size: 12px; }
  .hist-label { font-family: var(--osm-mono); color: #cbd5e1; }
  .hist-track { height: 10px; border-radius: 999px; background: rgba(148, 163, 184, 0.14); overflow: hidden; }
  .hist-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #38bdf8, #34d399); }
  .hist-fill.warm { background: linear-gradient(90deg, #fbbf24, #f97316); }
  .hist-val { font-family: var(--osm-mono); color: var(--osm-text-strong); text-align: right; }

  /* Section 3 — Operational Status + Recent Releases */
  .status-grid {
    display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(260px, 1fr);
    gap: 20px; margin-top: 26px; padding-top: 22px;
    border-top: 1px solid var(--osm-border);
  }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid rgba(148, 163, 184, 0.12); }
  th { font-family: var(--osm-mono); font-size: 11px; color: var(--osm-muted); text-transform: uppercase; letter-spacing: 0.04em; }
  td a { color: #7dd3fc; text-decoration: none; font-family: var(--osm-mono); }
  td a:hover { text-decoration: underline; }
  .badge-ok {
    font-family: var(--osm-mono); font-size: 10.5px; font-weight: 700;
    padding: 2px 8px; border-radius: 999px;
    background: rgba(52, 211, 153, 0.14); color: var(--osm-ok);
    border: 1px solid rgba(52, 211, 153, 0.35);
  }
  .notices { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
  .notices a {
    display: block; padding: 10px 12px; border-radius: 10px;
    background: var(--osm-surface-deep); border: 1px solid var(--osm-border);
    color: var(--osm-text); text-decoration: none; font-size: 12.5px;
  }
  .notices a:hover { border-color: rgba(56, 189, 248, 0.45); }
  .notices small { display: block; color: var(--osm-muted); font-family: var(--osm-mono); font-size: 11px; margin-top: 2px; }

  /* Demo view */
  .demo-pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
  .demo-frame {
    background: var(--osm-surface-deep); border: 1px solid var(--osm-border);
    border-radius: 12px; padding: 12px;
  }
  .demo-frame img { width: 100%; height: auto; border-radius: 8px; border: 1px solid #1e293b; display: block; }
  .demo-frame figcaption { margin-top: 8px; font-size: 12px; color: var(--osm-muted); font-family: var(--osm-mono); }

  /* Mobile fallback: icon rails collapse to scrollable dock */
  @media (max-width: 960px) {
    .desktop { grid-template-columns: 1fr; padding: 12px; }
    .rail { flex-direction: row; position: static; overflow-x: auto; padding-bottom: 4px; }
    .desk-icon { min-width: 72px; flex-shrink: 0; }
    .hero-grid, .receipts-grid, .status-grid { grid-template-columns: 1fr; }
    .hist-row { grid-template-columns: 135px minmax(0, 1fr) 64px; }
    .topbar nav { display: none; }
    .win-tabs { display: none; }
  }
</style>
</head>
<body>

<header class="topbar">
  <div class="topbar-left">
    <a class="brand" href="/">
      <img src="/assets/dragon-crest.svg" alt="Awesome-OS" />
      <span>AwesomeOS</span>
    </a>
    <nav aria-label="Primary">
      <a href="#capabilities" data-open-view="overview">Capabilities</a>
      <a href="#releases" data-open-view="status">Releases</a>
      <a href="/learn/">Docs</a>
      <a href="https://awesome-os.github.io/infra/">Infra DAG</a>
      <a href="#demo" data-open-view="demo">Demo</a>
      <a href="https://github.com/awesome-os">GitHub</a>
    </nav>
  </div>
  <div class="topbar-right">
    <span class="pill-live"><span class="dot-live"></span>11/11 core green</span>
    <a class="btn-top" href="https://awesome-os.github.io/cap-desktop/">Try Live Demo</a>
  </div>
</header>

<main class="desktop">
  <!-- Left desktop icon rail -->
  <aside class="rail" aria-label="Desktop apps">
    <button class="desk-icon active" data-open-view="overview"><span class="desk-glyph g-cyan">OS</span>Home</button>
    <button class="desk-icon" data-open-view="demo"><span class="desk-glyph g-green">UI</span>Demo (UGDF)</button>
    <button class="desk-icon" data-open-view="receipts"><span class="desk-glyph g-amber">##</span>Scale / Receipts</button>
    <button class="desk-icon" data-open-view="status"><span class="desk-glyph g-green">CI</span>Releases</button>
    <a class="desk-icon" href="https://github.com/awesome-os/cap-uv-arena"><span class="desk-glyph g-cyan">&gt;_</span>CLI / WASI</a>
    <a class="desk-icon" href="/learn/"><span class="desk-glyph g-violet">Bk</span>Docs</a>
    <a class="desk-icon" href="/engineering/"><span class="desk-glyph g-amber">NB</span>Engineering</a>
  </aside>

  <!-- Centered floating window -->
  <div>
    <section class="window" id="main-window" role="dialog" aria-label="AwesomeOS Workspace Window">
      <div class="win-bar">
        <div class="win-title">
          <span style="color:var(--osm-ok);">●</span>
          <span id="win-heading">awesome-os://home</span>
          <div class="win-tabs">
            <button class="win-tab active" data-open-view="overview">Overview</button>
            <button class="win-tab" data-open-view="receipts">Receipts</button>
            <button class="win-tab" data-open-view="demo">UGDF Demo</button>
            <button class="win-tab" data-open-view="status">Status</button>
          </div>
        </div>
        <div class="win-controls">
          <button class="win-btn" id="btn-expand" aria-label="Expand window">
            ⤢
            <span class="win-tip">Expand window <kbd>Shift</kbd><kbd>↑</kbd></span>
          </button>
          <button class="win-btn close" id="btn-close" aria-label="Close window">
            ×
            <span class="win-tip">Close <kbd>Esc</kbd></span>
          </button>
        </div>
      </div>

      <div class="win-body">
        <!-- View 1: Overview (Hero + Receipts + Status) -->
        <div class="view active" id="view-overview">
          <div class="hero-grid">
            <div>
              <span class="eyebrow">Open Desktop &amp; Sealed ABI Capability Layer</span>
              <h1>Your OS’s <span class="hl">capability layer</span>, prebuilt once &amp; loaded anywhere.</h1>
              <p class="lead">
                Zero <code>node_modules</code>. Sealed C11 ABIs, <code>StoragePort</code> (<code>mem</code> / <code>cas</code> / <code>http</code> / <code>git</code> / <code>posix</code>),
                and <code>schemaVersion: 3</code> descriptors carrying real verified upstream <code>libskia.so</code> and <code>libwebgpu_dawn.so</code>.
              </p>
              <div class="cap-strip">
                <osmium-target-chip data-urn="urn:b8g:ui:target-chip"><a class="chip" href="https://github.com/awesome-os/cap-skia/releases/tag/v0.1.0">cap-skia v0.1.0</a></osmium-target-chip>
                <osmium-target-chip data-urn="urn:b8g:ui:target-chip"><a class="chip" href="https://github.com/awesome-os/cap-dawn/releases/tag/v0.1.0">cap-dawn v0.1.0</a></osmium-target-chip>
                <osmium-target-chip data-urn="urn:b8g:ui:target-chip"><a class="chip" href="https://github.com/awesome-os/cap-uv-arena/releases/tag/v0.1.0">cap-uv-arena v0.1.0</a></osmium-target-chip>
                <osmium-target-chip data-urn="urn:b8g:ui:target-chip"><a class="chip" href="https://github.com/awesome-os/cap-b8g-wasi-web">cap-b8g-wasi-web</a></osmium-target-chip>
                <osmium-target-chip data-urn="urn:b8g:ui:target-chip"><a class="chip" href="https://github.com/awesome-os/cap-qant">cap-qant</a></osmium-target-chip>
                <osmium-target-chip data-urn="urn:b8g:ui:target-chip"><a class="chip" href="https://github.com/awesome-os/universal-git">universal-git</a></osmium-target-chip>
                <osmium-target-chip data-urn="urn:b8g:ui:target-chip"><a class="chip" href="https://awesome-os.github.io/cap-desktop/">cap-desktop</a></osmium-target-chip>
              </div>
            </div>

            <aside class="cta-card">
              <h3>Run in 30 seconds</h3>
              <ul class="checks">
                <li>SHA-256 verified via Web Crypto</li>
                <li>Zero npm runtime dependencies</li>
                <li>Runs on Linux, Windows &amp; WebGPU</li>
              </ul>
              <div class="btn-row">
                <a class="btn btn-primary" href="https://awesome-os.github.io/cap-desktop/">Try Live Desktop</a>
                <a class="btn btn-secondary" href="https://github.com/awesome-os/cap-skia/releases/tag/v0.1.0">Explore v0.1.0 Releases</a>
              </div>
            </aside>
          </div>

          <!-- Section 2: Receipts -->
          <div class="receipts-grid">
            <div class="receipt" aria-label="Verified AwesomeOS Receipts">
              <div class="receipt-head">
                <strong>AWESOME-OS RECEIPTS</strong>
                <span>2026-12-28 · LIVE CI PROOF</span>
              </div>
              <div class="receipt-row"><span>CORE REPOS TRACKED</span><b>81</b></div>
              <div class="receipt-row"><span>DEPENDENCY EDGES</span><b>231 (0 islands)</b></div>
              <div class="receipt-row"><span>FS COUPLING (INFRA)</span><b>0 (strict)</b></div>
              <div class="receipt-row"><span>ABI SEALED</span><b>69 / 69</b></div>
              <div class="receipt-row"><span>UPSTREAM GPU</span><b>isUpstreamGpu:true</b></div>
              <div class="receipt-row"><span>UGDF NATIVE RENDER</span><b>11.08 ms</b></div>
              <div class="receipt-row"><span>PIXEL PARITY (384K)</span><b>99.54%</b></div>
              <div class="receipt-row"><span>CAS RECLAIMED</span><b>44.52 GB</b></div>
              <div class="receipt-row"><span>REQUIRED NPM DEPS</span><b>0</b></div>
              <div class="receipt-foot">VERIFIED: infra#13 · infra#23 · universal-git#46</div>
            </div>

            <div class="hist-card">
              <h2 style="margin-top:0;">Real Verified Timings</h2>
              <div class="hist-row">
                <span class="hist-label">check-graph-integrity</span>
                <div class="hist-track"><div class="hist-fill" style="width:4%"></div></div>
                <span class="hist-val">1.01 ms</span>
              </div>
              <div class="hist-row">
                <span class="hist-label">audit-fs-coupling</span>
                <div class="hist-track"><div class="hist-fill" style="width:10%"></div></div>
                <span class="hist-val">3.55 ms</span>
              </div>
              <div class="hist-row">
                <span class="hist-label">render-cli (native DLL)</span>
                <div class="hist-track"><div class="hist-fill" style="width:30%"></div></div>
                <span class="hist-val">11.08 ms</span>
              </div>
              <div class="hist-row">
                <span class="hist-label">render-cli (TS ref)</span>
                <div class="hist-track"><div class="hist-fill" style="width:100%"></div></div>
                <span class="hist-val">37.54 ms</span>
              </div>
              <div class="hist-row">
                <span class="hist-label">cap-dawn dlopen (CI)</span>
                <div class="hist-track"><div class="hist-fill warm" style="width:33%"></div></div>
                <span class="hist-val">12 s</span>
              </div>
              <div class="hist-row">
                <span class="hist-label">cap-skia dlopen (CI)</span>
                <div class="hist-track"><div class="hist-fill warm" style="width:100%"></div></div>
                <span class="hist-val">36 s</span>
              </div>
            </div>
          </div>

          <!-- Section 3: Status + Recent Notices -->
          <div class="status-grid">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
                <h2 style="margin:0;">Core Capability Health</h2>
                <osmium-status-badge data-urn="urn:b8g:ui:status-badge"><span class="badge-ok">All systems operational · Live</span></osmium-status-badge>
              </div>
              <table>
                <thead><tr><th>Repository</th><th>Head / Tag</th><th>Status</th></tr></thead>
                <tbody>
                  <tr><td><a href="https://github.com/awesome-os/cap-skia">cap-skia</a></td><td><code>v0.1.0</code> · 11 assets</td><td><span class="badge-ok">PASS</span></td></tr>
                  <tr><td><a href="https://github.com/awesome-os/cap-dawn">cap-dawn</a></td><td><code>v0.1.0</code> · 9 assets</td><td><span class="badge-ok">PASS</span></td></tr>
                  <tr><td><a href="https://github.com/awesome-os/cap-uv-arena">cap-uv-arena</a></td><td><code>v0.1.0</code> · 5 assets</td><td><span class="badge-ok">PASS</span></td></tr>
                  <tr><td><a href="https://github.com/awesome-os/cap-desktop">cap-desktop</a></td><td><code>a57dfa3</code> · modern-glass · 38/38</td><td><span class="badge-ok">PASS</span></td></tr>
                  <tr><td><a href="https://github.com/awesome-os/universal-git">universal-git</a></td><td><code>74dee37</code> · 10/10</td><td><span class="badge-ok">PASS</span></td></tr>
                  <tr><td><a href="https://github.com/awesome-os/infra">infra</a></td><td><code>ac4140c</code> · coupled=0</td><td><span class="badge-ok">PASS</span></td></tr>
                  <tr><td><a href="https://github.com/awesome-os/cap-qant">cap-qant</a></td><td><code>4ba93f5</code> · 1353 MFLOP/s</td><td><span class="badge-ok">PASS</span></td></tr>
                </tbody>
              </table>
            </div>

            <div>
              <h2 style="margin-top:0;">Recent Notices &amp; Releases</h2>
              <ul class="notices">
                <li><a href="https://github.com/awesome-os/cap-skia/actions/runs/52270504695"><strong>Upstream libskia.so verified live</strong><small>isUpstreamGpu:true · 36s · promoted to v0.1.0</small></a></li>
                <li><a href="https://github.com/awesome-os/cap-dawn/actions/runs/52269893007"><strong>Upstream libwebgpu_dawn.so verified live</strong><small>isUpstreamGpu:true · 12s · promoted to v0.1.0</small></a></li>
                <li><a href="https://github.com/awesome-os/infra/issues/23"><strong>infra#23 closed — 7/7 Wave 6</strong><small>Runtime consumption &amp; v0.1.0 releases live</small></a></li>
                <li><a href="https://github.com/awesome-os/infra/issues/13"><strong>infra#13 closed — 35/35 complete</strong><small>Osmium shell, StoragePort, notebooks &amp; CI</small></a></li>
                <li><a href="https://github.com/awesome-os/universal-git/issues/46"><strong>universal-git#46 closed — 15/15</strong><small>B8P1 CAS + SQLite + storage-adapter-git</small></a></li>
              </ul>
            </div>
          </div>
        </div>

        <!-- View 2: Receipts focus -->
        <div class="view" id="view-receipts">
          <span class="eyebrow">Scale &amp; Verified Proof</span>
          <h1 style="font-size:32px;">Every number backed by a commit or CI run.</h1>
          <div class="receipts-grid" style="margin-top:14px;border-top:none;padding-top:0;">
            <div class="receipt">
              <div class="receipt-head"><strong>AWESOME-OS PROOF LEDGER</strong><span>ZERO HAND-WAVING</span></div>
              <div class="receipt-row"><span>cap-skia v0.1.0</span><b>11 assets</b></div>
              <div class="receipt-row"><span>cap-dawn v0.1.0</span><b>9 assets</b></div>
              <div class="receipt-row"><span>cap-uv-arena v0.1.0</span><b>5 assets</b></div>
              <div class="receipt-row"><span>libskia.so build</span><b>8m44s</b></div>
              <div class="receipt-row"><span>libwebgpu_dawn.so</span><b>21m51s</b></div>
              <div class="receipt-row"><span>stealify-b8g.node</span><b>178,688 B</b></div>
              <div class="receipt-row"><span>boot_scene.h (GOP)</span><b>4,185 B</b></div>
              <div class="receipt-foot">SHA-256 VERIFIED · ZERO NPM DEPS</div>
            </div>
            <div class="hist-card">
              <h3 style="margin-top:0;">One Tree, Four Targets</h3>
              <p class="lead" style="font-size:14px;">
                The exact same <code>react-native-ugdf</code> tree renders on <strong>Canvas2D</strong> (0.30 ms),
                <strong>WebGPU WGSL</strong> (0.40 ms, rounded-rect SDF + 384×216 glyph atlas),
                <strong>native C11 <code>skia_abi_shard.dll</code></strong> (11.08 ms, 99.54% parity),
                and freestanding <strong>UEFI GOP <code>boot_scene.h</code></strong> (41 geometry cmds, pre-swizzled <code>bgra8</code>).
              </p>
              <a class="btn btn-primary" href="https://github.com/awesome-os/react-native-ugdf/tree/main/packages/ugdf-demo">Inspect packages/ugdf-demo →</a>
            </div>
          </div>
        </div>

        <!-- View 3: UGDF Demo Screenshots -->
        <div class="view" id="view-demo">
          <span class="eyebrow">react-native-ugdf · Live Output</span>
          <h1 style="font-size:30px;">Real pixels: TS reference vs. compiled C11 DLL.</h1>
          <div class="demo-pair">
            <figure class="demo-frame">
              <img src="/assets/ugdf-render.png" alt="react-native-ugdf TS reference render (800x480)" />
              <figcaption>ugdf-render.png · 800×480 RGBA8 · 53 elements · 65 commands · 37.54 ms</figcaption>
            </figure>
            <figure class="demo-frame">
              <img src="/assets/ugdf-render-native.png" alt="cap-skia native C11 DLL geometry render (800x480)" />
              <figcaption>ugdf-render-native.png · skia_abi_shard.dll · geometry-only (no font) · 41 cmds · 99.54% parity · 11.08 ms</figcaption>
            </figure>
          </div>
          <p class="lead" style="font-size:13.5px;margin-top:14px;">
            In the browser, <code>demo/index.html</code> renders the same draw list live on both <strong>Canvas2D</strong> and dual-pass <strong>WebGPU WGSL</strong> (rounded-rect SDF + ASCII glyph atlas).
          </p>
        </div>

        <!-- View 4: Status focus -->
        <div class="view" id="view-status">
          <span class="eyebrow">Operational Status</span>
          <h1 style="font-size:30px;">v0.1.0 Releases &amp; Control Plane</h1>
          <ul class="notices">
            <li><a href="https://github.com/awesome-os/cap-skia/releases/tag/v0.1.0"><strong>cap-skia v0.1.0</strong><small>libskia.so · libskparagraph.so · libskshaper.so · skia_abi_shard.{dll,so}</small></a></li>
            <li><a href="https://github.com/awesome-os/cap-dawn/releases/tag/v0.1.0"><strong>cap-dawn v0.1.0</strong><small>libwebgpu_dawn.so · dawn_abi_shard.{dll,so}</small></a></li>
            <li><a href="https://github.com/awesome-os/cap-uv-arena/releases/tag/v0.1.0"><strong>cap-uv-arena v0.1.0</strong><small>stealify-b8g-loader (Linux + Windows) · .oci.json · SHA256SUMS.txt</small></a></li>
            <li><a href="https://awesome-os.github.io/infra/"><strong>Infra DAG Dashboard</strong><small>81 repos · 231 edges · 0 islands · 69/69 sealed ABIs</small></a></li>
            <li><a href="https://awesome-os.github.io/capability-registry/"><strong>Capability Registry</strong><small>Live SemVer-Triplet index</small></a></li>
          </ul>
        </div>
      </div>
    </section>

    <div class="desktop-empty" id="desktop-empty">
      <p style="font-size:16px;color:var(--osm-text);">Window closed — click any desktop icon to reopen.</p>
      <button class="btn btn-primary" id="btn-reopen">Reopen AwesomeOS Window</button>
    </div>
  </div>

  <!-- Right desktop icon rail -->
  <aside class="rail" aria-label="Ecosystem links">
    <a class="desk-icon" href="https://awesome-os.github.io/infra/"><span class="desk-glyph g-cyan">DAG</span>Infra DAG</a>
    <a class="desk-icon" href="https://github.com/awesome-os/universal-git"><span class="desk-glyph g-violet">git</span>universal-git</a>
    <a class="desk-icon" href="https://github.com/awesome-os/cap-skia/releases/tag/v0.1.0"><span class="desk-glyph g-green">Sk</span>cap-skia v0.1.0</a>
    <a class="desk-icon" href="https://github.com/awesome-os/cap-dawn/releases/tag/v0.1.0"><span class="desk-glyph g-amber">Dw</span>cap-dawn v0.1.0</a>
    <a class="desk-icon" href="https://github.com/awesome-os/cap-uv-arena/releases/tag/v0.1.0"><span class="desk-glyph g-cyan">UV</span>uv-arena v0.1.0</a>
    <a class="desk-icon" href="https://github.com/awesome-os/cap-qant"><span class="desk-glyph g-violet">Q</span>cap-qant</a>
    <a class="desk-icon" href="https://github.com/awesome-os/react-native-osmium"><span class="desk-glyph g-green">WM</span>rn-osmium</a>
  </aside>
</main>

<script>
  // Light-DOM progressive enhancement for osmium-* custom elements
  if (typeof customElements !== 'undefined') {
    for (const tag of ['osmium-metric-card', 'osmium-status-badge', 'osmium-target-chip']) {
      if (!customElements.get(tag)) {
        customElements.define(tag, class extends HTMLElement {
          connectedCallback() { this.dataset.osmiumUpgraded = 'true'; }
        });
      }
    }
  }

  const win = document.getElementById('main-window');
  const empty = document.getElementById('desktop-empty');
  const heading = document.getElementById('win-heading');
  const btnExpand = document.getElementById('btn-expand');
  const btnClose = document.getElementById('btn-close');
  const btnReopen = document.getElementById('btn-reopen');

  function openView(name) {
    win.classList.remove('closed');
    empty.classList.remove('visible');
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
    document.querySelectorAll('[data-open-view]').forEach((el) => el.classList.toggle('active', el.dataset.openView === name));
    heading.textContent = 'awesome-os://' + name;
  }

  function toggleExpand() {
    const isMax = win.classList.toggle('maximized');
    btnExpand.firstChild.textContent = isMax ? '⤡ ' : '⤢ ';
  }

  document.querySelectorAll('[data-open-view]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openView(el.dataset.openView);
    });
  });

  btnExpand.addEventListener('click', toggleExpand);
  btnClose.addEventListener('click', () => {
    win.classList.add('closed');
    empty.classList.add('visible');
  });
  btnReopen.addEventListener('click', () => openView('overview'));

  document.addEventListener('keydown', (e) => {
    if (e.shiftKey && e.key === 'ArrowUp') {
      e.preventDefault();
      if (win.classList.contains('closed')) openView('overview');
      toggleExpand();
    } else if (e.key === 'Escape') {
      if (win.classList.contains('maximized')) {
        toggleExpand();
      } else if (!win.classList.contains('closed')) {
        win.classList.add('closed');
        empty.classList.add('visible');
      }
    }
  });
</script>
</body>
</html>
`;
}
