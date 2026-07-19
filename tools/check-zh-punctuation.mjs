// Chinese typography check: ASCII punctuation directly after a CJK character
// should be full-width (，：？；！). Code spans, fenced blocks, markdown syntax
// and Latin-only parentheticals are legitimate ASCII and are excluded.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'site/learn';
const CJK = '[\\u4e00-\\u9fff\\u3400-\\u4dbf]';
const BAD = new RegExp(CJK + '\\s*([,:;?!])', 'g');

const findings = [];
let files = 0, total = 0;

for (const dir of fs.readdirSync(ROOT)) {
  const d = path.join(ROOT, dir);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.zh.md')) continue;
    files++;
    const raw = fs.readFileSync(path.join(d, f), 'utf8');
    // strip fenced blocks and inline code — ASCII punctuation is correct there
    const body = raw
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`[^`\n]*`/g, '');
    const hits = [];
    let m;
    BAD.lastIndex = 0;
    while ((m = BAD.exec(body))) {
      const line = body.slice(0, m.index).split('\n').length;
      hits.push(`L${line} «${body.slice(Math.max(0, m.index - 8), m.index + 6).replace(/\n/g, ' ')}»`);
    }
    if (hits.length) { total += hits.length; findings.push(`${dir}/${f}: ${hits.length} — ${hits.slice(0, 3).join(' ')}`); }
  }
}

console.log(`zh files scanned: ${files} | half-width punctuation after CJK: ${total}`);
if (findings.length) { console.log(findings.join('\n')); process.exit(1); }
console.log('punctuation: clean');
