// Structural check on every <name>.zh.md against its English source.
// Translation quality is a human judgement, but structure is machine-checkable:
// same frontmatter keys, same heading count, same quiz blocks with exactly one
// [correct] each, same tables, same code blocks, and identifiers left English.
import fs from 'node:fs';
import path from 'node:path';
import { renderMarkdown } from '../site/markdown.js';

const ROOT = 'site/learn';
const problems = [];
const warnings = [];
let pairs = 0, missing = [];

const stats = (src) => {
  const body = src.replace(/^---\n[\s\S]*?\n---\n?/, '');
  const fm = (src.match(/^---\n([\s\S]*?)\n---/) || [, ''])[1];
  return {
    fmKeys: fm.split('\n').map(l => (l.match(/^([a-zA-Z_]+):/) || [])[1]).filter(Boolean).join(','),
    slug: (fm.match(/^slug:\s*(.+)$/m) || [, ''])[1].trim(),
    order: (fm.match(/^order:\s*(.+)$/m) || [, ''])[1].trim(),
    embed: (fm.match(/^embed:\s*(.+)$/m) || [, ''])[1].trim(),
    headings: (body.match(/^#{2,4} /gm) || []).length,
    quizzes: (body.match(/^```quiz/gm) || []).length,
    corrects: (body.match(/\[correct\]/g) || []).length,
    tables: (body.match(/^\|[^\n]*\n\|[\s:|-]+\|?$/gm) || []).length,
    fences: (body.match(/^```/gm) || []).length,
    embeds: (body.match(/<ontology-embed/g) || []).length,
    hasCJK: /[一-鿿]/.test(body)
  };
};

for (const dir of fs.readdirSync(ROOT)) {
  const d = path.join(ROOT, dir);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!/^\d+-.*\.md$/.test(f) || f.endsWith('.zh.md')) continue;
    const zhPath = path.join(d, f.replace(/\.md$/, '.zh.md'));
    if (!fs.existsSync(zhPath)) { missing.push(dir + '/' + f); continue; }
    pairs++;
    const en = stats(fs.readFileSync(path.join(d, f), 'utf8'));
    const zh = stats(fs.readFileSync(zhPath, 'utf8'));
    const where = dir + '/' + f;
    const cmp = (k, label) => { if (en[k] !== zh[k]) problems.push(`${where}: ${label} ${en[k]} → ${zh[k]}`); };
    cmp('fmKeys', 'frontmatter keys');
    cmp('slug', 'slug changed —');
    cmp('order', 'order changed —');
    cmp('embed', 'embed changed —');
    cmp('headings', 'heading count');
    cmp('quizzes', 'quiz block count');
    cmp('corrects', '[correct] marker count');
    cmp('tables', 'table count');
    cmp('fences', 'fence count');
    cmp('embeds', '<ontology-embed> count');
    if (en.quizzes !== zh.corrects && zh.quizzes > 0 && zh.corrects !== zh.quizzes) {
      problems.push(`${where}: ${zh.quizzes} quizzes but ${zh.corrects} [correct] markers`);
    }
    if (!zh.hasCJK) problems.push(`${where}: translation contains no Chinese characters`);

    // Render both with the site's own renderer. CJK sitting directly against
    // * / ** is the classic emphasis trap — catch any marker that survives as
    // a literal asterisk on the page, and any quiz/table lost in rendering.
    const enH = renderMarkdown(fs.readFileSync(path.join(d, f), 'utf8'));
    const zhH = renderMarkdown(fs.readFileSync(zhPath, 'utf8'));
    const strip = h => h.replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code>[\s\S]*?<\/code>/g, '');
    const stray = (strip(zhH).match(/\*/g) || []).length;
    if (stray) problems.push(`${where}: ${stray} literal '*' left in rendered zh (CJK emphasis trap)`);
    const cnt = (h, re) => (h.match(re) || []).length;
    // Emphasis counts may legitimately differ — e.g. "**Source and target**"
    // becomes "**源**和**目标**" in Chinese. Only flag a large divergence,
    // which would suggest markers were lost rather than restructured.
    const eb = cnt(enH, /<strong>/g), zb = cnt(zhH, /<strong>/g);
    if (eb && Math.abs(eb - zb) > Math.max(2, eb * 0.25)) problems.push(`${where}: bold count ${eb} → ${zb}`);
    else if (eb !== zb) warnings.push(`${where}: bold ${eb} → ${zb} (restructured, fine)`);
    if (cnt(enH, /class="quiz"/g) !== cnt(zhH, /class="quiz"/g)) problems.push(`${where}: rendered quiz count differs`);
    if (cnt(enH, /<table>/g) !== cnt(zhH, /<table>/g)) problems.push(`${where}: rendered table count differs`);

    // The load-bearing rule: identifiers must survive untranslated. Compare the
    // multiset of inline code spans, and fail outright on CJK inside one —
    // a translated `loanId` would silently break the schema the reader is
    // learning. (Gap found by mutation-testing; the structural checks missed it.)
    const spans = src => (src.match(/`[^`\n]+`/g) || []).sort();
    const enSpans = spans(fs.readFileSync(path.join(d, f), 'utf8'));
    const zhSpans = spans(fs.readFileSync(zhPath, 'utf8'));
    const cjkSpan = zhSpans.filter(sp => /[一-鿿]/.test(sp));
    if (cjkSpan.length) problems.push(`${where}: Chinese inside code span(s): ${cjkSpan.slice(0, 3).join(' ')}`);
    if (enSpans.join('') !== zhSpans.join('')) {
      const missingSp = enSpans.filter(x => !zhSpans.includes(x));
      const addedSp = zhSpans.filter(x => !enSpans.includes(x));
      if (missingSp.length || addedSp.length) {
        problems.push(`${where}: code spans differ — missing ${JSON.stringify(missingSp.slice(0, 3))} added ${JSON.stringify(addedSp.slice(0, 3))}`);
      }
    }
  }
}

console.log(`pairs checked: ${pairs}`);
if (missing.length) console.log('MISSING translation:', missing);
if (warnings.length) console.log('notes:\n  ' + warnings.join('\n  '));
console.log(problems.length ? 'PROBLEMS:\n  ' + problems.join('\n  ') : 'structure: all pairs consistent');
if (problems.length || missing.length) process.exit(1);
