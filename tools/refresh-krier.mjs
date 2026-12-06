#!/usr/bin/env node
// Rebuild the Krier study map from local-catalogue into site/gen and the
// catalogue index. Same parse as tools/import-ms-repo.mjs (legible colors,
// zh sidecar, clusters). Does not touch the Microsoft import.
//
//   node tools/refresh-krier.mjs

import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KRIER_SLUG, KRIER_CATALOG } from '../site/krier.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'local-catalogue/community/mygorithm/intelligence-as-a-resource');
const SITE = join(ROOT, 'site');

const localName = (uri) => (uri || '').split(/[#/]/).filter(Boolean).pop() || '';
const attr = (block, re) => { const m = block.match(re); return m ? m[1].trim() : ''; };
const text = (block, tag) => attr(block, new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>'));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function legible(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '';
  const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  const L = 0.62 + 0.16 * l;
  const c = (1 - Math.abs(2 * L - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), q = L - c / 2;
  const [r2, g2, b2] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const tx = (v) => Math.round((v + q) * 255).toString(16).padStart(2, '0');
  return '#' + tx(r2) + tx(g2) + tx(b2);
}

export function parseRdf(xml) {
  const grab = (tag) => {
    const out = []; const re = new RegExp('<owl:' + tag + '\\b[^>]*(?:/>|>[\\s\\S]*?</owl:' + tag + '>)', 'g');
    let m; while ((m = re.exec(xml))) out.push(m[0]); return out;
  };
  const classes = {}; const order = [];
  grab('Class').forEach(b => {
    const about = attr(b, /rdf:(?:about|ID)="([^"]+)"/); if (!about) return;
    const id = localName(about).toLowerCase(); if (classes[id]) return;
    classes[id] = { id, label: decode(text(b, 'rdfs:label') || localName(about)), desc: decode(text(b, 'rdfs:comment') || ''), c: legible(text(b, 'ont:color')), props: {} };
    order.push(id);
  });
  const edges = [];
  grab('ObjectProperty').forEach(b => {
    const from = (text(b, 'ont:fromEntityId') || localName(attr(b, /rdfs:domain[^>]*rdf:resource="([^"]+)"/))).toLowerCase();
    const to = (text(b, 'ont:toEntityId') || localName(attr(b, /rdfs:range[^>]*rdf:resource="([^"]+)"/))).toLowerCase();
    const lbl = decode(text(b, 'rdfs:label') || localName(attr(b, /rdf:(?:about|ID)="([^"]+)"/)));
    if (!classes[from] || !classes[to]) return;
    edges.push({ from, to, lbl, card: '' });
  });
  const n = order.map(id => {
    const c = classes[id];
    return { id: c.id, label: c.label, desc: c.desc, props: c.props, ...(c.c ? { c: c.c } : {}) };
  });
  return { n, e: edges };
}

export function buildOnto() {
  const xml = readFileSync(join(SRC, 'intelligence-as-a-resource.rdf'), 'utf8');
  const zh = JSON.parse(readFileSync(join(SRC, 'intelligence-as-a-resource.zh.json'), 'utf8'));
  const md = JSON.parse(readFileSync(join(SRC, 'metadata.json'), 'utf8'));
  const p = parseRdf(xml);
  const errors = [];
  p.n.forEach(node => {
    const z = (zh.classes || {})[node.id];
    if (!z || !z.l || !z.d) errors.push('missing zh for ' + node.id);
    else { node.zh = z.l; node.zhDesc = z.d; }
  });
  const used = [...new Set(p.e.map(e => e.lbl))];
  used.forEach(v => { if (!zh.verbs[v]) errors.push('missing verb zh ' + v); });
  Object.keys(zh.verbs).forEach(v => { if (!used.includes(v)) errors.push('extra verb zh ' + v); });
  const seen = {};
  (zh.clusters || []).forEach(cl => cl.ids.forEach(id => {
    if (seen[id]) errors.push(id + ' in two clusters');
    seen[id] = cl.en;
    if (!p.n.some(x => x.id === id)) errors.push('unknown cluster id ' + id);
  }));
  p.n.forEach(x => { if (!seen[x.id]) errors.push(x.id + ' in no cluster'); });
  if (errors.length) throw new Error(errors.join('\n'));
  const clusters = zh.clusters.map(cl => ({ en: cl.en, zh: cl.zh, c: (p.n.find(x => x.id === cl.ids[0]) || {}).c || '' }));
  const json = { final: { n: p.n, e: p.e }, steps: [], verbsZh: zh.verbs, clusters };
  const catalog = {
    slug: KRIER_SLUG,
    group: 'teamapex',
    name: md.name,
    desc: md.description,
    nameZh: KRIER_CATALOG.nameZh,
    domainZh: KRIER_CATALOG.domainZh,
    descZh: KRIER_CATALOG.descZh,
    icon: md.icon || '',
    category: md.category || '',
    author: md.author || 'mygorithm',
    entities: p.n.length,
    relationships: p.e.length,
    stepCount: 0,
    rdf: 'catalogue/community/mygorithm/intelligence-as-a-resource/intelligence-as-a-resource.rdf'
  };
  return { json, catalog };
}

function upsertCatalog(src, entry) {
  const block = JSON.stringify(entry, null, 1).split('\n').map(l => ' ' + l).join('\n');
  const re = new RegExp(' \\{\\n  "slug": "' + entry.slug + '"[\\s\\S]*?\\n \\}');
  if (re.test(src)) return src.replace(re, block);
  const at = src.indexOf('  "slug": "c-learning-ontology"');
  if (at < 0) throw new Error('catalog anchor c-learning-ontology missing');
  const objStart = src.lastIndexOf('\n {', at);
  return src.slice(0, objStart) + '\n' + block + ',' + src.slice(objStart);
}

function main() {
  const { json, catalog } = buildOnto();
  const ontoPath = join(SITE, 'gen/onto', KRIER_SLUG + '.json');
  writeFileSync(ontoPath, JSON.stringify(json));
  const dst = join(SITE, 'catalogue/community/mygorithm/intelligence-as-a-resource');
  mkdirSync(dst, { recursive: true });
  copyFileSync(join(SRC, 'intelligence-as-a-resource.rdf'), join(dst, 'intelligence-as-a-resource.rdf'));
  copyFileSync(join(SRC, 'metadata.json'), join(dst, 'metadata.json'));
  const indexPath = join(SITE, 'gen/catalog-index.js');
  const next = upsertCatalog(readFileSync(indexPath, 'utf8'), catalog);
  writeFileSync(indexPath, next);
  console.log(`krier: ${catalog.entities} entities · ${catalog.relationships} relationships → ${KRIER_SLUG}.json`);
}

const isMain = process.argv[1] && process.argv[1].endsWith('refresh-krier.mjs');
if (isMain) main();
