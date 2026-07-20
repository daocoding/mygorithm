#!/usr/bin/env node
// Build step: copy site/ → dist/ and stamp a content hash onto every local
// asset URL, so each deploy serves brand-new URLs.
//
// Why this exists: the mygorithm.com zone rewrites Cache-Control to a 4-hour
// browser TTL, overriding the origin's max-age=0. Returning visitors therefore
// kept running an old app against a fresh index.html. Versioned URLs make that
// impossible regardless of any CDN or browser cache policy.
//
// index.html and the module graph are stamped at build time; runtime data
// fetches (gen/onto/*.json, learn/**.md) pick the version up from
// import.meta.url inside app.js, so they need no rewriting.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = new URL('..', import.meta.url).pathname;
const SITE = join(ROOT, 'site');
const DIST = join(ROOT, 'dist');

const walk = (dir, out = []) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const files = walk(SITE);

// Hash EVERY file. The stamp rides on data URLs too (app.js derives it from
// import.meta.url), so a data-only change — an edited description, a new
// translation — must also mint a new version, or the zone's 4-hour TTL keeps
// serving the old JSON under the unchanged URL. Lived that on 2026-07-20.
const h = createHash('sha256');
files.sort().forEach(f => h.update(readFileSync(f)));
const V = h.digest('hex').slice(0, 10);

let stamped = 0;
for (const src of files) {
  const rel = src.slice(SITE.length + 1);
  const dst = join(DIST, rel);
  mkdirSync(join(dst, '..'), { recursive: true });

  if (extname(src) === '.js') {
    // stamp static and dynamic imports of sibling modules
    let code = readFileSync(src, 'utf8');
    const before = code;
    code = code.replace(/(\bfrom\s+['"])(\.\.?\/[^'"?]+\.js)(['"])/g, (_, a, p, z) => a + p + '?v=' + V + z);
    code = code.replace(/(\bimport\(\s*['"])(\.\.?\/[^'"?]+\.js)(['"])/g, (_, a, p, z) => a + p + '?v=' + V + z);
    if (code !== before) stamped++;
    writeFileSync(dst, code);
  } else if (extname(src) === '.html') {
    let doc = readFileSync(src, 'utf8');
    doc = doc.replace(/(src|href)="(\.\/[^"?]+\.(?:js|css))"/g, (_, at, p) => at + '="' + p + '?v=' + V + '"');
    writeFileSync(dst, doc);
  } else {
    copyFileSync(src, dst);
  }
}

console.log(`build: version ${V} · ${files.length} files · ${stamped} modules stamped → dist/`);
