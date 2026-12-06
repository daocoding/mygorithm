// mygorithm — production port of design/Mygorithm.dc.html
// Hero: the "living graph" variant (Hero 03), hard-wired per Tony's pick.
// Runtime: vendored Preact + HTM (no build step, no CDN, fully self-contained).
// The force simulation, data, and interaction logic are ported 1:1 from the
// design comp; the design tool's hero switcher is intentionally not shipped.

import { html, render, Component } from './vendor/preact-htm.module.js';
import { T, VERBS, PAL, SUG, SUG_ZH, LESSONS, LESSONS_LATER, LESSON_LIB, MAYA, HERO } from './data.js';
import { buildCoachPack } from './coachpack.js';
import { STR, VERB_ZH, initialLang } from './i18n.js';
import { KRIER_SLUG, KRIER_LENS, KRIER_LINKS } from './krier.js';
import { CATALOG } from './gen/catalog-index.js';
import { COURSES } from './gen/learn.js';
import { renderMarkdown } from './markdown.js';

// Build stamps app.js as app.js?v=HASH; runtime data fetches reuse that same
// version so a deploy can never mix a new app with cached old data.
const ASSET_V = (() => { try { return new URL(import.meta.url).search || ''; } catch (err) { return ''; } })();

// The four advanced official entries read as labs, not classics — grouped
// apart so the picker stays scannable at 27 maps.
const LAB_SLUGS = ['fibo-loans', 'fibo-risk', 'iq-lab-retail', 'zava-grove-to-shelf'];
const catBySlug = {}; CATALOG.forEach(c => { catBySlug[c.slug] = c; });
const courseBySlug = {}; COURSES.forEach(c => { courseBySlug[c.slug] = c; });

const ROUTES = ['home', 'learn', 'lesson', 'play', 'build', 'me', 'course', 'module'];
// #/play, #/play/cosmic-coffee, #/course/<slug>, #/module/<course>/<article>
const parseHash = () => {
  const parts = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  const r = parts[0] || 'home';
  if (r === 'cat') return { route: 'play', a: null, b: null };   // Catalogue retired into the Playground
  if (ROUTES.indexOf(r) < 0) return { route: 'home', a: null, b: null };
  return { route: r, a: parts[1] || null, b: parts[2] || null };
};

class App extends Component {
  constructor() {
    super();
    const h = parseHash();
    this.state = {
      lang: initialLang(),
      route: h.route, rA: h.a, rB: h.b,
      catStep: null, catQuery: '', mdHtml: '', mdLoading: false,
      lessonId: (h.route === 'lesson' && LESSON_LIB[h.a]) ? h.a : '01',
      lessonStep: 0, quiz: {}, sel: 'cur', hidden: {}, pgId: h.route === 'play' && h.a ? h.a : 'maya', buildStep: 0,
      picks: { role: [], value: [], habit: [], skill: [], person: [], goal: [] },
      ins: { role: '', value: '', habit: '', skill: '', person: '', goal: '' },
      att: {}, me: null, connect: false, linkFrom: null, verb: 'relates to', meSel: null, toast: '',
      krierView: 'map', krierLens: 'both', krierNotes: {}, krierPick: null
    };
    this.sims = {};
    this.onto = {};   // slug → parsed ontology json (lazy)
    this.mdCache = {};
    if (typeof window !== 'undefined') window.__mg = this; // layout instrumentation (layoutScore probes)
  }

  /* ---------- force simulation ---------- */
  // Ported from the design comp, then extended: label-aware collision, a
  // structure-aware seed for imported ontologies, and a world that reshapes
  // itself to the real canvas instead of letterboxing inside 980×640.

