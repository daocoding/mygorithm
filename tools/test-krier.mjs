// The Krier study map stays faithful to the paper and to the catalogue pipeline:
// RDF, Chinese sidecar, generated JSON, and both languages of the playground copy
// describe the same concepts. Paraphrase only — no long quotations.
import { readFileSync } from 'node:fs';
import { STR } from '../site/i18n.js';
import { KRIER_SLUG, KRIER_LENS, KRIER_CANON, KRIER_CATALOG, KRIER_LINKS, KRIER_COPY } from '../site/krier.js';
import { buildOnto } from './refresh-krier.mjs';

const problems = [];
const fail = (m) => problems.push(m);

const keys = (o) => Object.keys(o).sort().join('|');
const walk = (a, b, at) => {
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      fail(at + ': array length ' + (a && a.length) + ' → ' + (b && b.length));
      return;
    }
    a.forEach((x, i) => { if (x && typeof x === 'object') walk(x, b[i], at + '[' + i + ']'); });
    return;
  }
  if (!a || !b || typeof a !== 'object') return;
  if (keys(a) !== keys(b)) fail(at + ': keys ' + keys(a) + ' → ' + keys(b));
  Object.keys(a).forEach(k => {
    if (a[k] && typeof a[k] === 'object') walk(a[k], b[k], at + '.' + k);
  });
};
walk(KRIER_COPY.en, KRIER_COPY.zh, 'copy');
walk(STR.en, STR.zh, 'STR');
if (STR.en.krier !== KRIER_COPY.en || STR.zh.krier !== KRIER_COPY.zh) fail('STR.krier is not KRIER_COPY');

