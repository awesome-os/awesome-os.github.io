#!/usr/bin/env node
/**
 * @file scripts/build-site-index.mts
 * @description Zero-dependency static site index & navigation generator for
 * `awesome-os.github.io`.
 *
 * Reads `manifests/site-nav.json` + `pages-manifest.json` and emits:
 * - `nav.json` (shared 5-link menu + canonical redirects)
 * - `index.html` (slim, plain-English 4-card public homepage)
 * - `play/index.html` (Play & Create hub)
 * - `learn/index.html` (Kids, Courses, and cleanly sorted White Dragon Book TOC)
 * - `download/index.html` (Installer, Browser & portable downloads)
 * - `engineering/index.html` (All technical depth, control plane, evidence & blog)
 * - `b8g.app/index.html` (canonical redirect to `/b8g-app/index.html`)
 */
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  zone: 'public' | 'engineering';
}

export interface CardItem {
  title: string;
  href: string;
  tag?: string;
  desc: string;
}

export interface SiteNavConfig {
  $schema: string;
  site: string;
  canonicalRedirects: Record<string, string>;
  topNav: NavItem[];
  sections: {
    play: CardItem[];
    download: CardItem[];
    learn: { kids: CardItem[]; courses: CardItem[] };
    engineering: {
      controlPlane: CardItem[];
      architecture: CardItem[];
      labs: CardItem[];
    };
  };
}

interface PagesManifest {
  files: Array<{ path: string; bytes: number; sha256: string }>;
}