  // Widest label the node will ever wear (EN or 中文) — collision and edge
  // clamping reason about text, not just circles, so labels stop stacking.
  labelW(n) {
    const est = (t) => { let w = 0; for (const ch of String(t || '')) w += ch.charCodeAt(0) > 0x2e7f ? 12.5 : 6.6; return w; };
    return Math.max(est(n.label), est(n.zh)) + 10;
  }
  mkSim(defs, eds, w, h) {
    const allEnt = defs.length > 0 && defs.every(d => d.type === 'ent');
    let nodes;
    let tune = null;
    if (allEnt) {
      nodes = this.seedRadial(defs, eds, w, h, 0);
      // Imported ontologies should OCCUPY the canvas: longer resting springs,
      // stronger repulsion, weaker center gravity — all scaled to world area
      // per node so 5-entity and 19-entity maps both breathe.
      const cell = Math.sqrt((w * h) / Math.max(4, defs.length));
      tune = { len: Math.max(125, Math.min(215, cell * 0.92)), rep: 9200, gx: 0.0030, gy: 0.0040 };
    } else {
      const ang = { you: 0, role: -1.15, value: 0.7, habit: 1.9, skill: 3.0, person: 4.1, goal: 5.15 }, cnt = {};
      nodes = defs.map(d => {
        const k = (cnt[d.type] = (cnt[d.type] || 0) + 1);
        const a = (ang[d.type] || 0) + k * (d.type === 'ent' ? 1.05 : 0.62), rad = d.type === 'you' ? 0 : 145 + (k % 3) * 44;
        return Object.assign({ r: 12, vx: 0, vy: 0, fx: null, fy: null, x: w / 2 + Math.cos(a) * rad + ((k * 7) % 11) - 5, y: h / 2 + Math.sin(a) * rad * 0.75 + ((k * 5) % 9) - 4 }, d);
      });
    }
    nodes.forEach(n => { n.lw = this.labelW(n); });
    return Object.assign({ nodes, edges: eds.map(e => Object.assign({}, e)), w, h, alpha: 1 }, tune || {});
  }
  // Stress majorization (Kamada-Kawai style): place nodes so screen distance
  // tracks graph distance. Chains stretch into arcs, hubs open into stars,
  // separate concerns drift apart — the structure a person would draw by hand.
  // BFS-radial seeding handled hub-stars but tangled long chains (the
  // Starbucks ladder taught us that); this is the general primitive.
  stressLayout(nodes, eds, w, h, rng) {
    const n = nodes.length; if (n < 2) return;
    const idx = {}; nodes.forEach((nd, i) => { idx[nd.id] = i; });
    const adj = Array.from({ length: n }, () => []);
    eds.forEach(e => {
      if (e.from === e.to) return;
      const a = idx[e.from], b = idx[e.to]; if (a == null || b == null) return;
      adj[a].push(b); adj[b].push(a);
    });
    const D = Array.from({ length: n }, () => new Array(n).fill(-1));
    for (let s = 0; s < n; s++) {
      const q = [s]; D[s][s] = 0;
      for (let qi = 0; qi < q.length; qi++) for (const v of adj[q[qi]]) if (D[s][v] < 0) { D[s][v] = D[s][q[qi]] + 1; q.push(v); }
    }
    const comp = new Array(n).fill(-1); let nc = 0;
    for (let i = 0; i < n; i++) if (comp[i] < 0) {
      const q = [i]; comp[i] = nc;
      for (let qi = 0; qi < q.length; qi++) for (const v of adj[q[qi]]) if (comp[v] < 0) { comp[v] = nc; q.push(v); }
      nc++;
    }
    let diam = 1;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][j] > diam) diam = D[i][j];
    const L = Math.min(w, h) * 0.82 / Math.max(2, diam);
    const X = new Array(n), Y = new Array(n);
    for (let i = 0; i < n; i++) { X[i] = w / 2 + (rng() - 0.5) * w * 0.6; Y[i] = h / 2 + (rng() - 0.5) * h * 0.6; }
    for (let it = 0; it < 140; it++) {
      for (let i = 0; i < n; i++) {
        let sx = 0, sy = 0, sw = 0;
        for (let j = 0; j < n; j++) {
          if (i === j || comp[i] !== comp[j] || D[i][j] <= 0) continue;
          const wij = 1 / (D[i][j] * D[i][j]);
          const dij = D[i][j] * L;
          let dx = X[i] - X[j], dy = Y[i] - Y[j];
          const dist = Math.hypot(dx, dy) || 1e-4;
          sx += wij * (X[j] + dij * dx / dist); sy += wij * (Y[j] + dij * dy / dist); sw += wij;
        }
        if (sw > 0) { X[i] = sx / sw; Y[i] = sy / sw; }
      }
    }
    // Pack disconnected components in a row, then fit everything to the world.
    if (nc > 1) {
      const boxes = Array.from({ length: nc }, () => ({ minx: 1e9, maxx: -1e9, miny: 1e9, maxy: -1e9 }));
      for (let i = 0; i < n; i++) { const b = boxes[comp[i]]; b.minx = Math.min(b.minx, X[i]); b.maxx = Math.max(b.maxx, X[i]); b.miny = Math.min(b.miny, Y[i]); b.maxy = Math.max(b.maxy, Y[i]); }
      let ox = 0;
      const shift = boxes.map(b => { const s = { dx: ox - b.minx, dy: -(b.miny + b.maxy) / 2 }; ox += (b.maxx - b.minx) + L * 1.2; return s; });
      for (let i = 0; i < n; i++) { X[i] += shift[comp[i]].dx; Y[i] += shift[comp[i]].dy; }
    }
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    for (let i = 0; i < n; i++) { minx = Math.min(minx, X[i]); maxx = Math.max(maxx, X[i]); miny = Math.min(miny, Y[i]); maxy = Math.max(maxy, Y[i]); }
    const padX = 96, padY = 78;
    const sc = Math.min((w - 2 * padX) / Math.max(1, maxx - minx), (h - 2 * padY) / Math.max(1, maxy - miny));
    for (let i = 0; i < n; i++) {
      nodes[i].x = w / 2 + (X[i] - (minx + maxx) / 2) * sc;
      nodes[i].y = h / 2 + (Y[i] - (miny + maxy) / 2) * sc;
      nodes[i].vx = 0; nodes[i].vy = 0;
    }
  }
  // The full pipeline for any interactive graph: four deterministic stress
  // seeds, a short force settle for label spacing, keep the measured best,
  // then hill-climb residual crossings away. Catalogue maps, Maya, and the
  // first weave of Your Mygorithm all pass through here — one engine.
  optimizeSim(build, seedStr) {
    let seed = 0; for (const ch of seedStr) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let best = null, bestScore = Infinity;
    for (let k = 0; k < 4; k++) {
      const s = build();
      this.stressLayout(s.nodes, s.edges, s.w, s.h, mulberry(seed + k * 7919));
      s.nodes.forEach(n => { n.lw = this.labelW(n); });
      s.alpha = 0.35;
      for (let t = 0; t < 50 && s.alpha > 0.006; t++) this.tick(s);
      const sc = this.layoutScore(s);
      if (sc < bestScore) { bestScore = sc; best = s; }
      if (sc === 0) break;
    }
    if (bestScore > 0) {
      this.swapRefine(best, 220, mulberry(seed ^ 0x9e3779b9));
      best.alpha = 0.12;
      for (let t = 0; t < 12 && best.alpha > 0.006; t++) this.tick(best);
    }
    best.alpha = 0.08;
    return best;
  }
  // A layout the user arranged by hand beats anything we compute; a schema
  // that changed since the save (re-import, new nodes) voids it.
  restoredSim(key, build) {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('mygorithm.layout.' + key) || 'null'); } catch (err) {}
    if (!saved) return null;
    const s = build();
    let covered = 0;
    s.nodes.forEach(n => { const p = saved[n.id]; if (p) { n.x = p[0] * s.w; n.y = p[1] * s.h; covered++; } });
    if (covered === s.nodes.length) { s.alpha = 0.03; return s; }
    try { localStorage.removeItem('mygorithm.layout.' + key); } catch (err) {}
    return null;
  }
  buildPlaySim() {
    const build = () => this.mkSim(MAYA.n, MAYA.e, 980, this.worldH || 640);
    return this.restoredSim('play', build) || this.optimizeSim(build, 'maya');
  }
  // Hill-climb residual crossings out: try swapping node pairs, keep a swap
  // only when the measured score improves. Forces can't escape a local
  // minimum where two nodes sit on the wrong sides; a swap can.
  swapRefine(s, tries, rng) {
    let best = this.layoutScore(s);
    const ns = s.nodes;
    for (let t = 0; t < tries && best > 0; t++) {
      const i = (rng() * ns.length) | 0, j = (rng() * ns.length) | 0;
      if (i === j) continue;
      const a = ns[i], b = ns[j];
      const ax = a.x, ay = a.y; a.x = b.x; a.y = b.y; b.x = ax; b.y = ay;
      const sc = this.layoutScore(s);
      if (sc < best) best = sc;
      else { b.x = a.x; b.y = a.y; a.x = ax; a.y = ay; }
    }
  }
  // BFS-radial seed: the highest-degree node anchors the center, each BFS layer
  // sits on a concentric ellipse, and children inherit their parent's bearing.
  // Hub-shaped ontologies start close to their natural shape instead of being
  // untangled from a spiral by brute force.
  seedRadial(defs, eds, w, h, phase) {
    const deg = {}; eds.forEach(e => { if (e.from !== e.to) { deg[e.from] = (deg[e.from] || 0) + 1; deg[e.to] = (deg[e.to] || 0) + 1; } });
    const ids = defs.map(d => d.id);
    const hub = ids.slice().sort((a, b) => (deg[b] || 0) - (deg[a] || 0))[0];
    const nbr = {}; eds.forEach(e => { if (e.from === e.to) return; (nbr[e.from] = nbr[e.from] || []).push(e.to); (nbr[e.to] = nbr[e.to] || []).push(e.from); });
    const layer = { [hub]: 0 }, parent = {}, order = [hub];
    for (let qi = 0; qi < order.length; qi++) {
      (nbr[order[qi]] || []).forEach(m => { if (layer[m] === undefined) { layer[m] = layer[order[qi]] + 1; parent[m] = order[qi]; order.push(m); } });
    }
    let loose = 0;
    ids.forEach(id => { if (layer[id] === undefined) { layer[id] = 2; parent[id] = null; loose++; } });
    const byLayer = {}; ids.forEach(id => { (byLayer[layer[id]] = byLayer[layer[id]] || []).push(id); });
    const bearing = { [hub]: phase };
    const pos = {}; pos[hub] = { x: w / 2, y: h / 2 };
    const maxL = Math.max(...ids.map(id => layer[id]));
    const rx = (w / 2 - 90) / Math.max(1, maxL), ry = (h / 2 - 78) / Math.max(1, maxL);
    for (let L = 1; L <= maxL; L++) {
      const ring = (byLayer[L] || []).slice().sort((a, b) => ((bearing[parent[a]] ?? 9) - (bearing[parent[b]] ?? 9)));
      ring.forEach((id, i) => {
        const want = parent[id] != null && bearing[parent[id]] !== undefined ? bearing[parent[id]] : phase + i * 2.4;
        const spread = ring.length > 1 ? (i / ring.length) * Math.PI * 2 : 0;
        const a = ring.length > 1 ? phase + spread + (want - phase) * 0.25 : want;
        bearing[id] = a;
        pos[id] = { x: w / 2 + Math.cos(a) * rx * L, y: h / 2 + Math.sin(a) * ry * L };
      });
    }
    return defs.map((d, i) => {
      const n = Object.assign({ r: 15 }, d);
      const p = pos[d.id] || { x: w / 2 + (i % 5) * 30 - 60, y: h / 2 + (i % 4) * 26 - 39 };
      n.x = p.x + ((i * 13) % 17) - 8; n.y = p.y + ((i * 11) % 13) - 6;
      n.vx = 0; n.vy = 0; n.fx = null; n.fy = null;
      return n;
    });
  }
  simFrom(m) {
    const s = { nodes: m.nodes.map(n => Object.assign({ vx: 0, vy: 0, fx: null, fy: null, r: 12 }, n)), edges: m.edges.map(e => Object.assign({}, e)), w: 980, h: 640, alpha: 0.12 };
    s.nodes.forEach(n => { n.lw = this.labelW(n); });
    return s;
  }
  tick(s) {
    const step = (s === this.sims.lesson) ? this.state.lessonStep : 99;
    const vis = n => n.step == null || n.step <= step;
    const ns = s.nodes.filter(vis), a = s.alpha, byId = {};
    s.nodes.forEach(n => { byId[n.id] = n; });
    for (let i = 0; i < ns.length; i++) {
      const n = ns[i];
      for (let j = i + 1; j < ns.length; j++) {
        const m = ns[j];
        let dx = n.x - m.x, dy = n.y - m.y; let d2 = dx * dx + dy * dy; if (d2 < 1) d2 = 1; const d = Math.sqrt(d2);
        let f = Math.min(11, (s.rep || 5200) / d2); const min = n.r + m.r + 38; if (d < min) f += (min - d) * 0.09;
        f *= a; const ux = dx / d, uy = dy / d; n.vx += ux * f; n.vy += uy * f; m.vx -= ux * f; m.vy -= uy * f;
        // Labels live below the nodes: when two labels share a horizontal band,
        // push the pair apart along x until the text can't collide.
        const bandY = (n.y + n.r) - (m.y + m.r);
        if (Math.abs(bandY) < 30) {
          const needX = ((n.lw || 60) + (m.lw || 60)) / 2 + 6;
          if (Math.abs(dx) < needX) {
            const push = (needX - Math.abs(dx)) * 0.05 * a * (dx >= 0 ? 1 : -1);
            n.vx += push; m.vx -= push;
          }
        }
      }
      n.vx += (s.w / 2 - n.x) * (s.gx || 0.0045) * a; n.vy += (s.h / 2 - n.y) * (s.gy || 0.006) * a;
    }
    s.edges.forEach(e => {
      if (e.step != null && e.step > step) return;
      if (e.from === e.to) return; // self-loops render as arcs; no spring
      const p = byId[e.from], q = byId[e.to]; if (!p || !q || !vis(p) || !vis(q)) return;
      let dx = q.x - p.x, dy = q.y - p.y; const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d - (e.len || s.len || 115)) * 0.012 * a; dx /= d; dy /= d;
      p.vx += dx * f; p.vy += dy * f; q.vx -= dx * f; q.vy -= dy * f;
    });
    ns.forEach(n => {
      if (n.fx != null) { n.x = n.fx; n.y = n.fy; n.vx = 0; n.vy = 0; return; }
      n.vx *= 0.8; n.vy *= 0.8;
      n.x += Math.max(-8, Math.min(8, n.vx)); n.y += Math.max(-8, Math.min(8, n.vy));
      const mx = Math.max(52, (n.lw || 0) / 2 + 8);
      n.x = Math.min(s.w - mx, Math.max(mx, n.x)); n.y = Math.min(s.h - 56, Math.max(46, n.y));
    });
    s.alpha = a < 0.006 ? 0 : a * 0.986;
  }
  // Layout quality, measured: straight-line edge crossings + label collisions.
  // Used to pick the best of several seeds — a claim about "minimal crossings"
  // should be a number, not an adjective.
  layoutScore(s) {
    const byId = {}; s.nodes.forEach(n => { byId[n.id] = n; });
    const segs = s.edges.filter(e => e.from !== e.to).map(e => [byId[e.from], byId[e.to]]).filter(p => p[0] && p[1]);
    let cross = 0;
    const x = (a, b, c, d) => {
      const s1 = (d.y - c.y) * (b.x - a.x) - (d.x - c.x) * (b.y - a.y); if (!s1) return false;
      const ua = ((d.x - c.x) * (a.y - c.y) - (d.y - c.y) * (a.x - c.x)) / s1;
      const ub = ((b.x - a.x) * (a.y - c.y) - (b.y - a.y) * (a.x - c.x)) / s1;
      return ua > 0.02 && ua < 0.98 && ub > 0.02 && ub < 0.98;
    };
    for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
      const [a, b] = segs[i], [c, d] = segs[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (x(a, b, c, d)) cross++;
    }
    let lab = 0;
    for (let i = 0; i < s.nodes.length; i++) for (let j = i + 1; j < s.nodes.length; j++) {
      const n = s.nodes[i], m = s.nodes[j];
      if (Math.abs((n.y + n.r) - (m.y + m.r)) < 26 && Math.abs(n.x - m.x) < (n.lw + m.lw) / 2) lab++;
    }
    return cross * 100 + lab * 14;
  }
  // The world reshapes to the canvas: matching the sim's aspect to the real
  // container kills the letterbox, so wide screens actually get a wide graph.
  // Node positions scale with the world; a small alpha bump lets forces settle
  // into the new shape.
  watchCanvas(el, keyFn) {
    if (!this._ro) {
      this._roEls = new Map();
      this._ro = new ResizeObserver(entries => {
        entries.forEach(en => {
          if (!en.target.isConnected) { this._ro.unobserve(en.target); this._roEls.delete(en.target); return; }
          const kf = this._roEls.get(en.target); if (!kf) return;
          const bw = en.contentRect.width, bh = en.contentRect.height; if (bw < 60 || bh < 60) return;
          // Remember the shape even when the sim hasn't been fetched yet — the
          // initial observation often outruns the async ontology load, and RO
          // won't fire again for a size that didn't change.
          this.worldH = Math.max(430, Math.min(1300, Math.round(980 * bh / bw)));
          const s = this.sims[kf()]; if (!s) return;
          if (this.fitWorld(s)) this.forceUpdate();
        });
      });
    }
    if (el && !this._roEls.has(el)) { this._roEls.set(el, keyFn); this._ro.observe(el); }
  }
  fitWorld(s) {
    if (!this.worldH || Math.abs(s.h - this.worldH) <= 18) return false;
    const sc = this.worldH / s.h;
    s.nodes.forEach(n => { n.y *= sc; if (n.fy != null) n.fy *= sc; });
    s.h = this.worldH;
    s.alpha = Math.max(s.alpha, 0.28);
    return true;
  }
  loopTick() {
    this.raf = requestAnimationFrame(() => this.loopTick());
    try {
      const r = this.state.route, act = [];
      if (r === 'home') act.push(this.sims.hero);
      if (r === 'lesson') act.push(this.sims.lesson);
      if (r === 'play') act.push(this.sims[this.pgKey()]);
      if (r === 'me') act.push(this.sims.me);
      let live = false;
      act.forEach(s => { if (s && (s.alpha > 0.006 || this.drag)) { this.tick(s); live = true; } });
      if (live) this.forceUpdate();
    } catch (err) { console.warn('sim loop error', err); }
  }
  startDrag(e, s, n, onSel) {
    const svg = e.currentTarget && e.currentTarget.ownerSVGElement; if (!svg) return;
    e.preventDefault();
    this.drag = { s, n, onSel, svg, x0: e.clientX, y0: e.clientY, moved: false };
    n.fx = n.x; n.fy = n.y; s.alpha = Math.max(s.alpha, 0.4);
  }
  onMove(e) {
    const d = this.drag; if (!d) return;
    if (Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0) > 7) d.moved = true;
    const r = d.svg.getBoundingClientRect(); if (!r.width) return;
    const sc = Math.max(d.s.w / r.width, d.s.h / r.height);
    const ox = (r.width - d.s.w / sc) / 2, oy = (r.height - d.s.h / sc) / 2;
    d.n.fx = Math.min(d.s.w - 52, Math.max(52, (e.clientX - r.left - ox) * sc));
    d.n.fy = Math.min(d.s.h - 56, Math.max(46, (e.clientY - r.top - oy) * sc));
    d.s.alpha = Math.max(d.s.alpha, 0.3);
  }
  onUp() {
    const d = this.drag; if (!d) return;
    if (d.n.fx != null && d.moved) { d.n.x = d.n.fx; d.n.y = d.n.fy; } // apply release position even if no sim frame ran mid-drag (fast flicks)
    d.n.fx = null; d.n.fy = null; this.drag = null;
    if (!d.moved && d.onSel) d.onSel(d.n);
    if (d.s === this.sims.me && this.state.me) this.persistMe();
    // A hand-untangled catalogue map is work worth keeping: persist positions
    // (normalized, so world reshapes survive) per map+step, per browser.
    if (d.moved) {
      const entry = Object.entries(this.sims).find(([k, sim]) => sim === d.s && (k.startsWith('pg-') || k === 'play'));
      if (entry) {
        try {
          const pos = {}; d.s.nodes.forEach(n => { pos[n.id] = [+(n.x / d.s.w).toFixed(4), +(n.y / d.s.h).toFixed(4)]; });
          localStorage.setItem('mygorithm.layout.' + entry[0], JSON.stringify(pos));
        } catch (err) {}
      }
    }
  }
  relayoutCat() {
    const pk = this.pgKey();
    try { localStorage.removeItem('mygorithm.layout.' + pk); } catch (err) {}
    if (pk === 'play') this.sims.play = this.buildPlaySim();
    else { delete this.sims[pk]; this.ensureCat(this.state.pgId, this.state.catStep); }
    this.forceUpdate();
  }

  /* ---------- lifecycle ---------- */

  componentDidMount() {
    this.sims.hero = this.mkSim(HERO.n, HERO.e, 760, 560);
    this.buildLessonSim(this.state.lessonId);
    this.sims.play = this.buildPlaySim();
    try { const s = JSON.parse(localStorage.getItem('mygorithm.v1') || 'null'); if (s && s.nodes && s.nodes.length) { this.sims.me = this.simFrom(s); this.setState({ me: s }); } } catch (err) {}
    try {
      const raw = JSON.parse(localStorage.getItem('mygorithm.krier.v1') || 'null');
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) this.setState({ krierNotes: raw });
    } catch (err) {}
    this._mv = (e) => this.onMove(e);
    this._up = () => this.onUp();
    this._hc = () => this.onHashChange();
    // delegated handler for the quizzes inside rendered course modules
    this._quiz = (e) => {
      const btn = e.target.closest && e.target.closest('.quiz-opt');
      if (!btn) return;
      const card = btn.closest('.quiz');
      if (!card || card.dataset.answered) return;
      card.dataset.answered = '1';
      const right = btn.dataset.ok === '1';
      card.querySelectorAll('.quiz-opt').forEach(b => {
        if (b.dataset.ok === '1') b.classList.add('is-correct');
        else if (b === btn) b.classList.add('is-wrong');
        b.disabled = true;
      });
      const why = card.querySelector('.quiz-why');
      if (why) why.hidden = false;
      card.classList.add(right ? 'answered-right' : 'answered-wrong');
    };
    document.addEventListener('click', this._quiz);
    window.addEventListener('pointermove', this._mv);
    window.addEventListener('pointerup', this._up);
    window.addEventListener('hashchange', this._hc);
    this.raf = requestAnimationFrame(() => this.loopTick());
    this.applyLangMeta();
    // deep-link boot: a URL may land straight on a map or a module
    if (/^#\/?cat\b/.test(location.hash)) location.replace('#/play');
    const h = parseHash();
    if (h.route === 'play' && h.a) this.switchPg(h.a);
    if (h.route === 'module') this.loadModule(h.a, h.b);
    if (h.route === 'lesson' && h.a && LESSON_LIB[h.a] && h.a !== this.state.lessonId) {
      this.buildLessonSim(h.a); this.setState({ lessonId: h.a, lessonStep: 0 });
    }
  }
  componentWillUnmount() {
    cancelAnimationFrame(this.raf);
    document.removeEventListener('click', this._quiz);
    window.removeEventListener('pointermove', this._mv);
    window.removeEventListener('pointerup', this._up);
    window.removeEventListener('hashchange', this._hc);
    clearTimeout(this._tt);
  }

  /* ---------- language ---------- */

  S() { return STR[this.state.lang]; }
  verbL(v, extra) { return this.state.lang === 'zh' ? ((extra && extra[v]) || VERB_ZH[v] || v) : v; }
  applyLangMeta() {
    document.title = this.S().title;
    document.documentElement.lang = this.state.lang === 'zh' ? 'zh-CN' : 'en';
  }
  toggleLang() {
    const lang = this.state.lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('mygorithm.lang', lang); } catch (err) {}
    this.setState({ lang }, () => {
      this.applyLangMeta();
      // a module open on screen must swap to the other language's text
      if (this.state.route === 'module') this.loadModule(this.state.rA, this.state.rB);
    });
  }

  /* ---------- routing ---------- */

  bump(r) {
    const k = r === 'lesson' ? 'lesson' : (r === 'play' ? this.pgKey() : (r === 'me' ? 'me' : null));
    if (k && this.sims[k]) this.sims[k].alpha = Math.max(this.sims[k].alpha, 0.25);
    if (r === 'home' && this.sims.hero) this.sims.hero.alpha = Math.max(this.sims.hero.alpha, 0.25);
  }
  go(r, a, b) {
    window.scrollTo(0, 0);
    this.bump(r);
    this.setState({ route: r, rA: a || null, rB: b || null });
    const h = r === 'home' ? '#/' : '#/' + [r, a, b].filter(Boolean).join('/');
    if (location.hash !== h) location.hash = h;
    if (r === 'module') this.loadModule(a, b);
    if (r === 'play' && a && a !== this.state.pgId) this.switchPg(a);
  }
  onHashChange() {
    // old Catalogue links keep working, but the URL is rewritten so it never
    // advertises a page that no longer exists
    if (/^#\/?cat\b/.test(location.hash)) { location.replace('#/play'); return; }
    const h = parseHash();
    const st = this.state;
    if (h.route === st.route && h.a === st.rA && h.b === st.rB) return;
    window.scrollTo(0, 0);
    this.bump(h.route);
    this.setState({ route: h.route, rA: h.a, rB: h.b });
    if (h.route === 'module') this.loadModule(h.a, h.b);
    if (h.route === 'play' && h.a && h.a !== st.pgId) this.switchPg(h.a);
    if (h.route === 'lesson' && h.a && LESSON_LIB[h.a] && h.a !== st.lessonId) {
      this.buildLessonSim(h.a); this.setState({ lessonId: h.a, lessonStep: 0 });
    }
  }

  /* ---------- playground ---------- */

  // sim key encodes the step so each build stage keeps its own layout
  pgKey(id, step, lens) {
    id = id === undefined ? this.state.pgId : id;
    step = step === undefined ? this.state.catStep : step;
    if (id === 'maya') return 'play';
    let key = 'pg-' + id + (step == null ? '' : ':' + step);
    // Each lens of the Krier map keeps its own layout: filtering after the
    // fact would leave holes where the other frame used to sit.
    if (id === KRIER_SLUG) {
      const L = lens || this.state.krierLens;
      if (L && L !== 'both') key += '@' + L;
    }
    return key;
  }
  buildCatSim(slug, step, lens) {
    const data = this.onto[slug]; if (!data) return null;
    const src = (step != null && data.steps && data.steps[step]) ? data.steps[step] : data.final;
    // Author's ont:color is provenance (legibility-adapted at import); the
    // palette only covers maps whose author chose none.
    let defs = src.n.map((n, i) => Object.assign({}, n, { type: 'ent', r: 15, c: n.c || PAL[i % PAL.length] }));
    let edges = src.e;
    if (slug === KRIER_SLUG) {
      const L = lens || this.state.krierLens;
      if (L && L !== 'both') {
        const keep = (nid) => { const g = KRIER_LENS[nid]; return !g || g === 'canon' || g === L; };
        defs = defs.filter(d => keep(d.id));
        const ids = {}; defs.forEach(d => { ids[d.id] = 1; });
        edges = edges.filter(e => ids[e.from] && ids[e.to]);
      }
    }
    const build = () => this.mkSim(defs.map(d => Object.assign({}, d)), edges, 980, this.worldH || 640);
    const best = this.restoredSim(this.pgKey(slug, step), build) || this.optimizeSim(build, slug);
    best.verbsZh = data.verbsZh || null;
    best.clusters = data.clusters || null;
    return best;
  }
  ensureCat(slug, step) {
    const k = this.pgKey(slug, step);
    if (this.sims[k]) { this.sims[k].alpha = Math.max(this.sims[k].alpha, 0.6); return Promise.resolve(); }
    if (this.onto[slug]) { this.sims[k] = this.buildCatSim(slug, step); return Promise.resolve(); }
    return fetch('./gen/onto/' + slug + '.json' + ASSET_V)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(j => {
        this.onto[slug] = j;
        const key = this.pgKey(slug, step);
        this.sims[key] = this.buildCatSim(slug, step);
        this.forceUpdate();
      })
      .catch(err => { console.warn('ontology load failed', slug, err); this.notify(this.S().pg.none); });
  }
  switchPg(slug, step) {
    if (slug === 'maya') {
      if (this.sims.play) this.sims.play.alpha = Math.max(this.sims.play.alpha, 0.6);
      this.setState({ pgId: 'maya', catStep: null, sel: null, hidden: {} });
      return;
    }
    const entry = catBySlug[slug];
    const st = step === undefined ? (entry && entry.stepCount ? entry.stepCount - 1 : null) : step;
    this.setState({ pgId: slug, catStep: st, sel: null, hidden: {} });
    this.ensureCat(slug, st);
  }
  setKrierView(view) { this.setState({ krierView: view, krierPick: null }); }
  setKrierLens(lens) {
    if (this.state.pgId === KRIER_SLUG && this.onto[KRIER_SLUG]) {
      const k = this.pgKey(KRIER_SLUG, this.state.catStep, lens);
      if (!this.sims[k]) this.sims[k] = this.buildCatSim(KRIER_SLUG, this.state.catStep, lens);
    }
    const sel = this.state.sel;
    const g = sel && KRIER_LENS[sel];
    const keep = !sel || lens === 'both' || g === 'canon' || g === lens;
    this.setState({ krierLens: lens, sel: keep ? sel : null });
  }
  showKrierOnMap(id) {
    const g = KRIER_LENS[id];
    const lens = !g || g === 'canon' ? 'both' : g;
    if (this.onto[KRIER_SLUG]) {
      const k = this.pgKey(KRIER_SLUG, this.state.catStep, lens);
      if (!this.sims[k]) this.sims[k] = this.buildCatSim(KRIER_SLUG, this.state.catStep, lens);
    }
    this.setState({ krierView: 'map', krierLens: lens, krierPick: null, sel: id });
  }
  setKrierNote(key, value) {
    const notes = { ...this.state.krierNotes };
    if (String(value || '').trim()) notes[key] = String(value).slice(0, 800);
    else delete notes[key];
    try { localStorage.setItem('mygorithm.krier.v1', JSON.stringify(notes)); } catch (err) {}
    this.setState({ krierNotes: notes });
  }
  loadCat(slug) {
    this.switchPg(slug);
    window.scrollTo(0, 0);
    this.setState({ route: 'play', rA: slug });
    const h = '#/play/' + slug;
    if (location.hash !== h) location.hash = h;
  }
  loadModule(courseSlug, articleSlug) {
    const c = courseBySlug[courseSlug]; if (!c) return;
    const a = c.articles.find(x => x.slug === articleSlug) || c.articles[0]; if (!a) return;
    if (a.ref) this.ensureCat(a.ref.slug, a.ref.step ? a.ref.step - 1 : null);
    // serve the 中文 module when the site is in Chinese and one exists
    const file = (this.state.lang === 'zh' && a.fileZh) ? a.fileZh : a.file;
    const key = file;
    if (this.mdCache[key]) { this.setState({ mdHtml: this.mdCache[key], mdLoading: false }); return; }
    this.setState({ mdHtml: '', mdLoading: true });
    fetch('./' + file + ASSET_V)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(txt => { const h = renderMarkdown(txt); this.mdCache[key] = h; this.setState({ mdHtml: h, mdLoading: false }); })
      .catch(err => { console.warn('module load failed', key, err); this.setState({ mdHtml: '', mdLoading: false }); });
  }
  notify(m) { clearTimeout(this._tt); this.setState({ toast: m }); this._tt = setTimeout(() => this.setState({ toast: '' }), 2600); }
  buildLessonSim(id) {
    const g = (LESSON_LIB[id] || LESSON_LIB['01']).graph;
    this.sims.lesson = this.mkSim(g.n, g.e, 720, 520);
  }
  openLesson(id) {
    if (!LESSON_LIB[id]) id = '01';
    if (id !== this.state.lessonId) { this.buildLessonSim(id); this.setState({ lessonId: id, lessonStep: 0 }); }
    this.go('lesson', id);
  }
  setLessonStep(n) {
    n = Math.max(0, Math.min(6, n));
    if (this.sims.lesson) this.sims.lesson.alpha = Math.max(this.sims.lesson.alpha, 0.5);
    this.setState({ lessonStep: n });
  }
  // per-lesson answers so finishing 02 doesn't mark 03 complete
  setAnswer(qi, j) {
    const id = this.state.lessonId;
    const quiz = { ...this.state.quiz };
    quiz[id] = { ...(quiz[id] || {}) };
    quiz[id][qi === 0 ? 'q1' : 'q2'] = j;
    this.setState({ quiz });
  }
  answers(id) { return this.state.quiz[id || this.state.lessonId] || {}; }
  lessonDone(id) {
    const a = this.answers(id), lib = LESSON_LIB[id];
    return !!lib && a.q1 === lib.quiz[0].a && a.q2 === lib.quiz[1].a;
  }

  /* ---------- builder ---------- */

  togglePick(cat, t) {
    const p = { ...this.state.picks }; const arr = p[cat].slice();
    const i = arr.indexOf(t); if (i >= 0) arr.splice(i, 1); else arr.push(t);
    p[cat] = arr; this.setState({ picks: p });
  }
  addCustom(cat) {
    const v = (this.state.ins[cat] || '').trim(); if (!v) return;
    const p = { ...this.state.picks };
    if (p[cat].indexOf(v) < 0) { p[cat] = p[cat].concat([v]); }
    const ins = { ...this.state.ins }; ins[cat] = '';
    this.setState({ picks: p, ins });
  }
  normAtt() {
    const roles = this.state.picks.role; const att = {}; let sum = 0;
    roles.forEach(l => { const v = this.state.att[l] != null ? this.state.att[l] : 25; sum += v; });
    roles.forEach(l => { const v = this.state.att[l] != null ? this.state.att[l] : 25; att[l] = sum ? Math.round(v / sum * 100) : 0; });
    return att;
  }
  serializeMe(att) {
    const s = this.sims.me;
    return {
      nodes: s.nodes.map(n => ({ id: n.id, type: n.type, label: n.label, r: n.r, x: Math.round(n.x), y: Math.round(n.y) })),
      edges: s.edges.map(e => ({ from: e.from, to: e.to, lbl: e.lbl, len: e.len })), att: att || {}, ts: (this.state.me && this.state.me.ts) || Date.now()
    };
  }
  persistMe() {
    const me = this.serializeMe(this.state.me ? this.state.me.att : {});
    try { localStorage.setItem('mygorithm.v1', JSON.stringify(me)); } catch (err) {}
    this.setState({ me });
  }
  weave() {
    const p = this.state.picks;
    if (!p.role.length) { this.notify(this.S().toast.pickRole); this.setState({ buildStep: 0 }); return; }
    const att = this.normAtt(); const nds = [{ id: 'you', type: 'you', label: 'You', r: 21 }]; const eds = [];
    const add = (cat, l, i) => { const id = cat + '-' + i; nds.push({ id, type: cat, label: l, r: cat === 'role' ? 13 + Math.round((att[l] || 0) * 0.18) : (cat === 'goal' || cat === 'value' ? 12 : 11) }); return id; };
    p.role.forEach((l, i) => { const id = add('role', l, i); eds.push({ from: 'you', to: id, lbl: 'embodies', len: 135 }); });
    p.value.forEach((l, i) => { const id = add('value', l, i); eds.push({ from: 'role-' + (i % p.role.length), to: id, lbl: 'guided by' }); });
    p.goal.forEach((l, i) => { const id = add('goal', l, i); eds.push({ from: id, to: 'role-' + (i % p.role.length), lbl: 'advances' }); });
    p.habit.forEach((l, i) => { const id = add('habit', l, i); eds.push({ from: id, to: 'role-' + (i % p.role.length), lbl: 'sustains' }); });
    p.skill.forEach((l, i) => { const id = add('skill', l, i); eds.push(p.goal.length ? { from: id, to: 'goal-' + (i % p.goal.length), lbl: 'serves' } : { from: id, to: 'role-' + (i % p.role.length), lbl: 'serves' }); });
    p.person.forEach((l, i) => { const id = add('person', l, i); eds.push({ from: id, to: 'role-' + (i % p.role.length), lbl: 'shares' }); });
    this.sims.me = this.optimizeSim(() => this.mkSim(nds, eds, 980, this.worldH || 640), 'me-' + nds.length);
    const me = { nodes: this.sims.me.nodes.map(n => ({ id: n.id, type: n.type, label: n.label, r: n.r, x: Math.round(n.x), y: Math.round(n.y) })), edges: eds.map(e => ({ from: e.from, to: e.to, lbl: e.lbl, len: e.len })), att, ts: Date.now() };
    try { localStorage.setItem('mygorithm.v1', JSON.stringify(me)); } catch (err) {}
    this.setState({ me, meSel: null, connect: false, linkFrom: null });
    this.go('me');
    this.notify(this.S().toast.woven);
  }

  /* ---------- your mygorithm ---------- */

  meClick(n) {
    const st = this.state;
    if (st.connect) {
      if (!st.linkFrom) { this.setState({ linkFrom: n.id }); this.notify(this.S().toast.first(n.label)); }
      else if (n.id !== st.linkFrom) {
        this.sims.me.edges.push({ from: st.linkFrom, to: n.id, lbl: st.verb });
        this.sims.me.alpha = Math.max(this.sims.me.alpha, 0.3);
        const me = this.serializeMe(st.me ? st.me.att : {});
        try { localStorage.setItem('mygorithm.v1', JSON.stringify(me)); } catch (err) {}
        this.setState({ me, connect: false, linkFrom: null });
        this.notify(this.S().toast.thread);
      }
      return;
    }
    this.setState({ meSel: st.meSel === n.id ? null : n.id });
  }
  exportRdf() {
    const m = this.state.me; if (!m) return;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const cap = { you: 'Person', role: 'Role', value: 'Value', habit: 'Habit', skill: 'Skill', person: 'Person', goal: 'Goal' };
    const types = []; m.nodes.forEach(n => { if (types.indexOf(cap[n.type]) < 0) types.push(cap[n.type]); });
    const verbs = []; m.edges.forEach(e => { const v = slug(e.lbl); if (verbs.indexOf(v) < 0) verbs.push(v); });
    let x = '<?xml version="1.0" encoding="UTF-8"?>\n<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:rdfs="http://www.w3.org/2000/01/rdf-schema#" xmlns:owl="http://www.w3.org/2002/07/owl#" xmlns:mg="https://mygorithm.com/schema#">\n';
    types.forEach(t => { x += '  <owl:Class rdf:about="https://mygorithm.com/schema#' + t + '"><rdfs:label>' + t + '</rdfs:label></owl:Class>\n'; });
    verbs.forEach(v => { x += '  <owl:ObjectProperty rdf:about="https://mygorithm.com/schema#' + v + '"/>\n'; });
    m.nodes.forEach(n => {
      x += '  <owl:NamedIndividual rdf:about="https://mygorithm.com/me#' + n.id + '">\n    <rdf:type rdf:resource="https://mygorithm.com/schema#' + cap[n.type] + '"/>\n    <rdfs:label>' + esc(n.label) + '</rdfs:label>\n';
      m.edges.forEach(e => { if (e.from === n.id) x += '    <mg:' + slug(e.lbl) + ' rdf:resource="https://mygorithm.com/me#' + e.to + '"/>\n'; });
      x += '  </owl:NamedIndividual>\n';
    });
    x += '</rdf:RDF>\n';
    const blob = new Blob([x], { type: 'application/rdf+xml' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mygorithm.rdf'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    this.notify(this.S().toast.rdf);
  }
  coachPack() {
    const m = this.state.me; if (!m) return;
    const md = buildCoachPack(m, this.state.lang);
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mygorithm-coach-pack.md'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    const done = ok => this.notify(ok ? this.S().toast.coachCopied : this.S().toast.coachDl);
    try { navigator.clipboard.writeText(md).then(() => done(true), () => done(false)); } catch (err) { done(false); }
  }
  startOver() {
    if (!window.confirm(this.S().confirmErase)) return;
    try { localStorage.removeItem('mygorithm.v1'); } catch (err) {}
    this.sims.me = null;
    this.setState({ me: null, buildStep: 0, meSel: null, connect: false, linkFrom: null, att: {} });
    this.go('build');
  }

  /* ---------- graph → render values ---------- */

  gvals(key, opt) {
    opt = opt || {};
    const s = this.sims[key]; if (!s) return { nodes: [], edges: [], tags: [] };
    // Sims born before the first canvas measurement (async ontology fetch,
    // page load) catch up here; lesson/hero keep their own fixed worlds.
    if (key === 'play' || key === 'me' || key.startsWith('pg-')) this.fitWorld(s);
    const step = (key === 'lesson') ? this.state.lessonStep : 99;
    const byId = {}; s.nodes.forEach(n => { byId[n.id] = n; });
    const vis = n => n && (n.step == null || n.step <= step) && !(opt.hidden && opt.hidden[n.type]);
    const sel = opt.sel || null; const adj = {};
    if (sel) s.edges.forEach(e => { if (e.from === sel) adj[e.to] = 1; if (e.to === sel) adj[e.from] = 1; });
    // Around a hub, midpoints pile up: slide each successive label to a
    // different point along its edge so the verbs fan out instead of stacking.
    const deg = {}; s.edges.forEach(e => { if (e.step == null || e.step <= step) { deg[e.from] = (deg[e.from] || 0) + 1; deg[e.to] = (deg[e.to] || 0) + 1; } });
    const spreadT = [0.5, 0.36, 0.64, 0.28, 0.72, 0.44, 0.58];
    const hubSeen = {};
    const edges = [];
    s.edges.forEach(e => {
      if (e.step != null && e.step > step) return;
      const p = byId[e.from], q = byId[e.to]; if (!vis(p) || !vis(q)) return;
      const on = sel && (e.from === sel || e.to === sel);
      const showL = on || opt.lblAll;
      const lbl = showL ? this.verbL(e.lbl, s.verbsZh) : '';
      if (e.from === e.to) {
        // Self-relation ("subtask of"): a small arc worn on the node's shoulder.
        const lx = p.x + p.r * 0.85, ly = p.y - p.r * 0.85, lr = 13;
        edges.push({
          loop: true, o: on ? 0.85 : (sel ? 0.1 : 0.4), w: on ? 1.8 : 1.1, da: e.da || '', lbl,
          path: `M ${(p.x + p.r * 0.5).toFixed(1)} ${(p.y - p.r * 0.92).toFixed(1)} A ${lr} ${lr} 0 1 1 ${(p.x + p.r * 1.02).toFixed(1)} ${(p.y - p.r * 0.35).toFixed(1)}`,
          mx: +(lx + lr * 0.9).toFixed(1), my: +(ly - lr * 0.9).toFixed(1)
        });
        return;
      }
      let dx = q.x - p.x, dy = q.y - p.y; const d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
      const x1 = p.x + dx * (p.r + 2), y1 = p.y + dy * (p.r + 2), x2 = q.x - dx * (q.r + 8), y2 = q.y - dy * (q.r + 8);
      const hub = deg[e.from] >= 4 || deg[e.to] >= 4 ? (deg[e.from] >= deg[e.to] ? e.from : e.to) : null;
      const t = hub ? spreadT[(hubSeen[hub] = (hubSeen[hub] || 0) + 1) % spreadT.length] : 0.5;
      edges.push({ x1: +x1.toFixed(1), y1: +y1.toFixed(1), x2: +x2.toFixed(1), y2: +y2.toFixed(1), o: on ? 0.85 : (sel ? 0.1 : 0.26), w: on ? 1.8 : 1.1, da: e.da || '', isa: e.lbl === 'is a', lbl, mx: +(x1 + (x2 - x1) * t).toFixed(1), my: +(y1 + (y2 - y1) * t - 6).toFixed(1) });
    });
    const nodes = s.nodes.filter(vis).map(n => {
      const base = (key === 'lesson' && step < 1 && n.type !== 'you') ? '#75757f' : (n.c || T[n.type].c);
      // Fill: solid everywhere (Tony's ruling 2026-07-20 — no screen mixes
      // ontological levels today, so hollow earned nothing per-screen).
      // Dashed hollow stays the lessons' "undeclared abstraction" treatment;
      // revisit hollow only if a view ever shows types and entities together.
      return {
        x: +n.x.toFixed(1), y: +n.y.toFixed(1), r: n.r, hr: n.r + 14,
        f: n.cls ? 'rgba(255,255,255,0.02)' : base,
        o: sel ? ((n.id === sel || adj[n.id]) ? 1 : 0.3) : 1,
        sw: n.id === sel ? 2.5 : (n.cls ? 1.4 : 0),
        sc: n.cls ? base : '#f5f5f7',
        da: n.cls ? '4 5' : '',
        lbl: (this.state.lang === 'zh' && n.zh) ? n.zh : n.label, ly: +(n.y + n.r + 16).toFixed(1),
        lo: sel ? ((n.id === sel || adj[n.id]) ? 0.9 : 0.25) : 0.8,
        onD: (e) => this.startDrag(e, s, n, opt.onSel)
      };
    });
    let tags = [];
    if (key === 'lesson') {
      const cfg = LESSON_LIB[this.state.lessonId] || LESSON_LIB['01'];
      (cfg.tags || []).forEach(group => {
        if (group.step !== step) return;
        group.items.forEach(t => {
          const n = byId[t.id]; if (!n) return;
          tags.push({ x: +n.x.toFixed(1), y: +(n.y - n.r - 12).toFixed(1), t: (this.state.lang === 'zh' && t.tz) ? t.tz : t.t });
        });
      });
    }
    if (opt.notes) {
      s.nodes.forEach(n => {
        if (!vis(n) || !String(opt.notes[n.id] || '').trim()) return;
        tags.push({ x: +n.x.toFixed(1), y: +(n.y - n.r - 14).toFixed(1), t: opt.noteTag || '' });
      });
    }
    return { nodes, edges, tags };
  }

  renderVals() {
    const st = this.state, r = st.route;
    const s = this.S(), zh = st.lang === 'zh';
    const navTabs = [
      [s.nav.learn, 'learn', r === 'learn' || r === 'lesson' || r === 'course' || r === 'module'],
      [s.nav.play, 'play', r === 'play'],
      [s.nav.me, 'me', r === 'me' || r === 'build']
    ].map(t => ({ l: t[0], c: t[2] ? '#f5f5f7' : 'rgba(255,255,255,0.55)', onC: () => this.go(t[1]) }));
    const hero = this.gvals('hero', {});
    const les = this.gvals('lesson', { lblAll: st.lessonStep >= 3 });
    const pk = this.pgKey();
    const curCat = st.pgId === 'maya' ? null : catBySlug[st.pgId];
    const krierOn = !!(curCat && curCat.slug === KRIER_SLUG);
    const pg = this.gvals(pk, {
      sel: st.sel,
      onSel: n => this.setState({ sel: this.state.sel === n.id ? null : n.id, krierPick: null }),
      hidden: st.pgId === 'maya' ? st.hidden : null,
      lblAll: st.pgId !== 'maya',
      notes: krierOn ? st.krierNotes : null,
      noteTag: krierOn ? s.krier.yourTag : ''
    });
    const me = this.gvals('me', { sel: st.meSel, onSel: n => this.meClick(n) });
    const LIB = LESSON_LIB[st.lessonId] || LESSON_LIB['01'];
    const LSTEPS = LIB.steps, QUIZ = LIB.quiz;
    const ans = this.answers();
    const ls = LSTEPS[Math.min(st.lessonStep, 5)];
    const lsQuiz = st.lessonStep === 6;
    const lsDots = [0, 1, 2, 3, 4, 5, 6].map(i => ({ bg: i <= st.lessonStep ? '#f5f5f7' : 'rgba(255,255,255,0.18)' }));
    const qOpts = (qi, pick) => (zh ? QUIZ[qi].optsZh : QUIZ[qi].opts).map((t, j) => {
      const a = QUIZ[qi].a; let bg = 'rgba(255,255,255,0.035)', bc = 'rgba(255,255,255,0.12)', fg = 'rgba(255,255,255,0.8)', ic = '';
      if (pick != null) {
        if (j === pick && j === a) { bg = 'oklch(0.72 0.15 150 / 0.14)'; bc = 'oklch(0.72 0.15 150 / 0.7)'; fg = '#eafff1'; ic = '✓'; }
        else if (j === pick) { bg = 'oklch(0.62 0.19 25 / 0.12)'; bc = 'oklch(0.62 0.19 25 / 0.6)'; fg = '#ffe9e6'; ic = '✕'; }
        else if (j === a && pick !== a) { bc = 'oklch(0.72 0.15 150 / 0.4)'; }
      }
      return { t, bg, bc, fg, ic, onC: () => this.setAnswer(qi, j) };
    });
    const quizDone = ans.q1 === QUIZ[0].a && ans.q2 === QUIZ[1].a;
    const lessons = LESSONS.map(L => {
      const done = this.lessonDone(L.n);
      const badge = done ? s.learn.badgeDone : s.learn.badgeNew;
      const bc = done ? 'oklch(0.75 0.14 150)' : 'oklch(0.75 0.14 252)';
      const bb = done ? 'oklch(0.75 0.14 150 / 0.4)' : 'oklch(0.75 0.14 252 / 0.4)';
      return { n: L.n, t: zh ? L.tz : L.t, d: zh ? L.dz : L.d, badge, bc, bb, open: true, onC: () => this.openLesson(L.n) };
    });
    const lessonsLater = LESSONS_LATER.map(L => ({ t: zh ? L.tz : L.t, note: zh ? L.noteZh : L.note }));
    // each lesson ends by handing over a control that already ships
    const CTA = {
      build:     { lbl: s.lesson.ctaBuild,     go: () => this.go(st.me ? 'me' : 'build') },
      connect:   { lbl: s.lesson.ctaConnect,   go: () => { if (st.me) { this.setState({ connect: true, linkFrom: null, meSel: null }); this.go('me'); } else this.go('build'); } },
      attention: { lbl: s.lesson.ctaAttention, go: () => { if (st.me) this.go('me'); else { this.setState({ buildStep: 0 }); this.go('build'); } } },
      export:    { lbl: s.lesson.ctaExport,    go: () => this.go(st.me ? 'me' : 'build') }
    };
    const lessonCta = CTA[LIB.cta] || CTA.build;
    const curLessonMeta = LESSONS.find(L => L.n === st.lessonId) || LESSONS[0];
    const lessonIdx = LESSONS.findIndex(L => L.n === st.lessonId);
    const nextLesson = LESSONS[lessonIdx + 1] || null;
    const ps = this.sims[pk];
    const selN = (st.sel && ps) ? ps.nodes.find(n => n.id === st.sel) : null;
    const pgById = {}; if (ps) ps.nodes.forEach(n => { pgById[n.id] = n; });
    const inspLinks = (selN && ps) ? ps.edges.filter(e => e.from === st.sel || e.to === st.sel).map(e => {
      const oid = e.from === st.sel ? e.to : e.from; const o = pgById[oid];
      return { d: e.from === st.sel ? '→' : '←', verb: this.verbL(e.lbl, ps.verbsZh), other: (zh && o.zh) ? o.zh : o.label, card: e.card || '', onC: () => this.setState({ sel: oid }) };
    }) : [];
    // Grouped, filterable picker over the whole imported catalogue.
    const q = st.catQuery.trim().toLowerCase();
    // Either language finds a map: the query runs over both titles and both
    // descriptions regardless of which language the UI is currently in.
    const catName = (c) => (zh && c.nameZh) ? c.nameZh : c.name;
    const match = (e) => !q || (e.name + ' ' + (e.nameZh || '') + ' ' + (e.desc || '') + ' ' + (e.descZh || '') + ' ' + (e.author || '')).toLowerCase().includes(q);
    const pill = (id, label) => ({ id, t: label, bg: st.pgId === id ? '#f5f5f7' : 'rgba(255,255,255,0.05)', fg: st.pgId === id ? '#08080d' : 'rgba(255,255,255,0.65)', onC: () => this.switchPg(id) });
    const inGroup = (g) => CATALOG.filter(c => c.group === 'official' && (g === 'labs' ? LAB_SLUGS.includes(c.slug) : !LAB_SLUGS.includes(c.slug))).filter(match);
    const pgGroups = [
      { key: 'personal', n: s.groups.personal, items: (!q || s.play.pickerMaya.toLowerCase().includes(q) || 'maya'.includes(q)) ? [pill('maya', s.play.pickerMaya)] : [] },
      { key: 'teamapex', n: s.groups.teamapex, items: CATALOG.filter(c => c.group === 'teamapex').filter(match).map(c => pill(c.slug, (c.icon ? c.icon + ' ' : '') + catName(c))) },
      { key: 'official', n: s.groups.official, items: inGroup('official').map(c => pill(c.slug, (c.icon ? c.icon + ' ' : '') + catName(c))) },
      { key: 'labs', n: s.groups.labs, items: inGroup('labs').map(c => pill(c.slug, (c.icon ? c.icon + ' ' : '') + catName(c))) },
      { key: 'community', n: s.groups.community, items: CATALOG.filter(c => c.group === 'community').filter(match).map(c => pill(c.slug, (c.icon ? c.icon + ' ' : '') + catName(c))) }
    ].filter(g => g.items.length);
    const pgTotal = CATALOG.length + 1;
    // Step control: full map plus each captured build stage
    const stepBtns = (curCat && curCat.stepCount) ? Array.from({ length: curCat.stepCount }, (_, i) => ({
      t: String(i + 1), on: st.catStep === i,
      onC: () => { this.setState({ catStep: i, sel: null }); this.ensureCat(curCat.slug, i); }
    })).concat(this.onto[curCat.slug] && this.onto[curCat.slug].final ? [{
      t: s.pg.full, on: st.catStep === null,
      onC: () => { this.setState({ catStep: null, sel: null }); this.ensureCat(curCat.slug, null); }
    }] : []) : [];
    const pgLegend = ['role', 'value', 'habit', 'skill', 'person', 'goal'].map(t => ({ n: s.T[t][0], c: T[t].c, o: st.hidden[t] ? 0.35 : 1, bg: st.hidden[t] ? 'transparent' : 'rgba(255,255,255,0.05)', onT: () => { const h = { ...this.state.hidden }; h[t] = !h[t]; this.setState({ hidden: h }); } }));
    const cats = ['role', 'value', 'habit', 'skill', 'person', 'goal'];
    const chip = (cat) => {
      const sug = zh ? SUG_ZH[cat] : SUG[cat]; const list = sug.concat(st.picks[cat].filter(x => sug.indexOf(x) < 0)); const c = T[cat].c;
      return list.map(t => {
        const on = st.picks[cat].indexOf(t) >= 0;
        return { t, bg: on ? c : 'rgba(255,255,255,0.04)', fg: on ? '#08080d' : 'rgba(255,255,255,0.75)', bc: on ? 'transparent' : 'rgba(255,255,255,0.14)', onT: () => this.togglePick(cat, t) };
      });
    };
    const inp = (cat) => ({ v: st.ins[cat], onI: (e) => { const ins = { ...this.state.ins }; ins[cat] = e.target.value; this.setState({ ins }); }, onK: (e) => { if (e.key === 'Enter') this.addCustom(cat); }, onA: () => this.addCustom(cat) });
    const cnt = (cat) => s.build.cnt(st.picks[cat].length);
    const invGroups = cats.filter(c => st.picks[c].length).map(c => ({ n: s.T[c][0].toUpperCase(), c: T[c].c, items: st.picks[c] }));
    const invTotal = cats.reduce((n, c) => n + st.picks[c].length, 0);
    let sum = 0; st.picks.role.forEach(l => { sum += st.att[l] != null ? st.att[l] : 25; });
    const attRows = st.picks.role.map(l => {
      const v = st.att[l] != null ? st.att[l] : 25;
      return { l, v, pct: sum ? Math.round(v / sum * 100) : 0, onS: (e) => { const att = { ...this.state.att }; att[l] = +e.target.value; this.setState({ att }); } };
    });
    const bsN = st.buildStep + 1;
    const bNextLbl = st.buildStep < 5 ? s.build.next : s.build.weave;
    const bNext = st.buildStep < 5 ? () => this.setState({ buildStep: st.buildStep + 1 }) : () => this.weave();
    const bLocked = st.buildStep === 0 && !st.picks.role.length;
    let meVals = { meOn: false, cgName: '', cgLine: '', atName: '', atLine: '', ltName: '', ltLine: '', meDate: '', meCounts: '' };
    if (st.me) {
      const m = st.me, deg = {};
      m.edges.forEach(e => { deg[e.from] = (deg[e.from] || 0) + 1; deg[e.to] = (deg[e.to] || 0) + 1; });
      const cands = m.nodes.filter(n => n.type !== 'you').sort((a, b) => (deg[b.id] || 0) - (deg[a.id] || 0));
      const c = cands[0];
      const loose = m.nodes.filter(n => n.type !== 'you' && (deg[n.id] || 0) <= 1).length;
      let atName = s.me.atNone, atLine = s.me.atNoneLine;
      const ae = Object.keys(m.att || {}).sort((a, b) => m.att[b] - m.att[a]);
      if (ae.length) {
        const top = ae[0]; const rn = m.nodes.find(n => n.type === 'role' && n.label === top);
        let gv = null; if (rn) m.edges.forEach(e => { if (e.from === rn.id && e.lbl === 'guided by' && !gv) { const vn = m.nodes.find(n => n.id === e.to); gv = vn ? vn.label : null; } });
        atName = s.me.atName(top, m.att[top]);
        atLine = gv ? s.me.atLineG(gv) : s.me.atLineN;
      }
      meVals = {
        meOn: true,
        cgName: c ? c.label : '—',
        cgLine: c ? s.me.cgLine(deg[c.id] || 0) : '',
        atName, atLine,
        ltName: loose === 0 ? s.me.ltNone : String(loose),
        ltLine: loose === 0 ? s.me.ltLine0 : (loose === 1 ? s.me.ltLine1 : s.me.ltLineN(loose)),
        meDate: s.me.meDate(new Date(m.ts).toLocaleDateString(zh ? 'zh-CN' : undefined, { month: 'long', day: 'numeric' })),
        meCounts: s.me.meCounts(m.nodes.length, m.edges.length)
      };
    }
    const meSelN = st.meSel && this.sims.me ? this.sims.me.nodes.find(n => n.id === st.meSel) : null;
    let meSelDeg = 0; if (meSelN && this.sims.me) this.sims.me.edges.forEach(e => { if (e.from === st.meSel || e.to === st.meSel) meSelDeg++; });
    const verbs = VERBS.map(v => ({ t: this.verbL(v), bg: st.verb === v ? '#f5f5f7' : 'rgba(255,255,255,0.06)', fg: st.verb === v ? '#08080d' : 'rgba(255,255,255,0.7)', onC: () => this.setState({ verb: v }) }));

    // ---- imported curriculum: 13 paths / 61 modules ----
    const courseCards = COURSES.map(c => ({
      slug: c.slug, icon: c.icon,
      title: (zh && c.titleZh) ? c.titleZh : c.title,
      desc: (zh && c.descZh) ? c.descZh : c.desc,
      type: c.type === 'lab' ? s.courses.typeLab : s.courses.typePath,
      isLab: c.type === 'lab',
      meta: s.courses.modules(c.articles.length),
      onC: () => this.go('course', c.slug)
    }));
    const curCourse = st.route === 'course' ? courseBySlug[st.rA] : (st.route === 'module' ? courseBySlug[st.rA] : null);
    const curArtIdx = (curCourse && st.route === 'module') ? Math.max(0, curCourse.articles.findIndex(a => a.slug === st.rB)) : 0;
    const curArt = curCourse ? curCourse.articles[curArtIdx] : null;
    const courseVals = {
      courseCards,
      coKicker: s.courses.kicker, coH2: s.courses.h2, coP: s.courses.p,
      coBack: s.courses.back, coOpen: s.courses.open, coDoneH: s.courses.done, coDoneP: s.courses.doneP,
      coOwnH: s.courses.ownSchool, coOwnP: s.courses.ownSchoolP,
      cName: curCourse ? ((zh && curCourse.titleZh) ? curCourse.titleZh : curCourse.title) : '',
      cDesc: curCourse ? ((zh && curCourse.descZh) ? curCourse.descZh : curCourse.desc) : '',
      cIcon: curCourse ? curCourse.icon : '',
      cType: curCourse ? (curCourse.type === 'lab' ? s.courses.typeLab : s.courses.typePath) : '',
      cModules: curCourse ? curCourse.articles.map((a, i) => ({
        n: String(i + 1).padStart(2, '0'),
        t: (zh && a.titleZh) ? a.titleZh : a.title,
        d: (zh && a.descZh) ? a.descZh : a.desc,
        onC: () => this.go('module', curCourse.slug, a.slug)
      })) : [],
      cCount: curCourse ? s.courses.modules(curCourse.articles.length) : '',
      mTitle: curArt ? ((zh && curArt.titleZh) ? curArt.titleZh : curArt.title) : '',
      mDesc: curArt ? ((zh && curArt.descZh) ? curArt.descZh : curArt.desc) : '',
      mNum: curCourse && curArt ? s.courses.mod(curArtIdx + 1, curCourse.articles.length) : '',
      mHtml: st.mdHtml, mLoading: st.mdLoading, mLoadingLbl: s.pg.loading,
      mCourseName: curCourse ? ((zh && curCourse.titleZh) ? curCourse.titleZh : curCourse.title) : '',
      mBackCourse: () => this.go('course', st.rA),
      mPrev: (curCourse && curArtIdx > 0) ? () => this.go('module', curCourse.slug, curCourse.articles[curArtIdx - 1].slug) : null,
      mNext: (curCourse && curArtIdx < curCourse.articles.length - 1) ? () => this.go('module', curCourse.slug, curCourse.articles[curArtIdx + 1].slug) : null,
      mPrevLbl: s.courses.prev, mNextLbl: s.courses.next,
      mLast: !!(curCourse && curArtIdx === curCourse.articles.length - 1),
      mEmbed: curArt && curArt.ref ? catBySlug[curArt.ref.slug] : null,
      mEmbedName: (curArt && curArt.ref && catBySlug[curArt.ref.slug]) ? catName(catBySlug[curArt.ref.slug]) : '',
      mEmbedVals: (curArt && curArt.ref) ? this.gvals(this.pgKey(curArt.ref.slug, curArt.ref.step ? curArt.ref.step - 1 : null), { lblAll: true }) : { nodes: [], edges: [], tags: [] },
      mOpenPg: (curArt && curArt.ref) ? () => this.loadCat(curArt.ref.slug) : null,
      mOpenPgLbl: s.courses.openInPg
    };
    const kc = s.krier;
    const kv = st.krierView || 'map';
    const onBg = (on) => on ? '#f5f5f7' : 'rgba(255,255,255,0.05)';
    const onFg = (on) => on ? '#08080d' : 'rgba(255,255,255,0.65)';
    const krierViews = krierOn ? [
      ['map', kc.viewMap], ['frames', kc.viewFrames], ['precepts', kc.viewPrecepts], ['layers', kc.viewLayers]
    ].map(pair => ({ id: pair[0], t: pair[1], bg: onBg(kv === pair[0]), fg: onFg(kv === pair[0]), onC: () => this.setKrierView(pair[0]) })) : [];
    const krierLenses = krierOn ? [
      ['both', kc.lensBoth], ['creature', kc.lensCreature], ['resource', kc.lensResource]
    ].map(pair => ({ id: pair[0], t: pair[1], bg: onBg(st.krierLens === pair[0]), fg: onFg(st.krierLens === pair[0]), onC: () => this.setKrierLens(pair[0]) })) : [];
    const krierRead = (krierOn && selN && kc.readings[selN.id]) ? kc.readings[selN.id] : null;
    let krierSide = null;
    if (krierOn && !selN && st.krierPick) {
      if (st.krierPick.indexOf('precept:') === 0) {
        const p = kc.precepts[+st.krierPick.slice(8)];
        if (p) krierSide = { title: p.t, body: p.d, pages: p.p, noteKey: st.krierPick };
      } else if (st.krierPick.indexOf('layer:') === 0) {
        const L = kc.layers.find(x => x.id === st.krierPick.slice(6));
        if (L) krierSide = { title: L.n + '  ' + L.t, body: L.d, pages: L.p, noteKey: st.krierPick };
      }
    }
    const noteKey = krierOn ? (selN ? selN.id : (krierSide ? krierSide.noteKey : null)) : null;
    let krierNest = null;
    if (krierOn) kc.layers.forEach(L => {
      const key = 'layer:' + L.id;
      krierNest = {
        ...L, child: krierNest,
        on: st.krierPick === key,
        onC: () => this.setState({ krierPick: this.state.krierPick === key ? null : key, sel: null })
      };
    });
    const krierLayerList = krierOn ? kc.layers.slice().reverse().map((L, i, arr) => {
      const key = 'layer:' + L.id;
      return {
        ...L, place: i === arr.length - 1 ? kc.innermost : kc.wraps, on: st.krierPick === key,
        onC: () => this.setState({ krierPick: this.state.krierPick === key ? null : key, sel: null })
      };
    }) : [];
    const krierPrecepts = krierOn ? kc.precepts.map((p, i) => {
      const key = 'precept:' + i;
      return {
        t: p.t, d: p.d, p: p.p, on: st.krierPick === key,
        onC: () => this.setState({ krierPick: this.state.krierPick === key ? null : key, sel: null }),
        onMap: () => this.showKrierOnMap(p.focus)
      };
    }) : [];
    return {
      rHome: r === 'home', rLearn: r === 'learn', rLesson: r === 'lesson', rPlay: r === 'play', rBuild: r === 'build', rMe: r === 'me',
      rCourse: r === 'course', rModule: r === 'module',
      ...courseVals,
      navTabs,
      goHome: () => this.go('home'), goLearn: () => this.go('learn'), goLesson: () => this.openLesson('01'), goPlay: () => this.go('play'), goBuild: () => this.go('build'), goBegin: () => this.go(st.me ? 'me' : 'build'),
      langBtn: s.langBtn, toggleLang: () => this.toggleLang(), s,
      heroNodes: hero.nodes, heroEdges: hero.edges,
      lsKicker: zh ? ls.kz : ls.k, lsTitle: zh ? ls.tz : ls.t, lsBody: zh ? ls.bz : ls.b, lsN: st.lessonStep + 1, lsDots,
      lsContent: !lsQuiz, lsQuiz,
      lsBackOn: st.lessonStep > 0, lsBack: () => this.setLessonStep(st.lessonStep - 1),
      lsNext: () => this.setLessonStep(st.lessonStep + 1), lsNextLbl: st.lessonStep === 5 ? s.lesson.takeQuiz : s.lesson.next,
      lesNodes: les.nodes, lesEdges: les.edges, lesTags: les.tags,
      lesLegendOn: st.lessonStep >= 1, lesHint: st.lessonStep < 1,
      lesLegend: s.lesson.legend.map(g => ({ n: g[0], c: g[1] === 'you' ? '#f5f5f7' : T[g[1]].c })),
      q1Text: zh ? QUIZ[0].qz : QUIZ[0].q, q2Text: zh ? QUIZ[1].qz : QUIZ[1].q,
      q1opts: qOpts(0, ans.q1), q2opts: qOpts(1, ans.q2),
      q1fbOn: ans.q1 != null, q2fbOn: ans.q2 != null,
      q1fb: ans.q1 == null ? '' : (ans.q1 === QUIZ[0].a ? (zh ? QUIZ[0].okZh : QUIZ[0].ok) : (zh ? QUIZ[0].noZh : QUIZ[0].no)),
      q2fb: ans.q2 == null ? '' : (ans.q2 === QUIZ[1].a ? (zh ? QUIZ[1].okZh : QUIZ[1].ok) : (zh ? QUIZ[1].noZh : QUIZ[1].no)),
      q1fbC: ans.q1 === QUIZ[0].a ? 'oklch(0.78 0.13 150)' : 'oklch(0.75 0.14 25)',
      q2fbC: ans.q2 === QUIZ[1].a ? 'oklch(0.78 0.13 150)' : 'oklch(0.75 0.14 25)',
      quizDone, lessons, lessonsLater,
      lessonNo: st.lessonId, lessonTitle: zh ? curLessonMeta.tz : curLessonMeta.t,
      lessonCtaLbl: lessonCta.lbl, lessonCtaGo: lessonCta.go,
      nextLessonOn: !!nextLesson,
      nextLessonLbl: nextLesson ? s.lesson.nextLesson((zh ? nextLesson.tz : nextLesson.t)) : '',
      nextLessonGo: nextLesson ? () => this.openLesson(nextLesson.n) : null,
      pgNodes: pg.nodes, pgEdges: pg.edges, pgTags: pg.tags, pgLegend, pgGroups, stepBtns,
      pgQuery: st.catQuery, pgOnQuery: (e) => this.setState({ catQuery: e.target.value }),
      pgCount: s.pg.count(pgTotal), pgSearchPh: s.pg.search, pgNoMatch: !pgGroups.length,
      pgStepsLbl: s.pg.steps, pgStepHint: s.pg.stepHint, pgOfficialNote: s.pg.officialNote,
      pgAuthor: krierOn ? kc.byline : ((curCat && curCat.author) ? s.pg.byAuthor(curCat.author) : ''),
      pgRdf: curCat ? curCat.rdf : '', pgRdfLbl: s.pg.rdfLink,
      pgRelayoutOn: true, pgRelayoutLbl: s.pg.relayout, onRelayout: () => this.relayoutCat(),
      pgLoading: !!curCat && !this.sims[pk], pgLoadingLbl: s.pg.loading,
      pgViewBox: (sim => `0 0 ${sim ? sim.w : 980} ${sim ? sim.h : 640}`)(this.sims[pk]),
      pgTitle: krierOn ? kc.title : (curCat ? catName(curCat) + '.' : s.play.mayaTitle),
      pgDesc: krierOn ? kc.lead : (curCat ? ((zh && curCat.descZh ? curCat.descZh : curCat.desc) + s.play.catDescSuffix) : s.play.mayaDesc),
      pgLegendOn: st.pgId === 'maya', pgInfoOn: !!curCat,
      pgClusters: (sim => {
        if (!sim || !sim.clusters) return [];
        return sim.clusters.filter(g => {
          if (!krierOn || st.krierLens === 'both') return true;
          if (g.en === 'Canonical concepts') return true;
          if (g.en === 'Dominant frame') return st.krierLens === 'creature';
          if (g.en === 'Resource frame') return st.krierLens === 'resource';
          return true;
        }).map(g => ({ n: zh ? g.zh : g.en, c: g.c || 'rgba(255,255,255,0.4)' }));
      })(this.sims[pk]),
      pgInfo: krierOn ? kc.info : (curCat ? s.play.info(curCat.entities, curCat.relationships, curCat.group) : ''),
      inspHint: krierOn ? kc.hint : (curCat ? s.play.hintCat : s.play.hintMaya),
      inspDescOn: !!(selN && (selN.desc || selN.zhDesc)), inspDesc: selN ? ((zh && selN.zhDesc) ? selN.zhDesc : selN.desc || '') : '',
      inspOn: !!selN, inspOff: !selN && !krierSide,
      krierOn, krierMapOn: !krierOn || kv === 'map', krierFramesOn: krierOn && kv === 'frames',
      krierPreceptsOn: krierOn && kv === 'precepts', krierLayersOn: krierOn && kv === 'layers',
      krierViews, krierLenses, krierLensHint: krierOn ? kc.lensHint[st.krierLens] || '' : '',
      krierCreature: krierOn ? kc.frameCreature : null, krierResource: krierOn ? kc.frameResource : null,
      krierYours: krierOn ? kc.yours : null,
      krierYoursVal: st.krierNotes._frame || '',
      krierYoursOnI: (e) => this.setKrierNote('_frame', e.target.value),
      krierPrecepts, krierNest, krierLayerList,
      krierRead, krierSide,
      krierNoteOn: !!noteKey,
      krierNoteVal: noteKey ? (st.krierNotes[noteKey] || '') : '',
      krierNoteOnI: noteKey ? ((e) => this.setKrierNote(noteKey, e.target.value)) : null,
      krierNoteClear: noteKey ? (() => this.setKrierNote(noteKey, '')) : null,
      krierLinks: krierOn ? [
        { href: KRIER_LINKS.github, lbl: kc.srcLbl },
        { href: KRIER_LINKS.arxiv, lbl: kc.arxivLbl },
        { href: KRIER_LINKS.license, lbl: kc.licLbl }
      ] : [],
      inspName: selN ? ((zh && selN.zh) ? selN.zh : selN.label) : '', inspType: selN ? s.T[selN.type][1] : '', inspC: selN ? T[selN.type].c : '#fff',
      inspProps: selN ? (p => Object.keys(p).map(k => ({ k, v: p[k] })))(((zh && selN.propsZh) ? selN.propsZh : selN.props) || {}) : [],
      inspLinks,
      bs0: st.buildStep === 0, bs1: st.buildStep === 1, bs2: st.buildStep === 2, bs3: st.buildStep === 3, bs4: st.buildStep === 4, bs5: st.buildStep === 5,
      bsN, bwPct: Math.round(bsN / 6 * 100),
      chipsRole: chip('role'), chipsValue: chip('value'), chipsHabit: chip('habit'), chipsSkill: chip('skill'), chipsPerson: chip('person'), chipsGoal: chip('goal'),
      inRole: inp('role'), inValue: inp('value'), inHabit: inp('habit'), inSkill: inp('skill'), inPerson: inp('person'), inGoal: inp('goal'),
      cntRole: cnt('role'), cntValue: cnt('value'), cntHabit: cnt('habit'), cntSkill: cnt('skill'),
      invGroups, invTotal: s.build.invTotal(invTotal), invEmpty: invTotal === 0,
      attRows,
      bBackOn: st.buildStep > 0, bBack: () => this.setState({ buildStep: st.buildStep - 1 }),
      bNext, bNextLbl, bNextO: bLocked ? 0.35 : 1, bNextPe: bLocked ? 'none' : 'auto',
      meOff: !st.me, ...meVals,
      meNodes: me.nodes, meEdges: me.edges,
      meViewBox: (sim => `0 0 ${sim ? sim.w : 980} ${sim ? sim.h : 640}`)(this.sims.me),
      connectOn: st.connect,
      toggleConnect: () => this.setState({ connect: !this.state.connect, linkFrom: null, meSel: null }),
      cLbl: st.connect ? s.me.connectOff : s.me.connect,
      cBg: st.connect ? '#f5f5f7' : 'transparent', cFg: st.connect ? '#08080d' : 'rgba(255,255,255,0.7)', cBc: st.connect ? 'transparent' : 'rgba(255,255,255,0.16)',
      verbs,
      connectHint: st.connect ? (st.linkFrom ? s.me.hint2 : s.me.hint1) : '',
      meSelOn: !!meSelN, meSelName: meSelN ? meSelN.label : '', meSelC: meSelN ? T[meSelN.type].c : '#fff',
      meSelMeta: meSelN ? s.me.selMeta(s.T[meSelN.type][1], meSelDeg) : '',
      exportRdf: () => this.exportRdf(), coachPack: () => this.coachPack(), startOver: () => this.startOver(),
      toastOn: !!st.toast, toastText: st.toast
    };
  }

  /* ---------- view ---------- */

  render() {
    const v = this.renderVals();
    const s = v.s;
    const logo = html`<svg width="20" height="20" viewBox="0 0 20 20" style="display:block;"><line x1="5" y1="14" x2="10" y2="5" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"></line><line x1="10" y1="5" x2="15" y2="13" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"></line><circle cx="5" cy="14" r="3" fill="oklch(0.74 0.13 245)"></circle><circle cx="10" cy="5" r="3" fill="#f5f5f7"></circle><circle cx="15" cy="13" r="3" fill="oklch(0.74 0.13 305)"></circle></svg>`;
    const krierNest = (L) => L ? html`<div class="krier-layer" onClick=${(e) => { e.stopPropagation(); L.onC(); }} style="border:1.5px solid ${L.c};background:${L.on ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.2)'};border-radius:16px;padding:12px;text-align:left;cursor:pointer;">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;">
       <div style="font-size:14px;font-weight:700;letter-spacing:-0.01em;color:${L.c};">${L.n}  ${L.t}</div>
       <div style="font-size:11.5px;color:rgba(255,255,255,0.45);white-space:nowrap;">${L.p}</div>
      </div>
      <div style="font-size:13px;line-height:1.5;color:rgba(255,255,255,0.66);margin-top:4px;">${L.d}</div>
      ${L.child ? html`<div style="margin-top:10px;">${krierNest(L.child)}</div>` : null}
     </div>` : null;

    return html`
<div style="min-height:100vh;background:#050508;color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text','Segoe UI',Helvetica,Arial,sans-serif;overflow-x:hidden;">
<nav style="position:fixed;top:0;left:0;right:0;z-index:60;background:rgba(6,6,10,0.6);backdrop-filter:blur(24px) saturate(1.4);-webkit-backdrop-filter:blur(24px) saturate(1.4);border-bottom:1px solid rgba(255,255,255,0.07);">
 <div style="max-width:1240px;margin:0 auto;height:58px;display:flex;align-items:center;gap:30px;padding:0 28px;">
  <button onClick=${v.goHome} style="display:flex;align-items:center;gap:9px;background:none;border:none;color:#f5f5f7;font-family:inherit;font-size:17px;font-weight:700;letter-spacing:-0.02em;cursor:pointer;padding:0;">
   ${logo}
   mygorithm</button>
  <div style="flex:1;"></div>
  <div class="nav-tabs" style="display:flex;align-items:center;gap:26px;">
   ${v.navTabs.filter(t => t.show !== false).map(t => html`<button class="navlink" onClick=${t.onC} style="background:none;border:none;font-family:inherit;font-size:14px;font-weight:500;color:${t.c};cursor:pointer;padding:6px 0;transition:color 0.2s;white-space:nowrap;">${t.l}</button>`)}
  </div>
  <button class="pill" onClick=${v.toggleLang} title="中文 / English" style="background:rgba(255,255,255,0.05);color:rgba(255,255,255,0.7);border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:6px 12px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;transition:all 0.2s;white-space:nowrap;flex:none;">${v.langBtn}</button>
  <button class="btn-white" onClick=${v.goBegin} style="background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:8px 18px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;flex:none;">${s.nav.begin}</button>
 </div>
</nav>

${v.rHome && html`
<div>
 <section style="position:relative;min-height:100vh;display:flex;align-items:center;padding:150px 28px 90px;overflow:hidden;">
  <div style="position:absolute;top:-240px;right:-140px;width:900px;height:700px;background:radial-gradient(closest-side, oklch(0.42 0.1 265 / 0.3), transparent 70%);filter:blur(30px);pointer-events:none;"></div>
  <div style="position:relative;max-width:1240px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:56px;align-items:center;width:100%;">
   <div style="display:flex;flex-direction:column;gap:22px;animation:rise 0.8s cubic-bezier(0.2,0.7,0.2,1) both;">
    <div style="font-size:13px;font-weight:600;letter-spacing:0.24em;color:rgba(255,255,255,0.48);">${s.hero.kicker}</div>
    <h1 style="margin:0;font-size:clamp(48px,6vw,84px);font-weight:700;letter-spacing:-0.034em;line-height:1.02;color:#f5f5f7;">${s.hero.h1a}<br /><span style="background:linear-gradient(95deg, oklch(0.78 0.15 250), oklch(0.8 0.14 315));-webkit-background-clip:text;background-clip:text;color:transparent;">${s.hero.h1b}</span></h1>
    <p style="margin:0;max-width:520px;font-size:19px;line-height:1.55;color:rgba(255,255,255,0.6);text-wrap:pretty;">${s.hero.p}</p>
    <div style="display:flex;align-items:center;gap:18px;margin-top:6px;flex-wrap:wrap;">
     <button class="btn-primary" onClick=${v.goBegin} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:15px 28px;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;transition:all 0.25s;">${s.hero.cta}</button>
     <button class="btn-link" onClick=${v.goLesson} style="background:none;border:none;font-family:inherit;font-size:16px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:15px 6px;transition:color 0.2s;">${s.hero.lesson}</button>
    </div>
    <div style="font-size:13px;color:rgba(255,255,255,0.35);margin-top:2px;">${s.hero.free}</div>
   </div>
   <div style="position:relative;border-radius:28px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);height:580px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px);background-size:26px 26px;animation:fadein 1.2s both;">
    <svg viewBox="0 0 760 560" style="width:100%;height:100%;display:block;touch-action:none;user-select:none;">
     <defs><marker id="ah-hero" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker></defs>
     ${v.heroEdges.map(e => html`<line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end="url(#ah-hero)"></line>`)}
     ${v.heroNodes.map(n => html`<g style="cursor:grab;">
       <circle cx=${n.x} cy=${n.y} r=${n.hr} fill="transparent" onPointerDown=${n.onD}></circle>
       <circle cx=${n.x} cy=${n.y} r=${n.r} fill=${n.f} opacity=${n.o} stroke=${n.sc} stroke-width=${n.sw} onPointerDown=${n.onD}></circle>
       <text x=${n.x} y=${n.ly} text-anchor="middle" font-size="12.5" font-weight="500" fill="#ffffff" fill-opacity=${n.lo} stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;font-family:inherit;">${n.lbl}</text>
      </g>`)}
    </svg>
    <div style="position:absolute;bottom:14px;left:0;right:0;text-align:center;font-size:12.5px;color:rgba(255,255,255,0.35);pointer-events:none;">${s.hero.caption}</div>
   </div>
  </div>
 </section>

 <section style="padding:150px 28px 40px;">
  <div style="max-width:760px;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:18px;">
   <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${s.story.kicker}</div>
   <h2 style="margin:0;font-size:clamp(36px,4.6vw,56px);font-weight:700;letter-spacing:-0.028em;line-height:1.05;text-wrap:balance;">${s.story.h2}</h2>
   <p style="margin:0;font-size:18.5px;line-height:1.6;color:rgba(255,255,255,0.6);text-wrap:pretty;">${s.story.p}</p>
   <div style="font-size:12.5px;color:rgba(255,255,255,0.32);margin-top:2px;">${s.story.src}</div>
  </div>
  <div style="max-width:880px;margin:56px auto 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:18px;">
   <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:30px 32px;text-align:left;">
    <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;color:rgba(255,255,255,0.85);margin-bottom:18px;">${s.story.cow}</div>
    <div style="display:flex;flex-direction:column;gap:12px;font-size:16px;color:rgba(255,255,255,0.55);">
     ${s.story.cowLines.map(l => html`<div>${l}</div>`)}
    </div>
   </div>
   <div style="background:linear-gradient(160deg, oklch(0.3 0.06 265 / 0.28), rgba(255,255,255,0.03));border:1px solid oklch(0.6 0.14 260 / 0.45);border-radius:24px;padding:30px 32px;text-align:left;">
    <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;margin-bottom:18px;background:linear-gradient(95deg, oklch(0.8 0.14 250), oklch(0.82 0.13 315));-webkit-background-clip:text;background-clip:text;color:transparent;">${s.story.my}</div>
    <div style="display:flex;flex-direction:column;gap:12px;font-size:16px;color:rgba(255,255,255,0.78);">
     ${s.story.myLines.map(l => html`<div>${l}</div>`)}
    </div>
   </div>
  </div>
 </section>

 <section style="padding:130px 28px;">
  <div style="max-width:760px;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:18px;">
   <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${s.tease.kicker}</div>
   <h2 style="margin:0;font-size:clamp(36px,4.6vw,56px);font-weight:700;letter-spacing:-0.028em;line-height:1.05;text-wrap:balance;">${s.tease.h2}</h2>
   <p style="margin:0;font-size:18.5px;line-height:1.6;color:rgba(255,255,255,0.6);text-wrap:pretty;">${s.tease.p}</p>
  </div>
  <div style="max-width:680px;margin:48px auto 0;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:36px 20px 28px;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:24px 24px;">
   <svg viewBox="0 0 640 132" style="width:100%;display:block;">
    <defs><marker id="ah-tease" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.45)"></path></marker></defs>
    <line x1="112" y1="58" x2="278" y2="58" stroke="rgba(255,255,255,0.3)" stroke-width="1.2" marker-end="url(#ah-tease)"></line>
    <line x1="319" y1="58" x2="496" y2="58" stroke="rgba(255,255,255,0.3)" stroke-width="1.2" marker-end="url(#ah-tease)"></line>
    <text x="197" y="46" text-anchor="middle" font-size="11.5" fill="rgba(255,255,255,0.6)" font-style="italic">${s.tease.v1}</text>
    <text x="409" y="46" text-anchor="middle" font-size="11.5" fill="rgba(255,255,255,0.6)" font-style="italic">${s.tease.v2}</text>
    <circle cx="90" cy="58" r="18" fill="#f5f5f7"></circle>
    <circle cx="302" cy="58" r="15" fill="oklch(0.74 0.13 245)"></circle>
    <circle cx="518" cy="58" r="13" fill="oklch(0.74 0.13 305)"></circle>
    <text x="90" y="98" text-anchor="middle" font-size="13" font-weight="600" fill="rgba(255,255,255,0.85)">${s.tease.you}</text>
    <text x="302" y="98" text-anchor="middle" font-size="13" font-weight="500" fill="rgba(255,255,255,0.75)">${s.tease.eng}</text>
    <text x="518" y="98" text-anchor="middle" font-size="13" font-weight="500" fill="rgba(255,255,255,0.75)">${s.tease.cur}</text>
   </svg>
  </div>
  <div style="text-align:center;margin-top:36px;">
   <button class="btn-link" onClick=${v.goLesson} style="background:none;border:none;font-family:inherit;font-size:16px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:10px 6px;transition:color 0.2s;">${s.tease.cta}</button>
  </div>
 </section>

 <section style="padding:120px 28px;">
  <div style="max-width:1100px;margin:0 auto;">
   <h2 style="margin:0 0 52px;text-align:center;font-size:clamp(34px,4.4vw,52px);font-weight:700;letter-spacing:-0.028em;line-height:1.06;text-wrap:balance;">${s.cards.h2a}<br />${s.cards.h2b}</h2>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:18px;">
    <div class="card-h" onClick=${v.goLearn} style="display:flex;flex-direction:column;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:32px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:13px;font-weight:600;color:oklch(0.72 0.14 255);font-variant-numeric:tabular-nums;">01</div>
     <div style="font-size:22px;font-weight:700;letter-spacing:-0.015em;">${s.cards.c1t}</div>
     <p style="margin:0;font-size:15.5px;line-height:1.55;color:rgba(255,255,255,0.55);">${s.cards.c1p}</p>
     <div style="margin-top:8px;font-size:14.5px;font-weight:600;color:oklch(0.74 0.14 252);">${s.cards.c1a}</div>
    </div>
    <div class="card-h" onClick=${v.goPlay} style="display:flex;flex-direction:column;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:32px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:13px;font-weight:600;color:oklch(0.72 0.14 255);font-variant-numeric:tabular-nums;">02</div>
     <div style="font-size:22px;font-weight:700;letter-spacing:-0.015em;">${s.cards.c2t}</div>
     <p style="margin:0;font-size:15.5px;line-height:1.55;color:rgba(255,255,255,0.55);">${s.cards.c2p}</p>
     <div style="margin-top:8px;font-size:14.5px;font-weight:600;color:oklch(0.74 0.14 252);">${s.cards.c2a}</div>
    </div>
    <div class="card-h" onClick=${v.goBegin} style="display:flex;flex-direction:column;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:32px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:13px;font-weight:600;color:oklch(0.72 0.14 255);font-variant-numeric:tabular-nums;">03</div>
     <div style="font-size:22px;font-weight:700;letter-spacing:-0.015em;">${s.cards.c3t}</div>
     <p style="margin:0;font-size:15.5px;line-height:1.55;color:rgba(255,255,255,0.55);">${s.cards.c3p}</p>
     <div style="margin-top:8px;font-size:14.5px;font-weight:600;color:oklch(0.74 0.14 252);">${s.cards.c3a}</div>
    </div>
   </div>
  </div>
 </section>

 <section style="padding:170px 28px;position:relative;overflow:hidden;">
  <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:900px;height:600px;background:radial-gradient(closest-side, oklch(0.35 0.09 300 / 0.22), transparent 70%);filter:blur(40px);pointer-events:none;"></div>
  <div style="position:relative;max-width:860px;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:26px;align-items:center;">
   <h2 style="margin:0;font-size:clamp(40px,5.6vw,72px);font-weight:700;letter-spacing:-0.03em;line-height:1.04;text-wrap:balance;">${s.cta.h2a}<br /><span style="background:linear-gradient(95deg, oklch(0.78 0.15 250), oklch(0.8 0.14 315));-webkit-background-clip:text;background-clip:text;color:transparent;">${s.cta.h2b}</span></h2>
   <p style="margin:0;max-width:620px;font-size:19px;line-height:1.6;color:rgba(255,255,255,0.6);text-wrap:pretty;">${s.cta.p}</p>
   <button class="btn-primary" onClick=${v.goBegin} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:15px 28px;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;transition:all 0.25s;">${s.cta.btn}</button>
  </div>
 </section>

 <footer style="border-top:1px solid rgba(255,255,255,0.08);padding:56px 28px 40px;">
  <div style="max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start;justify-content:space-between;">
   <div style="display:flex;flex-direction:column;gap:10px;">
    <div style="display:flex;align-items:center;gap:9px;font-size:17px;font-weight:700;letter-spacing:-0.02em;">
     ${logo}
     mygorithm</div>
    <div style="font-size:13.5px;color:rgba(255,255,255,0.4);">${s.footer.tag}</div>
   </div>
   <div style="display:flex;gap:64px;flex-wrap:wrap;">
    <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start;">
     <div style="font-size:12px;font-weight:600;letter-spacing:0.12em;color:rgba(255,255,255,0.35);">${s.footer.learn}</div>
     <button class="navlink" onClick=${v.goLearn} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">${s.footer.l1}</button>
     <button class="navlink" onClick=${v.goLesson} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">${s.footer.l2}</button>
     <button class="navlink" onClick=${v.goPlay} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">${s.footer.l3}</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start;">
     <div style="font-size:12px;font-weight:600;letter-spacing:0.12em;color:rgba(255,255,255,0.35);">${s.footer.doo}</div>
     <button class="navlink" onClick=${v.goPlay} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">${s.footer.d1}</button>
     <button class="navlink" onClick=${v.goBegin} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">${s.footer.d2}</button>
    </div>
   </div>
  </div>
  <div style="max-width:1240px;margin:36px auto 0;padding-top:22px;border-top:1px solid rgba(255,255,255,0.06);display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;font-size:12.5px;color:rgba(255,255,255,0.35);">
   <div>${s.footer.copy}</div>
   <div style="max-width:560px;text-align:right;">${s.footer.msft}</div>
  </div>
 </footer>
</div>`}

${v.rLearn && html`
<div style="min-height:100vh;padding:140px 28px 120px;">
 <div style="max-width:820px;margin:0 auto;animation:rise 0.6s both;">
  <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${s.learn.kicker}</div>
  <h2 style="margin:12px 0 14px;font-size:clamp(38px,5vw,58px);font-weight:700;letter-spacing:-0.03em;line-height:1.03;">${s.learn.h2}</h2>
  <p style="margin:0 0 44px;font-size:18px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:620px;text-wrap:pretty;">${s.learn.p}</p>
  <div style="display:flex;flex-direction:column;gap:12px;">
   ${v.lessons.map(L => html`
    <div class="row-h" onClick=${L.onC} style="display:flex;align-items:center;gap:24px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:22px 26px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:15px;font-weight:600;color:rgba(255,255,255,0.35);font-variant-numeric:tabular-nums;min-width:30px;">${L.n}</div>
     <div style="flex:1;min-width:200px;">
      <div style="font-size:18px;font-weight:600;letter-spacing:-0.01em;">${L.t}</div>
      <div style="font-size:14px;color:rgba(255,255,255,0.5);margin-top:4px;">${L.d}</div>
     </div>
     <div style="font-size:12px;font-weight:600;letter-spacing:0.06em;color:${L.bc};border:1px solid ${L.bb};border-radius:999px;padding:5px 12px;white-space:nowrap;">${L.badge}</div>
    </div>`)}
  </div>

  <div style="margin:56px 0 0;padding-top:48px;border-top:1px solid rgba(255,255,255,0.08);">
   <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${v.coKicker}</div>
   <h2 style="margin:12px 0 14px;font-size:clamp(30px,4vw,44px);font-weight:700;letter-spacing:-0.028em;line-height:1.05;">${v.coH2}</h2>
   <p style="margin:0 0 36px;font-size:17px;line-height:1.6;color:rgba(255,255,255,0.55);max-width:660px;text-wrap:pretty;">${v.coP}</p>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:16px;">
    ${v.courseCards.map(c => html`
     <div class="card-h" onClick=${c.onC} style="display:flex;flex-direction:column;gap:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:22px;padding:26px;cursor:pointer;transition:all 0.25s;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
       <div style="font-size:26px;line-height:1;">${c.icon}</div>
       <div style="font-size:10.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${c.isLab ? 'oklch(0.8 0.12 80)' : 'rgba(255,255,255,0.4)'};border:1px solid ${c.isLab ? 'oklch(0.8 0.12 80 / 0.35)' : 'rgba(255,255,255,0.14)'};border-radius:999px;padding:4px 10px;white-space:nowrap;">${c.type}</div>
      </div>
      <div style="font-size:19px;font-weight:700;letter-spacing:-0.015em;margin-top:4px;">${c.title}</div>
      <p style="margin:0;font-size:14.5px;line-height:1.55;color:rgba(255,255,255,0.55);flex:1;">${c.desc}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:6px;">
       <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${c.meta}</div>
       <div style="font-size:13.5px;font-weight:600;color:oklch(0.74 0.14 252);white-space:nowrap;">${v.coOpen}</div>
      </div>
     </div>`)}
   </div>
   <div style="margin-top:32px;font-size:12.5px;color:rgba(255,255,255,0.35);max-width:680px;line-height:1.6;">${s.cat.note}</div>
  </div>

  <div style="margin:56px 0 0;padding-top:48px;border-top:1px solid rgba(255,255,255,0.08);">
   <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.32);">${s.learn.roadmap}</div>
   <p style="margin:12px 0 20px;font-size:14.5px;line-height:1.6;color:rgba(255,255,255,0.45);max-width:560px;">${s.learn.roadmapP}</p>
   <div style="display:flex;flex-wrap:wrap;gap:8px;">
    ${v.lessonsLater.map(L => html`
     <div style="display:flex;align-items:baseline;gap:9px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:999px;padding:8px 16px;">
      <span style="font-size:13.5px;color:rgba(255,255,255,0.55);">${L.t}</span>
      <span style="font-size:12px;color:rgba(255,255,255,0.3);">${L.note}</span>
     </div>`)}
   </div>
  </div>
 </div>
</div>`}

${v.rCourse && html`
<div style="min-height:100vh;padding:118px 28px 110px;">
 <div style="max-width:880px;margin:0 auto;animation:rise 0.6s both;">
  <button class="navlink" onClick=${v.goLearn} style="background:none;border:none;padding:6px 0;font-family:inherit;font-size:14px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;">${v.coBack}</button>
  <div style="display:flex;align-items:center;gap:14px;margin-top:22px;">
   <div style="font-size:38px;line-height:1;">${v.cIcon}</div>
   <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;color:rgba(255,255,255,0.45);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:5px 12px;">${v.cType}</div>
  </div>
  <h2 style="margin:16px 0 12px;font-size:clamp(34px,4.6vw,52px);font-weight:700;letter-spacing:-0.03em;line-height:1.05;">${v.cName}</h2>
  <p style="margin:0 0 10px;font-size:18px;line-height:1.6;color:rgba(255,255,255,0.6);text-wrap:pretty;">${v.cDesc}</p>
  <div style="font-size:13px;color:rgba(255,255,255,0.4);margin-bottom:36px;">${v.cCount}</div>
  <div style="display:flex;flex-direction:column;gap:12px;">
   ${v.cModules.map(m => html`
    <div class="row-h" onClick=${m.onC} style="display:flex;align-items:center;gap:22px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:22px 26px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:15px;font-weight:600;color:rgba(255,255,255,0.35);font-variant-numeric:tabular-nums;min-width:28px;">${m.n}</div>
     <div style="flex:1;min-width:180px;">
      <div style="font-size:17.5px;font-weight:600;letter-spacing:-0.01em;">${m.t}</div>
      <div style="font-size:14px;color:rgba(255,255,255,0.5);margin-top:4px;line-height:1.5;">${m.d}</div>
     </div>
     <div style="font-size:13.5px;font-weight:600;color:oklch(0.74 0.14 252);white-space:nowrap;">${v.coOpen}</div>
    </div>`)}
  </div>
 </div>
</div>`}

${v.rModule && html`
<div style="min-height:100vh;padding:118px 28px 110px;">
 <div style="max-width:1240px;margin:0 auto;">
  <button class="navlink" onClick=${v.mBackCourse} style="background:none;border:none;padding:6px 0;font-family:inherit;font-size:14px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;">← ${v.mCourseName}</button>
  <div class="mod-grid" style="display:grid;grid-template-columns:minmax(0,1fr) ${v.mEmbed ? '440px' : '0px'};gap:${v.mEmbed ? '44px' : '0'};margin-top:26px;align-items:start;">
   <div style="min-width:0;">
    <div style="font-size:12.5px;font-weight:600;letter-spacing:0.14em;color:oklch(0.72 0.14 255);">${v.mNum}</div>
    <h2 style="margin:12px 0 10px;font-size:clamp(30px,3.8vw,44px);font-weight:700;letter-spacing:-0.028em;line-height:1.07;text-wrap:balance;">${v.mTitle}</h2>
    <p style="margin:0 0 30px;font-size:17px;line-height:1.6;color:rgba(255,255,255,0.55);text-wrap:pretty;">${v.mDesc}</p>
    ${v.mLoading && html`<div style="font-size:14px;color:rgba(255,255,255,0.4);padding:40px 0;">${v.mLoadingLbl}</div>`}
    <div class="prose" dangerouslySetInnerHTML=${{ __html: v.mHtml }}></div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:44px;flex-wrap:wrap;">
     <div>${v.mPrev && html`<button class="navlink" onClick=${v.mPrev} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;padding:12px 0;">${v.mPrevLbl}</button>`}</div>
     <div>${v.mNext && html`<button class="btn-primary-sm" onClick=${v.mNext} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:13px 24px;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:all 0.25s;">${v.mNextLbl}</button>`}</div>
    </div>
    ${v.mLast && html`
     <div style="background:linear-gradient(160deg, oklch(0.3 0.06 265 / 0.3), rgba(255,255,255,0.03));border:1px solid oklch(0.6 0.14 260 / 0.5);border-radius:20px;padding:26px;display:flex;flex-direction:column;gap:12px;margin-top:34px;">
      <div style="font-size:19px;font-weight:700;">${v.coDoneH}</div>
      <p style="margin:0;font-size:15px;line-height:1.55;color:rgba(255,255,255,0.6);">${v.coDoneP}</p>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:4px;">
       <button class="btn-white" onClick=${v.goLearn} style="background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:12px 22px;font-family:inherit;font-size:14.5px;font-weight:600;cursor:pointer;">${v.coBack}</button>
       <button class="btn-link" onClick=${v.goBegin} style="background:none;border:none;font-family:inherit;font-size:14.5px;font-weight:600;color:oklch(0.74 0.14 252);cursor:pointer;padding:12px 4px;">${s.cards.c3a}</button>
      </div>
     </div>`}
   </div>
   ${v.mEmbed && html`
   <div class="mod-side" style="position:sticky;top:96px;">
    <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:24px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:24px 24px;">
     <div style="padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center;gap:10px;">
      <div style="font-size:13px;font-weight:600;">${v.mEmbed.icon} ${v.mEmbedName}</div>
      <div style="font-size:11.5px;color:rgba(255,255,255,0.4);font-variant-numeric:tabular-nums;">${v.mEmbedVals.nodes.length} · ${v.mEmbedVals.edges.length}</div>
     </div>
     <svg viewBox="0 0 980 640" preserveAspectRatio="xMidYMid meet" style="width:100%;height:420px;display:block;touch-action:none;user-select:none;">
      <defs>
       <marker id="ah-mod" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker>
       <marker id="ah-mod-isa" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M 1 1 L 11 6 L 1 11 Z" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.3"></path></marker>
      </defs>
      ${v.mEmbedVals.edges.map(e => html`<g>
        ${e.loop
          ? html`<path d=${e.path} fill="none" stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end="url(#ah-mod)"></path>`
          : html`<line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end=${e.isa ? 'url(#ah-mod-isa)' : 'url(#ah-mod)'}></line>`}
        <text x=${e.mx} y=${e.my} text-anchor="middle" font-size="11" font-style="italic" fill="#ffffff" fill-opacity="0.7" stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;">${e.lbl}</text>
       </g>`)}
      ${v.mEmbedVals.nodes.map(n => html`<g style="cursor:grab;">
        <circle cx=${n.x} cy=${n.y} r=${n.hr} fill="transparent" onPointerDown=${n.onD}></circle>
        <circle cx=${n.x} cy=${n.y} r=${n.r} fill=${n.f} opacity=${n.o} stroke=${n.sc} stroke-width=${n.sw} onPointerDown=${n.onD}></circle>
        <text x=${n.x} y=${n.ly} text-anchor="middle" font-size="13" font-weight="500" fill="#ffffff" fill-opacity=${n.lo} stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;font-family:inherit;">${n.lbl}</text>
       </g>`)}
     </svg>
     <div style="padding:12px 18px;border-top:1px solid rgba(255,255,255,0.07);">
      <button class="btn-link" onClick=${v.mOpenPg} style="background:none;border:none;font-family:inherit;font-size:13px;font-weight:600;color:oklch(0.74 0.14 252);cursor:pointer;padding:2px 0;">${v.mOpenPgLbl}</button>
     </div>
    </div>
   </div>`}
  </div>
 </div>
</div>`}

${v.rLesson && html`
<div style="min-height:100vh;padding:118px 28px 100px;">
 <div style="max-width:1240px;margin:0 auto;">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
   <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;">
    <button class="navlink" onClick=${v.goLearn} style="background:none;border:none;padding:6px 0;font-family:inherit;font-size:14px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;">${s.lesson.back}</button>
    <span style="font-size:13px;color:rgba(255,255,255,0.3);">·</span>
    <span style="font-size:13.5px;font-weight:600;color:rgba(255,255,255,0.6);">${v.lessonNo} ${v.lessonTitle}</span>
   </div>
   <div style="display:flex;align-items:center;gap:14px;">
    <div style="display:flex;gap:6px;">
     ${v.lsDots.map(d => html`<div style="width:7px;height:7px;border-radius:50%;background:${d.bg};transition:background 0.3s;"></div>`)}
    </div>
    <div style="font-size:13px;color:rgba(255,255,255,0.45);font-variant-numeric:tabular-nums;">${s.lesson.step(v.lsN)}</div>
   </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:52px;margin-top:34px;align-items:start;">
   <div>
    ${v.lsContent && html`
    <div style="display:flex;flex-direction:column;gap:20px;min-height:420px;animation:fadein 0.45s both;">
     <div style="font-size:13px;font-weight:600;letter-spacing:0.16em;color:oklch(0.72 0.14 255);">${v.lsKicker}</div>
     <h2 style="margin:0;font-size:clamp(30px,3.6vw,44px);font-weight:700;letter-spacing:-0.025em;line-height:1.08;text-wrap:balance;">${v.lsTitle}</h2>
     ${v.lsBody.map(p => html`<p style="margin:0;font-size:17.5px;line-height:1.62;color:rgba(255,255,255,0.62);text-wrap:pretty;">${p}</p>`)}
     <div style="flex:1;"></div>
     <div style="display:flex;align-items:center;gap:16px;margin-top:8px;">
      ${v.lsBackOn && html`<button class="navlink" onClick=${v.lsBack} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;padding:14px 4px;">${s.lesson.backBtn}</button>`}
      <button class="btn-primary-sm" onClick=${v.lsNext} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:14px 26px;font-family:inherit;font-size:15.5px;font-weight:600;cursor:pointer;transition:all 0.25s;">${v.lsNextLbl}</button>
     </div>
    </div>`}
    ${v.lsQuiz && html`
    <div style="display:flex;flex-direction:column;gap:22px;animation:fadein 0.45s both;">
     <div style="font-size:13px;font-weight:600;letter-spacing:0.16em;color:oklch(0.72 0.14 255);">${s.lesson.quizKicker}</div>
     <h2 style="margin:0;font-size:clamp(30px,3.6vw,44px);font-weight:700;letter-spacing:-0.025em;line-height:1.08;">${s.lesson.quizH2}</h2>
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:12px;">
      <div style="font-size:16.5px;font-weight:600;line-height:1.4;">${v.q1Text}</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
       ${v.q1opts.map(o => html`
        <button class="qopt" onClick=${o.onC} style="display:flex;align-items:center;gap:10px;text-align:left;background:${o.bg};border:1px solid ${o.bc};color:${o.fg};border-radius:14px;padding:13px 16px;font-family:inherit;font-size:15px;cursor:pointer;transition:all 0.2s;">
         <span style="width:18px;font-weight:700;flex-shrink:0;">${o.ic}</span><span>${o.t}</span>
        </button>`)}
      </div>
      ${v.q1fbOn && html`<div style="font-size:13.5px;line-height:1.5;color:${v.q1fbC};">${v.q1fb}</div>`}
     </div>
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:12px;">
      <div style="font-size:16.5px;font-weight:600;line-height:1.4;">${v.q2Text}</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
       ${v.q2opts.map(o => html`
        <button class="qopt" onClick=${o.onC} style="display:flex;align-items:center;gap:10px;text-align:left;background:${o.bg};border:1px solid ${o.bc};color:${o.fg};border-radius:14px;padding:13px 16px;font-family:inherit;font-size:15px;cursor:pointer;transition:all 0.2s;">
         <span style="width:18px;font-weight:700;flex-shrink:0;">${o.ic}</span><span>${o.t}</span>
        </button>`)}
      </div>
      ${v.q2fbOn && html`<div style="font-size:13.5px;line-height:1.5;color:${v.q2fbC};">${v.q2fb}</div>`}
     </div>
     ${v.quizDone && html`
      <div style="background:linear-gradient(160deg, oklch(0.3 0.06 265 / 0.3), rgba(255,255,255,0.03));border:1px solid oklch(0.6 0.14 260 / 0.5);border-radius:20px;padding:26px;display:flex;flex-direction:column;gap:12px;">
       <div style="font-size:20px;font-weight:700;">${v.lessonNo} ${s.lesson.done}</div>
       <p style="margin:0;font-size:15px;line-height:1.55;color:rgba(255,255,255,0.6);">${s.lesson.doneP}</p>
       <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:6px;">
        <button class="btn-white" onClick=${v.lessonCtaGo} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:13px 24px;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:all 0.25s;">${v.lessonCtaLbl}</button>
        ${v.nextLessonOn && html`<button class="btn-link" onClick=${v.nextLessonGo} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:600;color:oklch(0.74 0.14 252);cursor:pointer;padding:13px 4px;">${v.nextLessonLbl}</button>`}
        ${!v.nextLessonOn && html`<button class="btn-link" onClick=${v.goLearn} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:13px 4px;">${s.lesson.doneBack}</button>`}
       </div>
      </div>`}
     <div>
      <button class="navlink" onClick=${v.lsBack} style="background:none;border:none;font-family:inherit;font-size:14px;font-weight:500;color:rgba(255,255,255,0.45);cursor:pointer;padding:6px 0;">${s.lesson.back06}</button>
     </div>
    </div>`}
   </div>
   <div class="les-side" style="position:sticky;top:96px;">
    <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:26px 26px;">
     <svg viewBox="0 0 720 520" style="width:100%;display:block;touch-action:none;user-select:none;">
      <defs>
       <marker id="ah-les" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker>
       <marker id="ah-les-isa" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M 1 1 L 11 6 L 1 11 Z" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.3"></path></marker>
      </defs>
      ${v.lesEdges.map(e => html`<g>
        <line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} stroke-dasharray=${e.da} marker-end=${e.isa ? 'url(#ah-les-isa)' : 'url(#ah-les)'}></line>
        <text x=${e.mx} y=${e.my} text-anchor="middle" font-size="10.5" font-style="italic" fill="#ffffff" fill-opacity="0.7" stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;">${e.lbl}</text>
       </g>`)}
      ${v.lesNodes.map(n => html`<g style="cursor:grab;">
        <circle cx=${n.x} cy=${n.y} r=${n.hr} fill="transparent" onPointerDown=${n.onD}></circle>
        <circle cx=${n.x} cy=${n.y} r=${n.r} fill=${n.f} opacity=${n.o} stroke=${n.sc} stroke-width=${n.sw} stroke-dasharray=${n.da} onPointerDown=${n.onD} style="transition:fill 0.5s;"></circle>
        <text x=${n.x} y=${n.ly} text-anchor="middle" font-size="12.5" font-weight="500" fill="#ffffff" fill-opacity=${n.lo} stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;font-family:inherit;">${n.lbl}</text>
       </g>`)}
      ${v.lesTags.map(t => html`<text x=${t.x} y=${t.y} text-anchor="middle" font-size="11" font-style="italic" fill="oklch(0.85 0.09 80)" stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;">${t.t}</text>`)}
     </svg>
     <div style="display:flex;flex-wrap:wrap;gap:8px;padding:14px 18px;border-top:1px solid rgba(255,255,255,0.07);min-height:52px;align-items:center;">
      ${v.lesLegendOn && v.lesLegend.map(g => html`
       <div style="display:flex;align-items:center;gap:7px;font-size:12.5px;color:rgba(255,255,255,0.6);background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:999px;padding:5px 12px;">
        <span style="width:8px;height:8px;border-radius:50%;background:${g.c};display:inline-block;"></span>${g.n}
       </div>`)}
      ${v.lesHint && html`<div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${s.lesson.hint}</div>`}
     </div>
    </div>
   </div>
  </div>
 </div>
</div>`}

${v.rPlay && html`
<div style="min-height:100vh;padding:118px 28px 80px;">
 <div style="max-width:1280px;margin:0 auto;animation:rise 0.6s both;">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px;">
   <div>
    <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${s.play.kicker}</div>
    <h2 style="margin:10px 0 8px;font-size:clamp(32px,4vw,44px);font-weight:700;letter-spacing:-0.025em;line-height:1.05;">${v.pgTitle}</h2>
    <p style="margin:0;font-size:16px;line-height:1.5;color:rgba(255,255,255,0.55);max-width:540px;text-wrap:pretty;">${v.pgDesc}</p>
   </div>
   <div style="display:flex;flex-wrap:wrap;gap:8px;max-width:420px;justify-content:flex-end;align-items:center;">
    ${v.pgInfoOn && html`<div style="font-size:12.5px;color:rgba(255,255,255,0.4);text-align:right;max-width:380px;line-height:1.5;">${v.pgInfo}</div>`}
    ${v.pgLegendOn && v.pgLegend.map(g => html`
     <button class="pill-soft" onClick=${g.onT} style="display:flex;align-items:center;gap:7px;font-family:inherit;font-size:12.5px;color:rgba(255,255,255,0.65);background:${g.bg};border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:6px 13px;cursor:pointer;opacity:${g.o};transition:all 0.2s;">
      <span style="width:8px;height:8px;border-radius:50%;background:${g.c};display:inline-block;"></span>${g.n}
     </button>`)}
    ${v.pgClusters.map(g => html`
     <span style="display:flex;align-items:center;gap:7px;font-size:12.5px;color:rgba(255,255,255,0.6);background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:6px 13px;">
      <span style="width:8px;height:8px;border-radius:50%;background:${g.c};display:inline-block;"></span>${g.n}
     </span>`)}
   </div>
  </div>
  <div style="display:flex;align-items:center;gap:12px;margin-top:24px;flex-wrap:wrap;">
   <input class="input" value=${v.pgQuery} onInput=${v.pgOnQuery} placeholder=${v.pgSearchPh} style="flex:1;min-width:220px;max-width:320px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:10px 14px;color:#f5f5f7;font-family:inherit;font-size:14px;outline:none;" />
   <div style="font-size:12.5px;color:rgba(255,255,255,0.35);font-variant-numeric:tabular-nums;">${v.pgCount}</div>
  </div>
  <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px;">
   ${v.pgGroups.map(g => html`
    <div style="display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;">
     <div style="font-size:10.5px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.32);padding:9px 0;min-width:72px;">${g.n}</div>
     <div style="display:flex;flex-wrap:wrap;gap:7px;flex:1;">
      ${g.items.map(p => html`<button class="pill" onClick=${p.onC} style="background:${p.bg};color:${p.fg};border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:7px 14px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;transition:all 0.2s;white-space:nowrap;">${p.t}</button>`)}
     </div>
    </div>`)}
   ${v.pgNoMatch && html`<div style="font-size:14px;color:rgba(255,255,255,0.4);padding:8px 0;">${v.pgNoMatch && s.pg.none}</div>`}
  </div>
  ${v.stepBtns.length > 0 && html`
  <div style="display:flex;align-items:center;gap:10px;margin-top:18px;flex-wrap:wrap;">
   <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.32);">${v.pgStepsLbl}</div>
   <div style="display:flex;gap:5px;flex-wrap:wrap;">
    ${v.stepBtns.map(b => html`<button class="pill" onClick=${b.onC} style="background:${b.on ? '#f5f5f7' : 'rgba(255,255,255,0.05)'};color:${b.on ? '#08080d' : 'rgba(255,255,255,0.6)'};border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:6px 13px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;transition:all 0.2s;font-variant-numeric:tabular-nums;">${b.t}</button>`)}
   </div>
   <div style="font-size:12px;color:rgba(255,255,255,0.35);">${v.pgStepHint}</div>
  </div>`}
  ${v.krierOn && html`
  <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px;">
   <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
    <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.32);">${s.krier.viewsLbl}</div>
    ${v.krierViews.map(b => html`<button class="pill" onClick=${b.onC} style="background:${b.bg};color:${b.fg};border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:7px 14px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;">${b.t}</button>`)}
   </div>
   ${v.krierMapOn && html`
   <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
    <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.32);">${s.krier.lensesLbl}</div>
    ${v.krierLenses.map(b => html`<button class="pill" onClick=${b.onC} style="background:${b.bg};color:${b.fg};border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:7px 14px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;">${b.t}</button>`)}
    <div style="font-size:12.5px;color:rgba(255,255,255,0.4);line-height:1.4;">${v.krierLensHint}</div>
   </div>`}
  </div>`}
  <div class="pg-grid" style="display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:20px;margin-top:18px;align-items:stretch;">
   <div style="position:relative;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:26px 26px;min-height:${v.krierMapOn ? '540px' : '0'};height:${v.krierMapOn ? '66vh' : 'auto'};padding:${v.krierMapOn ? '0' : '16px 16px 18px'};">
    ${v.krierMapOn && html`<svg viewBox=${v.pgViewBox} preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;touch-action:none;user-select:none;" ref=${el => this.watchCanvas(el, () => this.pgKey())}>
     <defs>
      <marker id="ah-pg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker>
      <marker id="ah-pg-isa" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M 1 1 L 11 6 L 1 11 Z" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.3"></path></marker>
     </defs>
     ${v.pgEdges.map(e => html`<g>
       ${e.loop
         ? html`<path d=${e.path} fill="none" stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end="url(#ah-pg)"></path>`
         : html`<line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end=${e.isa ? 'url(#ah-pg-isa)' : 'url(#ah-pg)'}></line>`}
       <text x=${e.mx} y=${e.my} text-anchor="middle" font-size="10.5" font-style="italic" fill="#ffffff" fill-opacity="0.75" stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;">${e.lbl}</text>
      </g>`)}
     ${v.pgNodes.map(n => html`<g style="cursor:grab;">
       <circle cx=${n.x} cy=${n.y} r=${n.hr} fill="transparent" onPointerDown=${n.onD}></circle>
       <circle cx=${n.x} cy=${n.y} r=${n.r} fill=${n.f} opacity=${n.o} stroke=${n.sc} stroke-width=${n.sw} onPointerDown=${n.onD}></circle>
       <text x=${n.x} y=${n.ly} text-anchor="middle" font-size="12.5" font-weight="500" fill="#ffffff" fill-opacity=${n.lo} stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;font-family:inherit;">${n.lbl}</text>
      </g>`)}
     ${v.pgTags.map(t => html`<text x=${t.x} y=${t.y} text-anchor="middle" font-size="11" font-style="italic" fill="oklch(0.85 0.09 80)" stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;">${t.t}</text>`)}
    </svg>`}
    ${v.krierFramesOn && html`
     <div class="krier-frames">
      ${[v.krierCreature, v.krierResource].map(f => html`
       <div style="background:rgba(0,0,0,0.22);border:1px solid rgba(255,255,255,0.1);border-radius:18px;padding:16px 16px 18px;display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;color:oklch(0.78 0.1 250);">${f.kicker}</div>
        <div style="font-size:18px;font-weight:700;letter-spacing:-0.02em;line-height:1.2;">${f.title}</div>
        <div style="font-size:12px;color:rgba(255,255,255,0.4);">${s.krier.inPaper} · ${f.p}</div>
        <p style="margin:0;font-size:14px;line-height:1.55;color:rgba(255,255,255,0.72);">${f.summary}</p>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
         ${f.points.map(pt => html`<div style="font-size:13px;line-height:1.45;color:rgba(255,255,255,0.62);padding-left:10px;border-left:2px solid rgba(255,255,255,0.16);">${pt}</div>`)}
        </div>
       </div>`)}
      <div style="background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.28);border-radius:18px;padding:16px 16px 18px;display:flex;flex-direction:column;gap:8px;">
       <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;color:oklch(0.85 0.09 80);">${v.krierYours.kicker}</div>
       <div style="font-size:18px;font-weight:700;letter-spacing:-0.02em;line-height:1.2;">${v.krierYours.title}</div>
       <p style="margin:0;font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.55);">${v.krierYours.hint}</p>
       <textarea class="krier-note" rows="6" maxlength="800" value=${v.krierYoursVal} onInput=${v.krierYoursOnI} placeholder=${v.krierYours.ph} style="width:100%;box-sizing:border-box;resize:vertical;min-height:120px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:12px 14px;color:#f5f5f7;font-family:inherit;font-size:16px;line-height:1.45;outline:none;"></textarea>
       <div style="font-size:12px;color:rgba(255,255,255,0.38);">${s.krier.device}</div>
      </div>
     </div>`}
    ${v.krierPreceptsOn && html`
     <div style="display:flex;flex-direction:column;gap:10px;">
      <p style="margin:0 0 4px;font-size:14.5px;line-height:1.55;color:rgba(255,255,255,0.62);">${s.krier.preceptsIntro}</p>
      ${v.krierPrecepts.map((p, i) => html`
       <div onClick=${p.onC} style="cursor:pointer;text-align:left;background:${p.on ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.2)'};border:1px solid ${p.on ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.1)'};border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline;">
         <div style="font-size:16px;font-weight:700;letter-spacing:-0.015em;">${String(i + 1).padStart(2, '0')}  ${p.t}</div>
         <div style="font-size:12px;color:rgba(255,255,255,0.4);white-space:nowrap;">${p.p}</div>
        </div>
        <div style="font-size:14px;line-height:1.55;color:rgba(255,255,255,0.68);">${p.d}</div>
        <button onClick=${(e) => { e.stopPropagation(); p.onMap(); }} style="align-self:flex-start;background:none;border:none;padding:4px 0;font-family:inherit;font-size:13px;font-weight:600;color:oklch(0.74 0.14 252);cursor:pointer;">${s.krier.showOnMap}</button>
       </div>`)}
     </div>`}
    ${v.krierLayersOn && html`
     <div style="display:flex;flex-direction:column;gap:12px;">
      <p style="margin:0;font-size:14.5px;line-height:1.55;color:rgba(255,255,255,0.62);">${s.krier.layersIntro}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
       <span style="font-size:12px;color:rgba(255,255,255,0.7);background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:5px 10px;">${s.krier.oversight}</span>
       <span style="font-size:12px;color:rgba(255,255,255,0.7);background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:5px 10px;">${s.krier.operator}</span>
      </div>
      <div class="krier-nest-wide">${krierNest(v.krierNest)}</div>
      <div class="krier-nest-narrow">
       ${v.krierLayerList.map(L => html`
        <div onClick=${L.onC} style="cursor:pointer;text-align:left;border:1.5px solid ${L.c};background:${L.on ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.2)'};border-radius:16px;padding:12px 14px;">
         <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline;">
          <div style="font-size:15px;font-weight:700;color:${L.c};">${L.n}  ${L.t}</div>
          <div style="font-size:11.5px;color:rgba(255,255,255,0.45);">${L.p}</div>
         </div>
         <div style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:2px;">${L.place}</div>
         <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.68);margin-top:4px;">${L.d}</div>
        </div>`)}
      </div>
      <div style="font-size:12.5px;line-height:1.45;color:rgba(255,255,255,0.4);">${s.krier.redrawn}</div>
     </div>`}
   </div>
   <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;padding:26px;display:flex;flex-direction:column;gap:14px;">
    ${v.inspOn && html`
     <div style="display:flex;flex-direction:column;gap:14px;flex:1;animation:fadein 0.3s both;">
      <div style="align-self:flex-start;font-size:11px;font-weight:700;letter-spacing:0.09em;color:#08080d;background:${v.inspC};border-radius:999px;padding:4px 11px;">${v.inspType}</div>
      <div style="font-size:26px;font-weight:700;letter-spacing:-0.02em;line-height:1.1;">${v.inspName}</div>
      ${v.inspDescOn && html`<div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.inspDesc}</div>`}
      ${v.krierRead && html`
       <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="border-left:3px solid #e08a3c;padding:8px 10px;background:rgba(224,138,60,0.08);border-radius:0 12px 12px 0;">
         <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#e0b08a;">${s.krier.creatureLbl}</div>
         <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.78);margin-top:4px;">${v.krierRead.creature}</div>
        </div>
        <div style="border-left:3px solid #3dbeb0;padding:8px 10px;background:rgba(42,157,143,0.1);border-radius:0 12px 12px 0;">
         <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#8fd0c8;">${s.krier.resourceLbl}</div>
         <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.78);margin-top:4px;">${v.krierRead.resource}</div>
        </div>
        <div style="font-size:12px;color:rgba(255,255,255,0.4);">${s.krier.inPaper} · ${v.krierRead.p}</div>
       </div>`}
      <div style="display:flex;flex-direction:column;gap:8px;">
       ${v.inspProps.map(p => html`
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:13.5px;">
         <span style="color:rgba(255,255,255,0.45);">${p.k}</span>
         <span style="color:rgba(255,255,255,0.85);text-align:right;">${p.v}</span>
        </div>`)}
      </div>
      <div style="height:1px;background:rgba(255,255,255,0.08);"></div>
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">${s.play.threads}</div>
      <div style="display:flex;flex-direction:column;gap:4px;">
       ${v.inspLinks.map(k => html`
        <button class="thread" onClick=${k.onC} style="display:flex;align-items:center;gap:9px;width:100%;background:none;border:none;border-radius:10px;padding:7px 8px;font-family:inherit;font-size:13.5px;cursor:pointer;text-align:left;transition:background 0.2s;">
         <span style="color:rgba(255,255,255,0.35);width:14px;flex-shrink:0;">${k.d}</span>
         <span style="color:rgba(255,255,255,0.5);font-style:italic;">${k.verb}</span>
         <span style="color:rgba(255,255,255,0.9);font-weight:600;">${k.other}</span>
         <span style="margin-left:auto;color:rgba(255,255,255,0.3);font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap;">${k.card}</span>
        </button>`)}
      </div>
     </div>`}
    ${v.krierSide && html`
     <div style="display:flex;flex-direction:column;gap:10px;flex:1;animation:fadein 0.3s both;">
      <div style="font-size:22px;font-weight:700;letter-spacing:-0.02em;line-height:1.15;">${v.krierSide.title}</div>
      <div style="font-size:12px;color:rgba(255,255,255,0.4);">${s.krier.inPaper} · ${v.krierSide.pages}</div>
      <div style="font-size:14.5px;line-height:1.55;color:rgba(255,255,255,0.72);">${v.krierSide.body}</div>
     </div>`}
    ${v.inspOff && html`
     <div style="display:flex;flex-direction:column;gap:10px;flex:1;justify-content:center;text-align:center;padding:20px 6px;">
      <div style="font-size:17px;font-weight:600;color:rgba(255,255,255,0.7);">${s.play.nothing}</div>
      <p style="margin:0;font-size:14px;line-height:1.55;color:rgba(255,255,255,0.45);">${v.inspHint}</p>
     </div>`}
    ${v.krierNoteOn && html`
     <div style="display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;">
       <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;color:oklch(0.85 0.09 80);">${s.krier.yourLbl}</div>
       <button onClick=${v.krierNoteClear} style="background:none;border:none;padding:0;font-family:inherit;font-size:12px;font-weight:600;color:rgba(255,255,255,0.4);cursor:pointer;">${s.krier.clear}</button>
      </div>
      <textarea class="krier-note" rows="3" maxlength="800" value=${v.krierNoteVal} onInput=${v.krierNoteOnI} placeholder=${s.krier.yourPh} style="width:100%;box-sizing:border-box;resize:vertical;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:10px 12px;color:#f5f5f7;font-family:inherit;font-size:16px;line-height:1.45;outline:none;"></textarea>
      <div style="font-size:12px;color:rgba(255,255,255,0.35);">${s.krier.device}</div>
     </div>`}
    <div style="height:1px;background:rgba(255,255,255,0.08);"></div>
    ${v.pgAuthor && html`<div style="font-size:12px;line-height:1.45;color:rgba(255,255,255,0.4);">${v.pgAuthor}</div>`}
    ${v.krierLinks.map(a => html`<a href=${a.href} target="_blank" rel="noopener noreferrer" style="font-size:12.5px;font-weight:600;color:oklch(0.74 0.14 252);">${a.lbl} ↗</a>`)}
    ${v.pgRdf && html`<a href=${v.pgRdf} target="_blank" rel="noopener noreferrer" style="font-size:12.5px;font-weight:600;color:oklch(0.74 0.14 252);">${v.pgRdfLbl}</a>`}
    ${v.pgRelayoutOn && html`<button onClick=${v.onRelayout} style="background:none;border:none;padding:0;font-family:inherit;font-size:12.5px;font-weight:600;color:rgba(255,255,255,0.45);cursor:pointer;text-align:left;transition:color 0.2s;">${v.pgRelayoutLbl}</button>`}
    <button class="btn-ghost" onClick=${v.goBuild} style="background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.85);border-radius:14px;padding:13px 16px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.2s;">${s.play.mapMe}</button>
   </div>
  </div>
  ${v.krierOn && html`<p style="margin:16px 0 0;max-width:760px;font-size:12.5px;line-height:1.55;color:rgba(255,255,255,0.38);">${s.krier.disclaimer}</p>`}
 </div>
</div>`}

${v.rBuild && html`
<div style="min-height:100vh;padding:118px 28px 100px;">
 <div style="max-width:1120px;margin:0 auto;">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap;">
   <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${s.build.kicker}</div>
   <div style="font-size:13px;color:rgba(255,255,255,0.45);font-variant-numeric:tabular-nums;">${s.build.step(v.bsN)}</div>
  </div>
  <div style="height:3px;border-radius:2px;background:rgba(255,255,255,0.08);margin-top:14px;overflow:hidden;">
   <div style="height:100%;border-radius:2px;background:linear-gradient(90deg, oklch(0.72 0.15 250), oklch(0.75 0.14 315));width:${v.bwPct}%;transition:width 0.4s cubic-bezier(0.2,0.7,0.2,1);"></div>
  </div>
  <div class="build-grid" style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:44px;margin-top:44px;align-items:start;">
   <div>
    ${v.bs0 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">${s.build.s0h}</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">${s.build.s0p}</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsRole.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inRole.v} onInput=${v.inRole.onI} onKeyDown=${v.inRole.onK} placeholder=${s.build.s0ph} style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inRole.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">${s.build.add}</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntRole}</div>
     </div>`}
    ${v.bs1 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">${s.build.s1h}</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">${s.build.s1p}</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsValue.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inValue.v} onInput=${v.inValue.onI} onKeyDown=${v.inValue.onK} placeholder=${s.build.s1ph} style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inValue.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">${s.build.add}</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntValue}</div>
     </div>`}
    ${v.bs2 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">${s.build.s2h}</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">${s.build.s2p}</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsHabit.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inHabit.v} onInput=${v.inHabit.onI} onKeyDown=${v.inHabit.onK} placeholder=${s.build.s2ph} style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inHabit.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">${s.build.add}</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntHabit}</div>
     </div>`}
    ${v.bs3 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">${s.build.s3h}</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">${s.build.s3p}</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsSkill.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inSkill.v} onInput=${v.inSkill.onI} onKeyDown=${v.inSkill.onK} placeholder=${s.build.s3ph} style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inSkill.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">${s.build.add}</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntSkill}</div>
     </div>`}
    ${v.bs4 && html`
     <div style="display:flex;flex-direction:column;gap:26px;animation:fadein 0.4s both;">
      <div style="display:flex;flex-direction:column;gap:10px;">
       <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">${s.build.s4h}</h2>
       <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">${s.build.s4p}</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
       <div style="font-size:12px;font-weight:600;letter-spacing:0.14em;color:oklch(0.78 0.12 350);">${s.build.people}</div>
       <div style="display:flex;flex-wrap:wrap;gap:9px;">
        ${v.chipsPerson.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
       </div>
       <div style="display:flex;gap:10px;max-width:460px;">
        <input class="input" value=${v.inPerson.v} onInput=${v.inPerson.onI} onKeyDown=${v.inPerson.onK} placeholder=${s.build.s4php} style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
        <button class="btn-add" onClick=${v.inPerson.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">${s.build.add}</button>
       </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
       <div style="font-size:12px;font-weight:600;letter-spacing:0.14em;color:oklch(0.8 0.12 80);">${s.build.goals}</div>
       <div style="display:flex;flex-wrap:wrap;gap:9px;">
        ${v.chipsGoal.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
       </div>
       <div style="display:flex;gap:10px;max-width:460px;">
        <input class="input" value=${v.inGoal.v} onInput=${v.inGoal.onI} onKeyDown=${v.inGoal.onK} placeholder=${s.build.s4phg} style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
        <button class="btn-add" onClick=${v.inGoal.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">${s.build.add}</button>
       </div>
      </div>
     </div>`}
    ${v.bs5 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">${s.build.s5h}</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">${s.build.s5p}</p>
      <div style="display:flex;flex-direction:column;gap:20px;margin-top:14px;max-width:560px;">
       ${v.attRows.map(a => html`
        <div style="display:grid;grid-template-columns:140px 1fr 56px;gap:16px;align-items:center;">
         <div style="font-size:15px;font-weight:600;">${a.l}</div>
         <input type="range" min="0" max="60" step="5" value=${a.v} onInput=${a.onS} style="width:100%;" />
         <div style="font-size:14px;color:rgba(255,255,255,0.7);font-variant-numeric:tabular-nums;text-align:right;">${a.pct}%</div>
        </div>`)}
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${s.build.s5note}</div>
     </div>`}
    <div style="display:flex;align-items:center;gap:16px;margin-top:36px;">
     ${v.bBackOn && html`<button class="navlink" onClick=${v.bBack} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;padding:14px 4px;">${s.build.back}</button>`}
     <button class="btn-primary-sm" onClick=${v.bNext} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:14px 28px;font-family:inherit;font-size:15.5px;font-weight:600;cursor:pointer;transition:all 0.25s;opacity:${v.bNextO};pointer-events:${v.bNextPe};">${v.bNextLbl}</button>
    </div>
   </div>
   <div class="build-side" style="position:sticky;top:96px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:22px;padding:24px;display:flex;flex-direction:column;gap:6px;">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;">
     <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">${s.build.inv}</div>
     <div style="font-size:12px;color:rgba(255,255,255,0.45);font-variant-numeric:tabular-nums;">${v.invTotal}</div>
    </div>
    ${v.invGroups.map(g => html`
     <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px;">
      <div style="display:flex;align-items:center;gap:7px;font-size:11.5px;font-weight:600;letter-spacing:0.1em;color:rgba(255,255,255,0.5);">
       <span style="width:8px;height:8px;border-radius:50%;background:${g.c};display:inline-block;"></span>${g.n}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
       ${g.items.map(it => html`<span style="font-size:12.5px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:4px 10px;color:rgba(255,255,255,0.75);">${it}</span>`)}
      </div>
     </div>`)}
    ${v.invEmpty && html`<div style="font-size:13px;color:rgba(255,255,255,0.4);line-height:1.5;margin-top:10px;">${s.build.invEmpty}</div>`}
    <div style="font-size:12px;color:rgba(255,255,255,0.35);margin-top:18px;">${s.build.invNote}</div>
   </div>
  </div>
 </div>
</div>`}

${v.rMe && html`
<div style="min-height:100vh;padding:118px 28px 90px;">
 <div style="max-width:1280px;margin:0 auto;">
  ${v.meOff && html`
   <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:20px;padding:90px 0;animation:rise 0.6s both;">
    <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${s.me.kicker}</div>
    <h2 style="margin:0;font-size:clamp(38px,5vw,60px);font-weight:700;letter-spacing:-0.03em;line-height:1.04;">${s.me.emptyH2}</h2>
    <p style="margin:0;max-width:520px;font-size:18px;line-height:1.55;color:rgba(255,255,255,0.55);text-wrap:pretty;">${s.me.emptyP}</p>
    <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
     <button class="btn-primary" onClick=${v.goBuild} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:15px 28px;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;transition:all 0.25s;">${s.me.emptyCta}</button>
     <button class="btn-link" onClick=${v.goLesson} style="background:none;border:none;font-family:inherit;font-size:16px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:15px 6px;">${s.me.emptyAlt}</button>
    </div>
   </div>`}
  ${v.meOn && html`
   <div style="animation:rise 0.6s both;">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px;">
     <div>
      <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">${s.me.kicker}</div>
      <h2 style="margin:10px 0 8px;font-size:clamp(32px,4vw,44px);font-weight:700;letter-spacing:-0.025em;line-height:1.05;">${s.me.h2}</h2>
      <div style="font-size:14px;color:rgba(255,255,255,0.45);">${v.meDate} · ${v.meCounts}</div>
     </div>
     <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <button onClick=${v.toggleConnect} style="background:${v.cBg};color:${v.cFg};border:1px solid ${v.cBc};border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">${v.cLbl}</button>
      <button class="btn-outline" onClick=${v.coachPack} style="background:none;color:rgba(255,255,255,0.7);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">${s.me.coach}</button>
      <button class="btn-outline" onClick=${v.exportRdf} style="background:none;color:rgba(255,255,255,0.7);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">${s.me.rdf}</button>
      <button class="btn-danger" onClick=${v.startOver} style="background:none;color:oklch(0.72 0.15 25);border:1px solid oklch(0.72 0.15 25 / 0.35);border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">${s.me.over}</button>
     </div>
    </div>
    ${v.connectOn && html`
     <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px;">
      <div style="font-size:12.5px;color:rgba(255,255,255,0.45);">${s.me.verb}</div>
      ${v.verbs.map(vb => html`<button onClick=${vb.onC} style="background:${vb.bg};color:${vb.fg};border:none;border-radius:999px;padding:7px 14px;font-family:inherit;font-size:12.5px;font-weight:500;cursor:pointer;transition:all 0.2s;">${vb.t}</button>`)}
      <div style="font-size:12.5px;color:oklch(0.74 0.14 252);">${v.connectHint}</div>
     </div>`}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:16px;margin-top:26px;">
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">${s.me.cg}</div>
      <div style="font-size:23px;font-weight:700;letter-spacing:-0.015em;">${v.cgName}</div>
      <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.cgLine}</div>
     </div>
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">${s.me.at}</div>
      <div style="font-size:23px;font-weight:700;letter-spacing:-0.015em;">${v.atName}</div>
      <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.atLine}</div>
     </div>
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">${s.me.lt}</div>
      <div style="font-size:23px;font-weight:700;letter-spacing:-0.015em;">${v.ltName}</div>
      <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.ltLine}</div>
     </div>
    </div>
    <div style="position:relative;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:26px 26px;min-height:500px;height:64vh;margin-top:20px;">
     <svg viewBox=${v.meViewBox} preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;touch-action:none;user-select:none;" ref=${el => this.watchCanvas(el, () => 'me')}>
      <defs>
       <marker id="ah-me" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker>
       <marker id="ah-me-isa" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M 1 1 L 11 6 L 1 11 Z" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.3"></path></marker>
      </defs>
      ${v.meEdges.map(e => html`<g>
        ${e.loop
          ? html`<path d=${e.path} fill="none" stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end="url(#ah-me)"></path>`
          : html`<line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end=${e.isa ? 'url(#ah-me-isa)' : 'url(#ah-me)'}></line>`}
        <text x=${e.mx} y=${e.my} text-anchor="middle" font-size="10.5" font-style="italic" fill="#ffffff" fill-opacity="0.75" stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;">${e.lbl}</text>
       </g>`)}
      ${v.meNodes.map(n => html`<g style="cursor:grab;">
        <circle cx=${n.x} cy=${n.y} r=${n.hr} fill="transparent" onPointerDown=${n.onD}></circle>
        <circle cx=${n.x} cy=${n.y} r=${n.r} fill=${n.f} opacity=${n.o} stroke=${n.sc} stroke-width=${n.sw} onPointerDown=${n.onD}></circle>
        <text x=${n.x} y=${n.ly} text-anchor="middle" font-size="12.5" font-weight="500" fill="#ffffff" fill-opacity=${n.lo} stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;font-family:inherit;">${n.lbl}</text>
       </g>`)}
     </svg>
     ${v.meSelOn && html`
      <div style="position:absolute;left:16px;bottom:16px;display:flex;align-items:center;gap:10px;background:rgba(12,12,18,0.85);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:8px 16px;animation:rise 0.25s both;">
       <span style="width:9px;height:9px;border-radius:50%;background:${v.meSelC};display:inline-block;"></span>
       <span style="font-size:14px;font-weight:600;">${v.meSelName}</span>
       <span style="font-size:12.5px;color:rgba(255,255,255,0.45);">${v.meSelMeta}</span>
      </div>`}
    </div>
    <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:14px;font-size:12.5px;color:rgba(255,255,255,0.35);">
     <div>${s.me.note1}</div>
     <div>${s.me.note2}</div>
    </div>
   </div>`}
 </div>
</div>`}

${v.toastOn && html`
 <div class="toast" style="position:fixed;bottom:30px;left:50%;transform:translateX(-50%);z-index:90;background:rgba(18,18,26,0.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:11px 22px;font-size:14px;color:rgba(255,255,255,0.9);box-shadow:0 10px 40px rgba(0,0,0,0.5);animation:rise 0.3s both;white-space:nowrap;">${v.toastText}</div>`}
</div>`;
  }
}

render(html`<${App} />`, document.getElementById('root'));