const CJK = /[\u4e00-\u9fff\u3400-\u4dbf]/;
const BAD = new RegExp(CJK.source + '\\s*[,:;?!]');
const scan = (v, at) => {
  if (typeof v === 'string') {
    if (BAD.test(v)) fail(at + ': half-width punctuation after CJK');
    if (v.includes('"') || v.includes('“') || v.includes('”')) fail(at + ': quotation mark');
    const corners = v.match(/「[^」]*」/g) || [];
    corners.forEach(c => { if ([...c].length > 10) fail(at + ': long corner quote ' + c); });
    if (at.startsWith('zh') && !CJK.test(v) && v.length > 2 && !/^(#|p\.|pp\.|CC |0|RLHF|API|CAIS|AGI)/.test(v) && !/^#/.test(v) && !/^[0-9#]/.test(v)) {
      // short tokens (ids, hex, page labels that are structural) are allowed;
      // a Chinese field with no Chinese at all is not, unless it is a shared token.
      if (!/^(layer\d|service|rsi|ecosystem|harness|boundary|principal|#[0-9a-f]{6}|0[1-5])$/i.test(v)) {
        fail(at + ': zh string has no Chinese: ' + v.slice(0, 40));
      }
    }
  } else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => scan(x, at + '.' + k));
};
scan(KRIER_COPY.zh, 'zh');
scan(KRIER_CATALOG.descZh, 'catalog.descZh');

const side = JSON.parse(readFileSync('local-catalogue/community/mygorithm/intelligence-as-a-resource/intelligence-as-a-resource.zh.json', 'utf8'));
scan(side, 'sidecar');

if (KRIER_COPY.en.precepts.length !== 6) fail('expected 6 precepts');
if (KRIER_COPY.en.layers.length !== 5) fail('expected 5 layers');
if (KRIER_COPY.en.frameCreature.points.length !== 3 || KRIER_COPY.en.frameResource.points.length !== 3) fail('each frame needs 3 points');
KRIER_CANON.forEach(id => {
  const r = KRIER_COPY.en.readings[id];
  const z = KRIER_COPY.zh.readings[id];
  if (!r || !z) fail('missing reading ' + id);
  else {
    if (r.creature.length < 80 || r.resource.length < 80) fail(id + ' reading too short');
    if (!/^pp?\. /.test(r.p)) fail(id + ' en page ref');
    if (!/^第 /.test(z.p)) fail(id + ' zh page ref');
  }
});
if (keys(KRIER_COPY.en.readings) !== KRIER_CANON.slice().sort().join('|') && keys(KRIER_COPY.en.readings) !== [...KRIER_CANON].sort().join('|')) {
  // keys() already sorts
}
if (keys(KRIER_COPY.en.readings) !== [...KRIER_CANON].sort().join('|')) fail('readings keys are not the six canonical concepts');

KRIER_COPY.en.precepts.forEach((p, i) => {
  if (p.focus !== KRIER_COPY.zh.precepts[i].focus) fail('precept focus drifted ' + i);
  if (!KRIER_LENS[p.focus]) fail('precept focus unknown ' + p.focus);
  if (!/^p\. /.test(p.p)) fail('precept page ' + i);
});
KRIER_COPY.en.layers.forEach((L, i) => {
  const z = KRIER_COPY.zh.layers[i];
  if (L.id !== z.id || L.n !== z.n || L.c !== z.c) fail('layer identity drifted ' + L.id);
  if (!/^#([0-9a-f]{6})$/i.test(L.c)) fail('layer color ' + L.id);
  if (!/^p\. 5$/.test(L.p)) fail('layer page ' + L.id);
});

const built = buildOnto();
const disk = JSON.parse(readFileSync('site/gen/onto/' + KRIER_SLUG + '.json', 'utf8'));
if (JSON.stringify(built.json) !== JSON.stringify(disk)) fail('ontology JSON is stale — run node tools/refresh-krier.mjs');

const ids = new Set(disk.final.n.map(n => n.id));
Object.keys(KRIER_LENS).forEach(id => { if (!ids.has(id)) fail('lens id missing from graph: ' + id); });
disk.final.n.forEach(n => {
  if (!KRIER_LENS[n.id]) fail('graph node has no lens: ' + n.id);
  if (!/Pages? /.test(n.desc)) fail(n.id + ' desc has no page reference');
  if (!/第 /.test(n.zhDesc) || !/页/.test(n.zhDesc)) fail(n.id + ' zhDesc has no page reference');
  if (KRIER_CANON.includes(n.id) && !KRIER_COPY.en.readings[n.id]) fail('canon node without reading ' + n.id);
});
if (disk.final.n.length !== 16 || disk.final.e.length !== 22) fail('unexpected graph size ' + disk.final.n.length + '/' + disk.final.e.length);

const hosts = Object.values(KRIER_LINKS).map(u => new URL(u).host);
['github.com', 'arxiv.org', 'creativecommons.org'].forEach(h => { if (!hosts.includes(h)) fail('missing link host ' + h); });
Object.values(KRIER_LINKS).forEach(u => { if (!/^https:/.test(u)) fail('link is not https ' + u); });

const index = readFileSync('site/gen/catalog-index.js', 'utf8');
if (!index.includes('"slug": "c-intelligence-as-a-resource"')) fail('catalog index missing the map');
if (!index.includes(KRIER_CATALOG.descZh)) fail('catalog descZh drifted from KRIER_CATALOG');
const importer = readFileSync('tools/import-ms-repo.mjs', 'utf8');
if (!importer.includes(KRIER_CATALOG.nameZh) || !importer.includes(KRIER_CATALOG.descZh)) fail('importer ZH table missing the map');

const app = readFileSync('site/app.js', 'utf8');
if (!/const ROUTES = \['home', 'learn', 'lesson', 'play', 'build', 'me', 'course', 'module'\]/.test(app)) fail('playground route list changed');
if (!app.includes('mygorithm.krier.v1')) fail('notes are not stored on-device');
if (/fetch\(\s*['"]https?:/.test(app)) fail('app.js fetches a remote URL');

const { CATALOG } = await import('../site/gen/catalog-index.js');
const entry = CATALOG.find(c => c.slug === KRIER_SLUG);
if (!entry) fail('CATALOG export missing the map');
else {
  if (entry.group !== 'teamapex') fail('group ' + entry.group);
  if (entry.entities !== 16 || entry.relationships !== 22) fail('catalog counts');
  if (entry.nameZh !== KRIER_CATALOG.nameZh || entry.domainZh !== KRIER_CATALOG.domainZh) fail('catalog zh wayfinding');
}

console.log(problems.length ? ('FAIL\n' + problems.join('\n')) : 'krier study map: copy, graph, catalogue, and license links agree');
if (problems.length) process.exit(1);
