import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import {
  categorizeBlogFiles,
  categorizeBookFiles,
  generateSiteFiles,
  type SiteNavConfig,
} from '../scripts/build-site-index.mts';

const root = resolve('.');

test('build-site-index generates 5-link public nav, Engineering Zone, sorted Book TOC & b8g.app redirect', () => {
  const config = JSON.parse(readFileSync(join(root, 'manifests', 'site-nav.json'), 'utf8')) as SiteNavConfig;
  const manifest = JSON.parse(readFileSync(join(root, 'pages-manifest.json'), 'utf8')) as {
    files: Array<{ path: string; bytes: number; sha256: string }>;
  };

  assert.equal(config.topNav.length, 5);
  assert.equal(config.canonicalRedirects['/b8g.app/'], '/b8g-app/index.html');

  const files = generateSiteFiles(config, manifest);
  assert.ok(files['nav.json']);
  assert.ok(files['index.html']?.includes('Try Live Desktop'));
  assert.ok(!files['index.html']?.includes('cas/v11/index.json'), 'homepage must not leak raw CAS JSON');
  assert.ok(files['play/index.html']?.includes('/b8g-app/games/reality-sandbox.html'));
  assert.ok(files['learn/index.html']?.includes('The White Dragon Book'));
  assert.ok(files['download/index.html']?.includes('/installer/'));
  assert.ok(files['engineering/index.html']?.includes('cas/v11/index.json'));
  assert.ok(files['engineering/index.html']?.includes('80-repo cross-org DAG'));
  assert.ok(files['engineering/index.html']?.includes('49 entries / 29 unique capabilities'));
  assert.ok(files['engineering/index.html']?.includes('https://github.com/awesome-os/cap-uv-arena'));
  assert.ok(files['engineering/index.html']?.includes('https://github.com/awesome-os/cap-b8g-wasi-web'));
  assert.ok(files['index.html']?.includes('modern-glass'));
  assert.ok(files['index.html']?.includes('<link rel="icon" type="image/svg+xml" href="/assets/dragon-crest.svg" />'));
  assert.ok(files['index.html']?.includes('property="og:image"'));
  assert.ok(files['index.html']?.includes('geometry-only (no font)'));
  assert.ok(existsSync(join(root, 'assets', 'dragon-crest.svg')), 'missing assets/dragon-crest.svg');
  assert.ok(existsSync(join(root, 'assets', 'ugdf-render.png')), 'missing assets/ugdf-render.png');
  assert.ok(existsSync(join(root, 'assets', 'ugdf-render-native.png')), 'missing assets/ugdf-render-native.png');
  assert.ok(files['b8g.app/index.html']?.includes('/b8g-app/index.html'));

  const noPagesRepos = ['cap-labels', 'cap-noqtis', 'cap-forensic', 'cap-rkanary', 'cap-pacwiz', 'cap-t2-rivr'];
  for (const [rel, html] of Object.entries(files)) {
    for (const repo of noPagesRepos) {
      assert.ok(!html.includes(`awesome-os.github.io/${repo}/`), `${rel} must not link to non-Pages repo ${repo}`);
    }
  }

  const paths = manifest.files.map((f) => f.path);
  const book = categorizeBookFiles(paths);
  assert.equal(book.prologue.length, 1);
  assert.equal(book.chapters.length, 11);
  assert.equal(book.essays.length, 3);
  assert.equal(book.appendices.length, 3);

  const blog = categorizeBlogFiles(paths);
  assert.ok(blog.some((b) => b.label.startsWith('24a ·')));
  assert.ok(blog.some((b) => b.label.startsWith('24b ·')));
});