export function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function titleFromSlug(pathStr: string): string {
  const base = pathStr.split('/').pop() ?? pathStr;
  return base
    .replace(/\.html$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Sorts the 19 White Dragon Book pages cleanly without changing any URL:
 * Prologue (00) -> Core Chapters (ch01..ch11) -> White Dragon Essays -> Appendices A-C (04..06).
 */
export function categorizeBookFiles(files: readonly string[]) {
  const items = files.filter((p) => p.startsWith('book/') && p.endsWith('.html') && !p.endsWith('/index.html'));
  const prologue: Array<{ label: string; href: string }> = [];
  const chapters: Array<{ label: string; href: string }> = [];
  const essays: Array<{ label: string; href: string }> = [];
  const appendices: Array<{ label: string; href: string }> = [];

  for (const p of items.sort()) {
    const base = p.split('/').pop() ?? p;
    const href = `/blog/${p}`;
    if (base.startsWith('00-')) {
      prologue.push({ label: `Prologue · ${titleFromSlug(base.slice(3))}`, href });
    } else if (/^ch\d+-/i.test(base)) {
      const m = base.match(/^ch(\d+)-(.+)\.html$/i);
      chapters.push({ label: `Chapter ${m?.[1]} · ${titleFromSlug(m?.[2] ?? base)}`, href });
    } else if (base.startsWith('white-dragon-book-')) {
      essays.push({ label: titleFromSlug(base.slice('white-dragon-book-'.length)), href });
    } else if (/^0[456]-/.test(base)) {
      const letter = base.startsWith('04-') ? 'A' : base.startsWith('05-') ? 'B' : 'C';
      appendices.push({ label: `Appendix ${letter} · ${titleFromSlug(base.slice(3))}`, href });
    } else {
      appendices.push({ label: titleFromSlug(base), href });
    }
  }
  return { prologue, chapters, essays, appendices };
}

/**
 * Clarifies the duplicate `blog/24-*` numbering in the Engineering TOC without breaking URLs.
 */
export function categorizeBlogFiles(files: readonly string[]): Array<{ label: string; href: string; category: string }> {
  const items = files.filter((p) => p.startsWith('blog/') && p.endsWith('.html') && !p.endsWith('/index.html'));
  return items.sort().map((p) => {
    const base = p.split('/').pop() ?? p;
    let label = titleFromSlug(base);
    if (base === '24-holonomic-3d-reality-engine-pbr-physics-asog-and-safe-gates.html') {
      label = '24a · Holonomic 3D Reality Engine, PBR Physics & Safe Gates';
    } else if (base === '24-sub-1-bit-llm-quantization-littlebit-and-b8g-edge-inference.html') {
      label = '24b · Sub-1-Bit LLM Quantization & Edge Inference';
    }
    const lower = base.toLowerCase();
    const category = /llm|xenon|inference|agent|littlebit/.test(lower)
      ? 'AI & Inference'
      : /chromium|v8|webkit|browser|electron/.test(lower)
        ? 'Chromium & V8'
        : /3d|holonomic|demoscene|video|surface|css/.test(lower)
          ? '3D & Graphics'
          : 'Runtime & ABI';
    return { label, href: `/${p}`, category };
  });
}

function pageShell(opts: {
  title: string;
  activeNav: string;
  eyebrow: string;
  heading: string;
  lead: string;
  body: string;
}): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escHtml(opts.title)} — Awesome-OS</title>
<style>
  :root {
    --bg: #050811;
    --card: rgba(15, 23, 42, 0.72);
    --border: rgba(148, 163, 184, 0.18);
    --text: #f8fafc;
    --muted: #94a3b8;
    --accent: #38bdf8;
    --accent-warm: #fbbf24;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; min-height: 100%;
    background:
      radial-gradient(circle at 15% 10%, rgba(56, 189, 248, 0.16), transparent 36%),
      radial-gradient(circle at 85% 15%, rgba(251, 191, 36, 0.10), transparent 32%),
      var(--bg);
    color: var(--text);
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    line-height: 1.55;
  }
  main { max-width: 1120px; margin: 0 auto; padding: 48px 24px 80px; }
  .hero {
    display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(240px, 340px);
    gap: 32px; align-items: center; margin-bottom: 24px;
  }
  .hero-art {
    display: flex; justify-content: center; align-items: center; padding: 18px;
    border-radius: 20px; border: 1px solid var(--border);
    background: radial-gradient(circle, rgba(56, 189, 248, 0.14), rgba(15, 23, 42, 0.55) 70%);
  }
  .hero-art img {
    width: 100%; max-width: 300px; height: auto;
    filter: drop-shadow(0 16px 32px rgba(0, 0, 0, 0.55));
  }
  @media (max-width: 820px) { .hero { grid-template-columns: 1fr; } .hero-art { order: -1; } }
  .eyebrow {
    display: inline-block; font-size: 12px; font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; color: var(--accent); margin-bottom: 12px;
  }
  h1 { font-size: clamp(32px, 5vw, 52px); line-height: 1.08; margin: 0 0 14px; letter-spacing: -0.025em; }
  h2 { font-size: 22px; margin: 40px 0 14px; letter-spacing: -0.015em; }
  .lead { font-size: 18px; color: #cbd5e1; max-width: 720px; margin: 0 0 28px; }
  .cta-row { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 36px; }
  .btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 12px 20px; border-radius: 999px; font-weight: 600; font-size: 15px;
    text-decoration: none; transition: transform 120ms ease, background 120ms ease;
  }
  .btn:hover { transform: translateY(-1px); }
  .btn-primary { background: linear-gradient(135deg, #38bdf8, #0ea5e9); color: #04121d; }
  .btn-secondary { background: rgba(148, 163, 184, 0.14); color: var(--text); border: 1px solid var(--border); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
  .card {
    display: block; padding: 20px; border-radius: 16px;
    background: var(--card); border: 1px solid var(--border);
    text-decoration: none; color: inherit; transition: border-color 140ms ease, transform 140ms ease;
  }
  .card:hover { border-color: rgba(56, 189, 248, 0.55); transform: translateY(-2px); }
  .tag {
    display: inline-block; font-size: 11px; font-weight: 600; padding: 3px 9px;
    border-radius: 999px; color: var(--accent); background: rgba(56, 189, 248, 0.14);
    margin-bottom: 10px;
  }
  .card h3 { margin: 0 0 6px; font-size: 17px; }
  .card p { margin: 0; font-size: 14px; color: var(--muted); }
  .list { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 10px; }
  .list a {
    display: flex; justify-content: space-between; gap: 12px; align-items: center;
    padding: 12px 14px; border-radius: 12px;
    background: rgba(15, 23, 42, 0.56); border: 1px solid var(--border);
    color: #e2e8f0; text-decoration: none; font-size: 14px;
  }
  .list a:hover { border-color: rgba(56, 189, 248, 0.45); color: #fff; }
  .cat { font-size: 11px; color: var(--muted); white-space: nowrap; }
  footer {
    max-width: 1120px; margin: 0 auto; padding: 24px;
    border-top: 1px solid var(--border); color: var(--muted); font-size: 13px;
    display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px;
  }
  footer a { color: #7dd3fc; text-decoration: none; }
</style>
</head>
<body>
<awesome-os-nav active="${escHtml(opts.activeNav)}" src="/nav.json"></awesome-os-nav>
<main>
  <span class="eyebrow">${escHtml(opts.eyebrow)}</span>
  <h1>${escHtml(opts.heading)}</h1>
  <p class="lead">${escHtml(opts.lead)}</p>
  ${opts.body}
</main>
<footer>
  <span>Awesome-OS · Built to stay fast, readable, and self-contained.</span>
  <span><a href="/">Home</a> · <a href="/play/">Play &amp; Create</a> · <a href="/learn/">Learn &amp; Stories</a> · <a href="/download/">Download</a> · <a href="/engineering/">Engineering Zone</a></span>
</footer>
<script src="/nav.js"></script>
</body>
</html>
`;
}

function renderCards(items: readonly CardItem[]): string {
  return `<div class="grid">${items
    .map(
      (i) =>
        `<a class="card" href="${escHtml(i.href)}">${
          i.tag ? `<span class="tag">${escHtml(i.tag)}</span>` : ''
        }<h3>${escHtml(i.title)}</h3><p>${escHtml(i.desc)}</p></a>`,
    )
    .join('\n')}</div>`;
}

export function generateSiteFiles(config: SiteNavConfig, manifest: PagesManifest): Record<string, string> {
  const paths = manifest.files.map((f) => f.path);
  const book = categorizeBookFiles(paths);
  const blog = categorizeBlogFiles(paths);

  const rootHtml = pageShell({
    title: 'Home',
    activeNav: '',
    eyebrow: 'Open Desktop & Learning Ecosystem',
    heading: 'A fast, honest desktop you can try right in your browser.',
    lead: 'Explore a live desktop, play 3D worlds, read stories for curious minds, or dive into the full Chromium + V8 savings & systems engineering hub.',
    body: `
      <div class="hero">
        <div>
          <div class="cta-row">
            <a class="btn btn-primary" href="https://awesome-os.github.io/cap-desktop/">Try Live Desktop</a>
            <a class="btn btn-secondary" href="/download/">Download Installer &amp; Browser</a>
            <a class="btn btn-secondary" href="/engineering/chromium-v8-savings.html">Chromium + V8 Savings →</a>
          </div>
          <p style="color:#94a3b8;font-size:15px;margin:0">
            One shared Chromium + V8 core powering browsers, desktop apps, and 3D worlds — with the original architecture showcase, DLL savings, and ROI proofs preserved inside the <a href="/engineering/" style="color:#7dd3fc">Engineering Zone</a>.
          </p>
        </div>
        <div class="hero-art">
          <img src="/assets/dragon-crest.svg" alt="Awesome-OS White Dragon Crest" />
        </div>
      </div>
      <h2>Pick Your Starting Point</h2>
      ${renderCards([
        { title: 'Try the Desktop', href: 'https://awesome-os.github.io/cap-desktop/', tag: 'Live', desc: 'cap-desktop & edition-desktop with aligned modern-glass shell mode and live Store links.' },
        { title: 'Play & Create', href: '/play/', tag: '3D & Games', desc: '3D sandboxes, world builder, Game DNA elements, and showcase videos.' },
        { title: 'Learn & Stories', href: '/learn/', tag: 'Kids & Books', desc: '116 stories for kids, 210 systems lessons, notebooks, and The White Dragon Book.' },
        { title: 'Download', href: '/download/', tag: 'Install', desc: 'Get the OS Installer, Sectium/Osmium Browser, or portable desktop previews.' },
      ])}
    `,
  });

  const playHtml = pageShell({
    title: 'Play & Create',
    activeNav: 'play',
    eyebrow: 'Games, 3D Worlds & Demos',
    heading: 'Play & Create',
    lead: 'Interactive 3D worlds, builders, reusable game DNA modules, and showcase videos — canonicalized under /b8g-app/.',
    body: renderCards(config.sections.play),
  });

  const renderBookGroup = (title: string, items: Array<{ label: string; href: string }>) =>
    items.length === 0
      ? ''
      : `<h2>${escHtml(title)}</h2><ul class="list">${items
          .map((i) => `<li><a href="${escHtml(i.href)}"><span>${escHtml(i.label)}</span></a></li>`)
          .join('\n')}</ul>`;

  const learnHtml = pageShell({
    title: 'Learn & Stories',
    activeNav: 'learn',
    eyebrow: 'Stories, Courses & The Book',
    heading: 'Learn & Stories',
    lead: 'Start with approachable stories and interactive notebooks, or read The White Dragon Book from Prologue to Appendix C.',
    body: `
      <h2>For Kids &amp; Curious Minds</h2>
      ${renderCards(config.sections.learn.kids)}
      <h2>Courses &amp; Interactive Notebooks</h2>
      ${renderCards(config.sections.learn.courses)}
      ${renderBookGroup('The White Dragon Book — Prologue', book.prologue)}
      ${renderBookGroup('The White Dragon Book — Core Chapters (ch01–ch11)', book.chapters)}
      ${renderBookGroup('The White Dragon Book — Essays', book.essays)}
      ${renderBookGroup('The White Dragon Book — Appendices', book.appendices)}
    `,
  });

  const downloadHtml = pageShell({
    title: 'Download',
    activeNav: 'download',
    eyebrow: 'Get Awesome-OS',
    heading: 'Download',
    lead: 'Verified installers, compiled browser runtimes, and portable desktop previews.',
    body: renderCards(config.sections.download),
  });

  const engineeringHtml = pageShell({
    title: 'Engineering Zone',
    activeNav: 'engineering',
    eyebrow: 'Zone D · Internal Architecture, Control Plane & Proofs',
    heading: 'Engineering Zone',
    lead: 'All deep technical artifacts live here so the public homepage stays small and clear.',
    body: `
      <h2>Org Control Plane &amp; Registries</h2>
      ${renderCards(config.sections.engineering.controlPlane)}
      <h2>4-Zone &amp; 4-Plane Architecture</h2>
      ${renderCards(config.sections.engineering.architecture)}
      <h2>Evidence, AI &amp; Low-Level Labs</h2>
      ${renderCards(config.sections.engineering.labs)}
      <h2>Engineering Log (${blog.length} Posts)</h2>
      <ul class="list">${blog
        .map(
          (b) =>
            `<li><a href="${escHtml(b.href)}"><span>${escHtml(b.label)}</span><span class="cat">${escHtml(b.category)}</span></a></li>`,
        )
        .join('\n')}</ul>
    `,
  });

  const redirectHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Redirecting to /b8g-app/</title>
<meta http-equiv="refresh" content="0; url=/b8g-app/index.html" />
<link rel="canonical" href="https://awesome-os.github.io/b8g-app/index.html" />
<script>location.replace('/b8g-app/index.html');</script>
</head>
<body>
<p>Redirecting to <a href="/b8g-app/index.html">/b8g-app/index.html</a>…</p>
</body>
</html>
`;

  const navJson = `${JSON.stringify(
    {
      $schema: config.$schema,
      site: config.site,
      canonicalRedirects: config.canonicalRedirects,
      topNav: config.topNav,
    },
    null,
    2,
  )}\n`;

  return {
    'nav.json': navJson,
    'index.html': rootHtml,
    'play/index.html': playHtml,
    'learn/index.html': learnHtml,
    'download/index.html': downloadHtml,
    'engineering/index.html': engineeringHtml,
    'b8g.app/index.html': redirectHtml,
  };
}

function main(): void {
  const root = process.cwd();
  const config = JSON.parse(readFileSync(join(root, 'manifests', 'site-nav.json'), 'utf8')) as SiteNavConfig;
  const manifest = JSON.parse(readFileSync(join(root, 'pages-manifest.json'), 'utf8')) as PagesManifest;
  const outputs = generateSiteFiles(config, manifest);
  for (const [rel, content] of Object.entries(outputs)) {
    const abs = join(root, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content, 'utf8');
    console.log(`Generated ${rel} (${Buffer.byteLength(content, 'utf8')} B)`);
  }
}

const isMain =
  Boolean(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  main();
}
