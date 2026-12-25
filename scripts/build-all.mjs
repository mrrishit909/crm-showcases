#!/usr/bin/env node
// Builds every showcase as a static export under its published path (/crm-showcases/<slug>/) and assembles dist/ with an index page.
//   node scripts/build-all.mjs [--only=a,b]
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = (process.argv.find((a) => a.startsWith('--only=')) ?? '').split('=')[1]?.split(',').filter(Boolean);
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
const sites = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && !['dist', 'node_modules', 'scripts', '.github', '.git'].includes(d.name) && existsSync(join(root, d.name, 'package.json')))
  .map((d) => d.name)
  .filter((s) => !only || only.includes(s));
const built = [];
for (const slug of sites) {
  const dir = join(root, slug);
  const r = spawnSync('npx', ['next', 'build'], { cwd: dir, stdio: 'inherit', env: { ...process.env, SHOWCASE_BASE_PATH: `/crm-showcases/${slug}` } });
  if (r.status !== 0) throw new Error(`build failed: ${slug}`);
  cpSync(join(dir, 'out'), join(dist, slug), { recursive: true });
  const cfg = readFileSync(join(dir, 'src', 'site.config.ts'), 'utf8');
  const field = (k) => new RegExp(`"${k}": "([^"]+)"`).exec(cfg)?.[1] ?? '';
  built.push({ slug, name: field('name') || slug, tagline: field('tagline'), app: field('appName'), inspiredBy: field('inspiredBy') });
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// The index page: scripts/index.template.html with one row per site. scripts/index-thumbs/<slug>.webp is a capture of
// that site's first screen (1440x900 viewport at 0.8 scale, WebP q80); retake it when a site's opening screen changes.
const card = (b, i) => `    <li class="site"><a href="./${b.slug}/">
      <span class="num">${String(i + 1).padStart(2, '0')}</span>
      <div><h2>${esc(b.name)}</h2><div class="app mono">${esc(b.app || b.name)}${b.inspiredBy ? `, inspired by ${esc(b.inspiredBy)}` : ''}</div><p>${esc(b.tagline)}</p><span class="go mono">Open the site</span></div>
      <div class="shot"><img src="./thumbs/${b.slug}.webp" alt="Opening screen of the ${esc(b.name)} site" width="1152" height="720" ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>
    </a></li>`;
const template = readFileSync(join(root, 'scripts', 'index.template.html'), 'utf8');
writeFileSync(join(dist, 'index.html'), template.replace('__COUNT__', String(built.length)).replace('__CARDS__', built.map(card).join('\n')));
cpSync(join(root, 'scripts', 'index-thumbs'), join(dist, 'thumbs'), { recursive: true });
mkdirSync(join(dist, 'fonts'), { recursive: true });
for (const f of ['instrument-serif/files/instrument-serif-latin-400-normal.woff2', 'instrument-serif/files/instrument-serif-latin-400-italic.woff2',
  'ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2', 'dm-mono/files/dm-mono-latin-400-normal.woff2']) {
  cpSync(join(root, 'node_modules', '@fontsource', f), join(dist, 'fonts', f.split('/').pop()));
}
writeFileSync(join(dist, '.nojekyll'), '');
console.log(`assembled ${built.length} sites into dist`);
