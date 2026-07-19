// Mutation-test the translation checker: inject known faults into a copy of a
// real pair and assert the checker fails on each. A checker that passes
// everything is worthless unless it can be shown to fail on something.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'site/learn/ontology-fundamentals';
const TMP = 'site/learn/__mutation_test__';

const FAULTS = {
  // must be a token that genuinely appears in the fixture, or the "fault" is a
  // no-op and the test proves nothing
  'translated identifier in code span': s => {
    const out = s.replace(/`Customer\.name`/, '`顾客.姓名`');
    if (out === s) throw new Error('fixture lacks the token this fault depends on');
    return out;
  },
  'dropped a quiz block':               s => s.replace(/```quiz[\s\S]*?```/, ''),
  'lost the [correct] marker':          s => s.replace(/\s*\[correct\]/, ''),
  'dropped a heading':                  s => s.replace(/^## .*$/m, ''),
  'changed the slug':                   s => s.replace(/^slug:.*$/m, 'slug: wrong-slug'),
  'changed the embed target':           s => s.replace(/^embed:.*$/m, 'embed: official/wrong'),
  'left the whole file in English':     (s, en) => en,
  'dropped a table':                    s => s.replace(/^\|[^\n]*\n\|[\s:|-]+\|?\n(\|[^\n]*\n)+/m, '')
};

let pass = 0, fail = [];
for (const [name, mutate] of Object.entries(FAULTS)) {
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(TMP, { recursive: true });
  const enSrc = fs.readFileSync(path.join(SRC, '01-what-is-an-ontology.md'), 'utf8');
  const zhSrc = fs.readFileSync(path.join(SRC, '01-what-is-an-ontology.zh.md'), 'utf8');
  fs.writeFileSync(path.join(TMP, '01-what-is-an-ontology.md'), enSrc);
  fs.writeFileSync(path.join(TMP, '01-what-is-an-ontology.zh.md'), mutate(zhSrc, enSrc));
  let caught = false;
  try { execFileSync('node', ['tools/check-translations.mjs'], { stdio: 'pipe' }); }
  catch { caught = true; }
  if (caught) pass++; else fail.push(name);
}
fs.rmSync(TMP, { recursive: true, force: true });

console.log(`mutation tests: ${pass}/${Object.keys(FAULTS).length} faults caught`);
if (fail.length) { console.error('NOT CAUGHT (checker is blind to these):\n  ' + fail.join('\n  ')); process.exit(1); }
console.log('checker verified — it fails on every injected fault');
