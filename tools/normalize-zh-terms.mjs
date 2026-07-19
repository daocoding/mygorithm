// Independent translators each coined their own Chinese term for the same
// pattern. On one bilingual site a learner may take several paths, so the
// vocabulary has to agree. "Hub entity" (枢纽实体) is a different concept and
// is deliberately left alone.
import fs from 'node:fs';
import path from 'node:path';

const CANON = [
  { to: '关联实体', from: ['连接实体', '交叉实体', '联结实体', '链接实体'] }
];

const ROOT = 'site/learn';
let changed = 0, hits = 0;
for (const dir of fs.readdirSync(ROOT)) {
  const d = path.join(ROOT, dir);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.zh.md')) continue;
    const p = path.join(d, f);
    let s = fs.readFileSync(p, 'utf8');
    const before = s;
    for (const { to, from } of CANON) {
      for (const term of from) {
        const n = (s.match(new RegExp(term, 'g')) || []).length;
        if (n) { hits += n; s = s.split(term).join(to); }
      }
    }
    if (s !== before) { fs.writeFileSync(p, s); changed++; }
  }
}
console.log(`normalized ${hits} occurrences across ${changed} files`);
