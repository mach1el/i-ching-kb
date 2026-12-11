/** Compressed static artifact inventory; not an initial-route payload measure. */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';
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
const assets = (await walk('build/_app/immutable')).sort((a,b) => a.path.localeCompare(b.path));
console.log(JSON.stringify({ scope: 'all immutable JS, CSS and WOFF2 files, not a route payload', assets }, null, 2));
