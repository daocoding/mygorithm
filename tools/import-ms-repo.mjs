#!/usr/bin/env node
// Import pipeline: microsoft/Ontology-Playground → mygorithm site content.
// Everything content-bearing comes across: every official ontology (with step
// versions), every community ontology, the full learn curriculum, raw RDFs,
// and the reference dataset. Re-run against a fresh checkout to sync upstream.
//
// Usage: node tools/import-ms-repo.mjs <path-to-repo-checkout>
// Writes: site/gen/catalog-index.js, site/gen/onto/<slug>.json,
//         site/gen/learn.js, site/catalogue/**, site/learn/**, site/reference/**

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join, basename } from 'node:path';

const REPO = process.argv[2];
if (!REPO || !existsSync(join(REPO, 'catalogue'))) {
  console.error('usage: node tools/import-ms-repo.mjs <repo-checkout-path>');
  process.exit(1);
}
const SITE = join(new URL('..', import.meta.url).pathname, 'site');

// zh framing for entries we curate (dual-authored; reproduced community
// entries stay in their authors' English per the fidelity rule).
const ZH = {
  'cosmic-coffee':        { d: '零售', z: '一家咖啡连锁：顾客、订单、商品、门店、供应商，以及其间的货运。' },
  'ecommerce':            { d: '电商', z: '线上零售：买家、商品、购物车、订单与评价。' },
  'healthcare':           { d: '医疗', z: '患者照护：医护、预约、诊断与处方。' },
  'finance':              { d: '金融', z: '金融服务：客户、账户、交易、贷款与投资。' },
  'manufacturing':        { d: '制造', z: '一条产线：机器、传感器、工单、零件与质检。' },
  'university':           { d: '教育', z: '一所大学：学生、教授、课程、院系与选课。' },
  'fibo-loans':           { d: '金融实验室', z: 'FIBO 贷款实验室：从贷款三角到抵押、还款计划与风险分类，逐步织成。' },
  'fibo-risk':            { d: '金融实验室', z: 'FIBO 风险实验室：行业分类、地理层级、贷款分级与监管语境。' },
  'iq-lab-retail':        { d: '零售实验室', z: '零售供应链实验室：从核心商务实体到履约、库存与促销，八步织成完整链路。' },
  'zava-grove-to-shelf':  { d: '冷链实验室', z: 'Zava 从果园到货架：种植、冷链物流、零售订单与可持续性的语义冷链。' }
};

// Display order: the six classics, then the labs, then community (a-z).
const OFFICIAL_ORDER = ['cosmic-coffee', 'ecommerce', 'healthcare', 'finance', 'manufacturing', 'university', 'fibo-loans', 'fibo-risk', 'iq-lab-retail', 'zava-grove-to-shelf'];

// Courses ship alphabetically in learn.json, which buries the beginner's
// on-ramp. Order them the way someone would actually take them: fundamentals,
// then the domain paths, then the advanced labs.
// Course-level 中文 — authored, not machine-translated (module-level zh is
// lifted from each .zh.md's own frontmatter).
const COURSE_ZH = {
  'ontology-fundamentals':       { t: '本体基础', d: '从第一性原理到动手设计——理解并构建本体所需要的一切。' },
  'cosmic-coffee-path':          { t: 'Fourth Coffee 咖啡连锁', d: '从零织出一家咖啡连锁的本体：顾客、订单、商品、门店、供应商与货运。' },
  'ecommerce-path':              { t: '电商平台', d: '线上零售的完整模型：买家、商品、购物车、订单与评价。' },
  'healthcare-path':             { t: '医疗系统', d: '患者照护建模：医护、预约、诊断与处方。' },
  'finance-path':                { t: '银行与金融', d: '金融服务建模：客户、账户、交易、贷款与投资。' },
  'manufacturing-path':          { t: '智能制造', d: '一条产线的本体：机器、传感器、工单、零件与质检。' },
  'university-path':             { t: '大学系统', d: '一所高校的本体：学生、教授、课程、院系与选课。' },
  'hr-system-path':              { t: '人力资源系统', d: '为 HR 平台建模：员工、部门、岗位、任职与绩效评估。' },
  'supply-chain-disruption-path':{ t: '供应链中断与风险传导', d: '主动式风险管理：为供应商中断如何沿着零部件与产品线层层传导建模，并用本体驱动的数据智能体自动决策缓解措施。' },
  'iq-lab-retail-supply-chain':  { t: 'IQ 实验室：零售供应链', d: '逐步织出一条完整的零售供应链本体——从核心商务实体，到履约、库存与促销。' },
  'zava-grove-to-shelf':         { t: 'Zava 从果园到货架：语义冷链', d: '一步步织出 Zava 的全链条本体——从种植者与农场，经冷链物流，直到零售订单与可持续性。' },
  'fibo-loans-lab':              { t: 'FIBO 贷款实验室', d: '从贷款三角出发，逐步加入抵押品、还款计划、贷后服务与风险分类。' },
  'fibo-risk-lab':               { t: 'FIBO 风险管理实验室', d: '行业分类、地理层级、贷款分级与监管语境，构成完整的风险模型。' }
};

