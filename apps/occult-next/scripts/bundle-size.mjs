/**
 * Compressed asset report with a budget for the home page. The home figure is
 * what the page preloads; the inventory covers every immutable file.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const BUDGET = { js: 150_000, css: 50_000 };

async function walk(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await walk(path));
    else if (/\.(js|css|woff2)$/.test(entry.name)) {
      const bytes = await readFile(path);
      result.push({ path: relative('build', path), raw: bytes.length, gzip: gzipSync(bytes).length, brotli: brotliCompressSync(bytes).length });
    }
  }
  return result;
}

const assets = (await walk('build/_app/immutable')).sort((a, b) => a.path.localeCompare(b.path));
const html = await readFile('build/index.html', 'utf8');
const preloaded = [...html.matchAll(/<link href="\.?\/(_app\/immutable\/[^"]+)" rel="(?:modulepreload|stylesheet)"/g)].map((match) => match[1]);
const home = { js: 0, css: 0 };
for (const path of preloaded) {
  const asset = assets.find((item) => item.path === path);
  if (!asset) throw new Error(`index.html references a missing file: ${path}`);
  home[path.endsWith('.css') ? 'css' : 'js'] += asset.gzip;
}
if (!home.js || !home.css) throw new Error('No preloaded home assets found; the build output changed shape');

console.log(JSON.stringify({ home: { gzipBytes: home, budget: BUDGET }, scope: 'all immutable JS, CSS and WOFF2 files, not a route payload', assets }, null, 2));
console.error(`home page gzip: JS ${home.js} of ${BUDGET.js}, CSS ${home.css} of ${BUDGET.css}`);
if (home.js > BUDGET.js || home.css > BUDGET.css) {
  console.error('home page is over budget');
  process.exit(1);
}
