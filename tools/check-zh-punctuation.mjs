// Chinese typography check: ASCII punctuation directly after a CJK character
// should be full-width (，：？；！). Code spans, fenced blocks, markdown syntax
// and Latin-only parentheticals are legitimate ASCII and are excluded.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'site/learn';
// Every imported module carries a translation; if the count drops, something
// deleted them rather than the corpus legitimately shrinking. Raise on import.
const EXPECTED_MIN_FILES = 61;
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

// Our own contributions carry a zh sidecar (labels/descriptions/verbs) — scan
// the SOURCE files, not the generated output, so a violation is caught where
// it gets fixed.
const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d).flatMap(f => {
  const p = path.join(d, f);
  return fs.statSync(p).isDirectory() ? walk(p) : (f.endsWith('.zh.json') ? [p] : []);
}) : [];
for (const p of walk('local-catalogue')) {
  const scan = (v, at) => {
    if (typeof v === 'string') {
      BAD.lastIndex = 0;
      if (BAD.test(v)) { total++; findings.push(`${p} ${at}: «${v.slice(0, 60)}»`); }
    } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => scan(x, at + '.' + k));
  };
  scan(JSON.parse(fs.readFileSync(p, 'utf8')), '');
}

// The catalogue's zh titles/domains/descriptions are hand-authored Chinese too,
// and they live in a generated .js file rather than a .zh.md — same typography
// rules apply, so check them from the same instrument.
const { CATALOG } = await import('../site/gen/catalog-index.js');
let catFields = 0;
for (const c of CATALOG) {
  for (const [k, v] of [['nameZh', c.nameZh], ['domainZh', c.domainZh], ['descZh', c.descZh]]) {
    if (!v) continue;
    catFields++;
    BAD.lastIndex = 0;
    if (BAD.test(v)) { total++; findings.push(`catalog ${c.slug}.${k}: «${v}»`); }
  }
}

console.log(`zh files scanned: ${files} | catalogue zh fields: ${catFields} | half-width punctuation after CJK: ${total}`);
if (findings.length) { console.log(findings.join('\n')); process.exit(1); }

// A checker that reports "clean" over an empty set is a fake pass — it said
// exactly that after an aborted import had deleted every .zh.md on disk.
// Zero findings only means something when there was something to find.
if (files < EXPECTED_MIN_FILES) {
  console.error(`FAIL: expected at least ${EXPECTED_MIN_FILES} .zh.md files under ${ROOT}, found ${files}.` +
    (files === 0 ? ' The translations are missing from disk — this is not a pass.' : ''));
  process.exit(1);
}
console.log('punctuation: clean');