const COURSE_ORDER = [
  'ontology-fundamentals',
  'cosmic-coffee-path', 'ecommerce-path', 'healthcare-path', 'finance-path',
  'manufacturing-path', 'university-path', 'hr-system-path',
  'supply-chain-disruption-path',
  'iq-lab-retail-supply-chain', 'zava-grove-to-shelf', 'fibo-loans-lab', 'fibo-risk-lab'
];

const CARD = { 'one-to-one': '1 : 1', 'one-to-many': '1 : N', 'many-to-one': 'N : 1', 'many-to-many': 'N : N' };

// course index is read up front so catalogue naming can borrow from it
const LEARN_META = JSON.parse(readFileSync(join(REPO, 'public', 'learn.json'), 'utf8')).courses;

const localName = (uri) => (uri || '').split(/[#/]/).filter(Boolean).pop() || '';
const attr = (block, re) => { const m = block.match(re); return m ? m[1].trim() : ''; };
const text = (block, tag) => attr(block, new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>'));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function parseRdf(xml, file) {
  const grab = (tag) => {
    const out = []; const re = new RegExp('<owl:' + tag + '\\b[^>]*(?:/>|>[\\s\\S]*?</owl:' + tag + '>)', 'g');
    let m; while ((m = re.exec(xml))) out.push(m[0]); return out;
  };
  const raw = { cls: (xml.match(/<owl:Class\b/g) || []).length, obj: (xml.match(/<owl:ObjectProperty\b/g) || []).length, dat: (xml.match(/<owl:DatatypeProperty\b/g) || []).length };
  const classes = {}; const order = [];
  grab('Class').forEach(b => {
    const about = attr(b, /rdf:(?:about|ID)="([^"]+)"/); if (!about) return;
    const id = localName(about).toLowerCase(); if (classes[id]) return;
    classes[id] = { id, label: decode(text(b, 'rdfs:label') || localName(about)), desc: decode(text(b, 'rdfs:comment') || ''), icon: text(b, 'ont:icon') || '', props: {} };
    order.push(id);
  });
  grab('DatatypeProperty').forEach(b => {
    const dom = localName(attr(b, /rdfs:domain[^>]*rdf:resource="([^"]+)"/)).toLowerCase();
    const c = classes[dom]; if (!c) return;
    const name = decode(text(b, 'rdfs:label') || localName(attr(b, /rdf:(?:about|ID)="([^"]+)"/)));
    const type = text(b, 'ont:propertyType') || localName(attr(b, /rdfs:range[^>]*rdf:resource="([^"]+)"/)) || 'string';
    const unit = text(b, 'ont:unit'); const enums = text(b, 'ont:enumValues');
    const isId = /ont:isIdentifier[^>]*>\s*true/.test(b);
    let v = type;
    if (isId) v += ' · ID';
    else if (unit) v += ' · ' + unit;
    else if (enums) v += ' · ' + enums.split(',').length + ' values';
    c.props[name] = v;
  });
  const edges = []; let skipped = 0;
  grab('ObjectProperty').forEach(b => {
    let from = (text(b, 'ont:fromEntityId') || localName(attr(b, /rdfs:domain[^>]*rdf:resource="([^"]+)"/))).toLowerCase();
    let to = (text(b, 'ont:toEntityId') || localName(attr(b, /rdfs:range[^>]*rdf:resource="([^"]+)"/))).toLowerCase();
    const lbl = decode(text(b, 'rdfs:label') || localName(attr(b, /rdf:(?:about|ID)="([^"]+)"/)));
    if (!classes[from] || !classes[to]) { skipped++; return; }
    edges.push({ from, to, lbl, card: CARD[text(b, 'ont:cardinality')] || '' });
  });
  const n = order.map(id => { const c = classes[id]; return { id: c.id, label: c.label, desc: c.desc, props: c.props }; });
  const parsed = { cls: n.length, obj: edges.length, dat: n.reduce((k, x) => k + Object.keys(x.props).length, 0) };
  console.log(`  ${basename(file)}: classes ${parsed.cls}/${raw.cls} · relations ${parsed.obj}/${raw.obj} (skipped ${skipped}) · props ${parsed.dat}/${raw.dat}`);
  return { n, e: edges, raw, parsed };
}

const meta = (dir) => { try { return JSON.parse(readFileSync(join(dir, 'metadata.json'), 'utf8')); } catch { return {}; } };
const rdfIn = (dir) => readdirSync(dir).filter(f => f.endsWith('.rdf')).map(f => join(dir, f))[0];

// Translations (<name>.zh.md) are OUR work, not the upstream repo's — hold them
// across the wipe so a re-import can never destroy them.
const heldZh = new Map();
const learnDir = join(SITE, 'learn');
if (existsSync(learnDir)) {
  for (const course of readdirSync(learnDir)) {
    const cd = join(learnDir, course);
    if (!statSync(cd).isDirectory()) continue;
    for (const f of readdirSync(cd)) {
      if (f.endsWith('.zh.md')) heldZh.set(course + '/' + f, readFileSync(join(cd, f)));
    }
  }
}
if (heldZh.size) console.log(`holding ${heldZh.size} translation files across re-import`);

rmSync(join(SITE, 'gen'), { recursive: true, force: true });
rmSync(join(SITE, 'catalogue'), { recursive: true, force: true });
rmSync(learnDir, { recursive: true, force: true });
mkdirSync(join(SITE, 'gen', 'onto'), { recursive: true });

// ---------- official catalogue (grouping step dirs under base slugs) ----------
console.log('official:');
const offDir = join(REPO, 'catalogue', 'official');
const offDirs = readdirSync(offDir).filter(d => statSync(join(offDir, d)).isDirectory());
const bases = {};
offDirs.forEach(d => {
  const m = d.match(/^(.*?)-step-(\d+)$/);
  const base = m ? m[1] : d;
  const norm = base === 'iq-lab-retail' || base.startsWith('iq-lab-retail') ? 'iq-lab-retail' : base;
  bases[norm] = bases[norm] || { full: null, steps: [] };
  if (m) bases[norm].steps.push({ num: +m[2], dir: join(offDir, d) });
  else bases[norm].full = join(offDir, d);
});
const index = [];
for (const slug of Object.keys(bases)) {
  const b = bases[slug]; b.steps.sort((x, y) => x.num - y.num);
  const mainDir = b.full || b.steps[b.steps.length - 1].dir;
  const md = meta(mainDir);
  // Labs that ship only step directories inherit the final step's title
  // ("FIBO Loans Lab — Step 4: Risk Classifiers"); strip that suffix and take
  // the whole-lab description from the matching course.
  if (!b.full) {
    md.name = (md.name || slug).replace(/\s*[—–-]\s*Step\s*\d+.*$/i, '').trim();
    const courseMeta = LEARN_META.find(c => c.slug.startsWith(slug) || slug.startsWith(c.slug.replace(/-(path|lab)$/, '')));
    if (courseMeta) md.description = courseMeta.description || md.description;
  }
  const finalParsed = parseRdf(readFileSync(rdfIn(mainDir), 'utf8'), rdfIn(mainDir));
  const steps = [];
  for (const st of b.steps) {
    const sm = meta(st.dir);
    const p = parseRdf(readFileSync(rdfIn(st.dir), 'utf8'), rdfIn(st.dir));
    steps.push({ num: st.num, name: sm.name || ('Step ' + st.num), n: p.n, e: p.e });
  }
  // copy raw RDFs
  [b.full, ...b.steps.map(s => s.dir)].filter(Boolean).forEach(d => {
    const dst = join(SITE, 'catalogue', 'official', basename(d)); mkdirSync(dst, { recursive: true });
    copyFileSync(rdfIn(d), join(dst, basename(rdfIn(d))));
    if (existsSync(join(d, 'metadata.json'))) copyFileSync(join(d, 'metadata.json'), join(dst, 'metadata.json'));
  });
  writeFileSync(join(SITE, 'gen', 'onto', slug + '.json'), JSON.stringify({ final: { n: finalParsed.n, e: finalParsed.e }, steps: steps.map(s => ({ name: s.name, n: s.n, e: s.e })) }));
  index.push({
    slug, group: 'official', name: md.name || slug, desc: md.description || '',
    domainZh: (ZH[slug] || {}).d || '', descZh: (ZH[slug] || {}).z || '',
    icon: md.icon || '', category: md.category || '', entities: finalParsed.n.length, relationships: finalParsed.e.length,
    stepCount: steps.length, rdf: 'catalogue/official/' + basename(mainDir) + '/' + basename(rdfIn(mainDir))
  });
}

// ---------- community catalogue ----------
console.log('community:');
const comDir = join(REPO, 'catalogue', 'community');
const community = [];
readdirSync(comDir).filter(d => statSync(join(comDir, d)).isDirectory()).forEach(author => {
  readdirSync(join(comDir, author)).filter(d => statSync(join(comDir, author, d)).isDirectory()).forEach(name => {
    const dir = join(comDir, author, name);
    const rdf = rdfIn(dir); if (!rdf) return;
    const md = meta(dir);
    const slug = 'c-' + name;
    const p = parseRdf(readFileSync(rdf, 'utf8'), rdf);
    if (!p.n.length) { console.log(`  !! ${author}/${name}: no classes parsed — listed with RDF link only`); }
    const dst = join(SITE, 'catalogue', 'community', author, name); mkdirSync(dst, { recursive: true });
    copyFileSync(rdf, join(dst, basename(rdf)));
    if (existsSync(join(dir, 'metadata.json'))) copyFileSync(join(dir, 'metadata.json'), join(dst, 'metadata.json'));
    writeFileSync(join(SITE, 'gen', 'onto', slug + '.json'), JSON.stringify({ final: { n: p.n, e: p.e }, steps: [] }));
    community.push({
      slug, group: 'community', name: md.name || name, desc: md.description || '', domainZh: '', descZh: '',
      icon: md.icon || '', category: md.category || '', author: md.author || author,
      entities: p.n.length, relationships: p.e.length, stepCount: 0,
      rdf: 'catalogue/community/' + author + '/' + name + '/' + basename(rdf)
    });
  });
});
community.sort((a, b) => a.name.localeCompare(b.name));

const ordered = OFFICIAL_ORDER.map(s => index.find(x => x.slug === s)).filter(Boolean)
  .concat(index.filter(x => !OFFICIAL_ORDER.includes(x.slug)))
  .concat(community);
writeFileSync(join(SITE, 'gen', 'catalog-index.js'),
  '// GENERATED by tools/import-ms-repo.mjs — do not edit by hand.\n' +
  'export const CATALOG = ' + JSON.stringify(ordered, null, 1) + ';\n');

// ---------- learn curriculum ----------
console.log('learn:');
const learnIdx = JSON.parse(readFileSync(join(REPO, 'public', 'learn.json'), 'utf8'));
const courses = [];
const unresolvedEmbeds = [];
for (const c of learnIdx.courses) {
  const srcDir = join(REPO, 'content', 'learn', c.slug);
  const files = readdirSync(srcDir).filter(f => /^\d+-.*\.md$/.test(f)).sort();
  const dstDir = join(SITE, 'learn', c.slug); mkdirSync(dstDir, { recursive: true });
  const articles = [];
  for (const a of c.articles) {
    const file = files.find(f => f.replace(/^\d+-/, '').replace(/\.md$/, '') === a.slug) || files[a.order - 1];
    if (!file) { console.log(`  !! ${c.slug}/${a.slug}: no file matched`); continue; }
    copyFileSync(join(srcDir, file), join(dstDir, file));
    // restore our translation next to the English source, and lift its
    // frontmatter title/description so the UI can label modules in 中文
    const zhKey = c.slug + '/' + file.replace(/\.md$/, '.zh.md');
    let titleZh = '', descZh = '', zhFile = '';
    if (heldZh.has(zhKey)) {
      const buf = heldZh.get(zhKey);
      writeFileSync(join(dstDir, file.replace(/\.md$/, '.zh.md')), buf);
      const zfm = buf.toString('utf8').match(/^---\n([\s\S]*?)\n---/);
      if (zfm) {
        titleZh = ((zfm[1].match(/^title:\s*(.+)$/m) || [, ''])[1] || '').replace(/^["']|["']$/g, '').trim();
        descZh = ((zfm[1].match(/^description:\s*(.+)$/m) || [, ''])[1] || '').replace(/^["']|["']$/g, '').trim();
      }
      zhFile = 'learn/' + c.slug + '/' + file.replace(/\.md$/, '.zh.md');
    }
    const fm = readFileSync(join(srcDir, file), 'utf8').match(/^---\n([\s\S]*?)\n---/);
    const embed = ((fm ? (fm[1].match(/^embed:\s*(.+)$/m) || [])[1] : '') || '').trim();
    // Resolve embed → {slug, step} at build time so the runtime never parses
    // these strings, and an unresolvable reference fails the build loudly.
    let ref = null;
    if (embed) {
      const m = embed.match(/^official\/(.+?)(?:-step-(\d+))?$/);
      if (m) {
        const norm = m[1].startsWith('iq-lab-retail') ? 'iq-lab-retail' : m[1];
        ref = { slug: norm, step: m[2] ? +m[2] : 0 };
      } else {
        const cm = embed.match(/^community\/[^/]+\/(.+)$/);
        if (cm) ref = { slug: 'c-' + cm[1], step: 0 };
      }
      if (!ref || !existsSync(join(SITE, 'gen', 'onto', ref.slug + '.json'))) {
        unresolvedEmbeds.push(`${c.slug}/${a.slug} → ${embed}`);
        ref = null;
      }
    }
    articles.push({ slug: a.slug, title: a.title, titleZh, desc: a.description || '', descZh, file: 'learn/' + c.slug + '/' + file, fileZh: zhFile, embed, ref });
  }
  const cz = COURSE_ZH[c.slug] || {};
  courses.push({ slug: c.slug, title: c.title, titleZh: cz.t || '', desc: c.description || '', descZh: cz.d || '', type: c.type || 'path', icon: c.icon || '', articles });
  console.log(`  ${c.slug}: ${articles.length} modules`);
}
const orderedCourses = COURSE_ORDER.map(s => courses.find(c => c.slug === s)).filter(Boolean)
  .concat(courses.filter(c => !COURSE_ORDER.includes(c.slug)));
if (orderedCourses.length !== courses.length) {
  console.error('FAIL: course ordering dropped entries'); process.exit(1);
}
writeFileSync(join(SITE, 'gen', 'learn.js'),
  '// GENERATED by tools/import-ms-repo.mjs — do not edit by hand.\n' +
  'export const COURSES = ' + JSON.stringify(orderedCourses, null, 1) + ';\n');

// ---------- reference data ----------
if (existsSync(join(REPO, 'data', 'reference'))) {
  const dst = join(SITE, 'reference'); mkdirSync(dst, { recursive: true });
  readdirSync(join(REPO, 'data', 'reference')).forEach(f => copyFileSync(join(REPO, 'data', 'reference', f), join(dst, f)));
  console.log('reference: copied ' + readdirSync(join(REPO, 'data', 'reference')).length + ' files');
}

if (unresolvedEmbeds.length) {
  console.error('\nFAIL: unresolved course embeds (every module embed must map to an imported ontology):');
  unresolvedEmbeds.forEach(u => console.error('  !! ' + u));
  process.exit(1);
}

const totalSteps = ordered.reduce((n, c) => n + c.stepCount, 0);
const totalModules = courses.reduce((n, c) => n + c.articles.length, 0);
const withEmbed = courses.reduce((n, c) => n + c.articles.filter(a => a.ref).length, 0);
console.log(`\nDONE: ${ordered.filter(x => x.group === 'official').length} official (+${totalSteps} step versions) · ${community.length} community · ${courses.length} courses / ${totalModules} modules (${withEmbed} with resolved embeds)`);
