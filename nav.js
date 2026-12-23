/**
 * Shared `<awesome-os-nav>` Web Component.
 * Loads `/nav.json` (generated from `manifests/site-nav.json`) so every page
 * shares one clean 5-link top navigation bar with a subtle Engineering zone switch.
 */
(() => {
  'use strict';

  const FALLBACK_NAV = [
    { id: 'try', label: 'Try It', href: 'https://awesome-os.github.io/cap-desktop/', zone: 'public' },
    { id: 'play', label: 'Play & Create', href: '/play/', zone: 'public' },
    { id: 'learn', label: 'Learn & Stories', href: '/learn/', zone: 'public' },
    { id: 'download', label: 'Download', href: '/download/', zone: 'public' },
    { id: 'engineering', label: 'Engineering ↗', href: '/engineering/', zone: 'engineering' },
  ];

  class AwesomeOsNav extends HTMLElement {
    connectedCallback() {
      const active = this.getAttribute('active') || '';
      const navUrl = this.getAttribute('src') || 'https://awesome-os.github.io/nav.json';
      this.render(FALLBACK_NAV, active);
      if (typeof fetch === 'function') {
        fetch(navUrl)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data && Array.isArray(data.topNav) && data.topNav.length > 0) {
              this.render(data.topNav, active);
            }
          })
          .catch(() => {});
      }
    }

    render(items, active) {
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      const links = items
        .map((item) => {
          const isCurrent = item.id === active;
          const isEng = item.zone === 'engineering';
          const cls = ['aos-link', isCurrent ? 'active' : '', isEng ? 'eng' : ''].filter(Boolean).join(' ');
          return `<a class="${cls}" href="${item.href}">${item.label}</a>`;
        })
        .join('');
      root.innerHTML = `
        <style>
          :host { display: block; position: sticky; top: 0; z-index: 999; }
          .bar {
            display: flex; align-items: center; justify-content: space-between;
            gap: 16px; padding: 12px 24px;
            background: rgba(8, 12, 22, 0.78);
            backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
            border-bottom: 1px solid rgba(148, 163, 184, 0.16);
            font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
          }
          .brand {
            display: inline-flex; align-items: center; gap: 10px;
            color: #f8fafc; text-decoration: none; font-weight: 700; font-size: 15px;
            letter-spacing: -0.01em; white-space: nowrap;
          }
          .dot {
            width: 10px; height: 10px; border-radius: 999px;
            background: linear-gradient(135deg, #38bdf8, #fbbf24);
            box-shadow: 0 0 12px rgba(56, 189, 248, 0.75);
          }
          nav { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
          .aos-link {
            color: #cbd5e1; text-decoration: none; font-size: 14px; font-weight: 500;
            padding: 7px 13px; border-radius: 999px; transition: all 140ms ease;
          }
          .aos-link:hover { color: #f8fafc; background: rgba(148, 163, 184, 0.14); }
          .aos-link.active { color: #f8fafc; background: rgba(56, 189, 248, 0.22); border: 1px solid rgba(56, 189, 248, 0.42); }
          .aos-link.eng { color: #7dd3fc; border: 1px solid rgba(125, 211, 252, 0.24); margin-left: 6px; }
          .aos-link.eng:hover { background: rgba(56, 189, 248, 0.16); }
          @media (max-width: 720px) {
            .bar { padding: 10px 14px; flex-wrap: wrap; }
            .aos-link { font-size: 13px; padding: 6px 10px; }
          }
        </style>
        <header class="bar">
          <a class="brand" href="/"><span class="dot"></span>Awesome-OS</a>
          <nav aria-label="Primary">${links}</nav>
        </header>
      `;
    }
  }

  if (!customElements.get('awesome-os-nav')) {
    customElements.define('awesome-os-nav', AwesomeOsNav);
  }
})();
