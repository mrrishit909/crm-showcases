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
  built.push({ slug, name: /"name": "([^"]+)"/.exec(cfg)?.[1] ?? slug, tagline: /"tagline": "([^"]+)"/.exec(cfg)?.[1] ?? '' });
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
writeFileSync(
  join(dist, 'index.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CRM showcases</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:3rem auto;padding:0 1rem;color:#1a1a1a;background:#fff}a{color:#0b57d0}li{margin:.6rem 0}</style></head><body><main><h1>CRM showcases</h1><p>Eleven standalone showcase sites for eleven original CRM applications built in one monorepo. None of the applications is hosted publicly and their source is private; each site shows real screenshots with synthetic data and a labelled product tour. <a href="https://mrrishit909.github.io/projects/">Back to the portfolio</a>.</p><ul>${built.map((b) => `<li><a href="./${b.slug}/">${esc(b.name)}</a>: ${esc(b.tagline)}</li>`).join('')}</ul></main></body></html>`,
);
writeFileSync(join(dist, '.nojekyll'), '');
console.log(`assembled ${built.length} sites into dist`);
