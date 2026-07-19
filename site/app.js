// mygorithm — production port of design/Mygorithm.dc.html
// Hero: the "living graph" variant (Hero 03), hard-wired per Tony's pick.
// Runtime: vendored Preact + HTM (no build step, no CDN, fully self-contained).
// The force simulation, data, and interaction logic are ported 1:1 from the
// design comp; the design tool's hero switcher is intentionally not shipped.

import { html, render, Component } from './vendor/preact-htm.module.js';
import { T, VERBS, PAL, CATS, SUG, LSTEPS, LESSONS, QUIZ, MAYA, HERO, LES, LESTAGS } from './data.js';
import { buildCoachPack } from './coachpack.js';

const ROUTES = ['home','learn','cat','lesson','play','build','me'];
const routeFromHash = () => {
  const r = (location.hash || '').replace(/^#\/?/, '') || 'home';
  return ROUTES.indexOf(r) >= 0 ? r : 'home';
};

class App extends Component {
  constructor() {
    super();
    this.state = {
      route: routeFromHash(), lessonStep: 0, q1: null, q2: null, sel: 'cur', hidden: {}, pgId: 'maya', buildStep: 0,
      picks: { role: [], value: [], habit: [], skill: [], person: [], goal: [] },
      ins: { role: '', value: '', habit: '', skill: '', person: '', goal: '' },
      att: {}, me: null, connect: false, linkFrom: null, verb: 'relates to', meSel: null, toast: ''
    };
    this.sims = {};
  }

  /* ---------- force simulation (ported verbatim) ---------- */

  mkSim(defs, eds, w, h) {
    const ang = { you: 0, role: -1.15, value: 0.7, habit: 1.9, skill: 3.0, person: 4.1, goal: 5.15 }, cnt = {};
    const nodes = defs.map(d => {
      const k = (cnt[d.type] = (cnt[d.type] || 0) + 1);
      const a = (ang[d.type] || 0) + k * (d.type === 'ent' ? 1.05 : 0.62), rad = d.type === 'you' ? 0 : 145 + (k % 3) * 44;
      return Object.assign({ r: 12, vx: 0, vy: 0, fx: null, fy: null, x: w / 2 + Math.cos(a) * rad + ((k * 7) % 11) - 5, y: h / 2 + Math.sin(a) * rad * 0.75 + ((k * 5) % 9) - 4 }, d);
    });
    return { nodes, edges: eds.map(e => Object.assign({}, e)), w, h, alpha: 1 };
  }
  simFrom(m) {
    return { nodes: m.nodes.map(n => Object.assign({ vx: 0, vy: 0, fx: null, fy: null, r: 12 }, n)), edges: m.edges.map(e => Object.assign({}, e)), w: 980, h: 640, alpha: 0.12 };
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
        let f = Math.min(11, 5200 / d2); const min = n.r + m.r + 38; if (d < min) f += (min - d) * 0.09;
        f *= a; dx /= d; dy /= d; n.vx += dx * f; n.vy += dy * f; m.vx -= dx * f; m.vy -= dy * f;
      }
      n.vx += (s.w / 2 - n.x) * 0.0045 * a; n.vy += (s.h / 2 - n.y) * 0.006 * a;
    }
    s.edges.forEach(e => {
      if (e.step != null && e.step > step) return;
      const p = byId[e.from], q = byId[e.to]; if (!p || !q || !vis(p) || !vis(q)) return;
      let dx = q.x - p.x, dy = q.y - p.y; const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d - (e.len || 115)) * 0.012 * a; dx /= d; dy /= d;
      p.vx += dx * f; p.vy += dy * f; q.vx -= dx * f; q.vy -= dy * f;
    });
    ns.forEach(n => {
      if (n.fx != null) { n.x = n.fx; n.y = n.fy; n.vx = 0; n.vy = 0; return; }
      n.vx *= 0.8; n.vy *= 0.8;
      n.x += Math.max(-8, Math.min(8, n.vx)); n.y += Math.max(-8, Math.min(8, n.vy));
      n.x = Math.min(s.w - 52, Math.max(52, n.x)); n.y = Math.min(s.h - 56, Math.max(46, n.y));
    });
    s.alpha = a < 0.006 ? 0 : a * 0.986;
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
  }

  /* ---------- lifecycle ---------- */

  componentDidMount() {
    this.sims.hero = this.mkSim(HERO.n, HERO.e, 760, 560);
    this.sims.lesson = this.mkSim(LES.n, LES.e, 720, 520);
    this.sims.play = this.mkSim(MAYA.n, MAYA.e, 980, 640);
    try { const s = JSON.parse(localStorage.getItem('mygorithm.v1') || 'null'); if (s && s.nodes && s.nodes.length) { this.sims.me = this.simFrom(s); this.setState({ me: s }); } } catch (err) {}
    this._mv = (e) => this.onMove(e);
    this._up = () => this.onUp();
    this._hc = () => this.onHashChange();
    window.addEventListener('pointermove', this._mv);
    window.addEventListener('pointerup', this._up);
    window.addEventListener('hashchange', this._hc);
    this.raf = requestAnimationFrame(() => this.loopTick());
  }
  componentWillUnmount() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('pointermove', this._mv);
    window.removeEventListener('pointerup', this._up);
    window.removeEventListener('hashchange', this._hc);
    clearTimeout(this._tt);
  }

  /* ---------- routing ---------- */

  bump(r) {
    const k = r === 'lesson' ? 'lesson' : (r === 'play' ? this.pgKey() : (r === 'me' ? 'me' : null));
    if (k && this.sims[k]) this.sims[k].alpha = Math.max(this.sims[k].alpha, 0.25);
    if (r === 'home' && this.sims.hero) this.sims.hero.alpha = Math.max(this.sims.hero.alpha, 0.25);
  }
  go(r) {
    window.scrollTo(0, 0);
    this.bump(r);
    this.setState({ route: r });
    const h = r === 'home' ? '#/' : '#/' + r;
    if (location.hash !== h) location.hash = h;
  }
  onHashChange() {
    const r = routeFromHash();
    if (r !== this.state.route) { window.scrollTo(0, 0); this.bump(r); this.setState({ route: r }); }
  }

  /* ---------- playground ---------- */

  pgKey() { return this.state.pgId === 'maya' ? 'play' : 'pg-' + this.state.pgId; }
  ensureCat(id) {
    const k = 'pg-' + id; if (this.sims[k]) return;
    const c = CATS.find(x => x.id === id); if (!c) return;
    const defs = c.n.map((n, i) => Object.assign({}, n, { type: 'ent', r: 15, c: PAL[i % PAL.length] }));
    this.sims[k] = this.mkSim(defs, c.e, 980, 640);
  }
  switchPg(id) {
    if (id !== 'maya') this.ensureCat(id);
    const k = id === 'maya' ? 'play' : 'pg-' + id;
    if (this.sims[k]) this.sims[k].alpha = Math.max(this.sims[k].alpha, 0.6);
    this.setState({ pgId: id, sel: null, hidden: {} });
  }
  loadCat(id) { this.switchPg(id); this.go('play'); }
  notify(m) { clearTimeout(this._tt); this.setState({ toast: m }); this._tt = setTimeout(() => this.setState({ toast: '' }), 2600); }
  setLessonStep(n) {
    n = Math.max(0, Math.min(6, n));
    if (this.sims.lesson) this.sims.lesson.alpha = Math.max(this.sims.lesson.alpha, 0.5);
    this.setState({ lessonStep: n });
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
    if (!p.role.length) { this.notify('Pick at least one role first.'); this.setState({ buildStep: 0 }); return; }
    const att = this.normAtt(); const nds = [{ id: 'you', type: 'you', label: 'You', r: 21 }]; const eds = [];
    const add = (cat, l, i) => { const id = cat + '-' + i; nds.push({ id, type: cat, label: l, r: cat === 'role' ? 13 + Math.round((att[l] || 0) * 0.18) : (cat === 'goal' || cat === 'value' ? 12 : 11) }); return id; };
    p.role.forEach((l, i) => { const id = add('role', l, i); eds.push({ from: 'you', to: id, lbl: 'embodies', len: 135 }); });
    p.value.forEach((l, i) => { const id = add('value', l, i); eds.push({ from: 'role-' + (i % p.role.length), to: id, lbl: 'guided by' }); });
    p.goal.forEach((l, i) => { const id = add('goal', l, i); eds.push({ from: id, to: 'role-' + (i % p.role.length), lbl: 'advances' }); });
    p.habit.forEach((l, i) => { const id = add('habit', l, i); eds.push({ from: id, to: 'role-' + (i % p.role.length), lbl: 'sustains' }); });
    p.skill.forEach((l, i) => { const id = add('skill', l, i); eds.push(p.goal.length ? { from: id, to: 'goal-' + (i % p.goal.length), lbl: 'serves' } : { from: id, to: 'role-' + (i % p.role.length), lbl: 'serves' }); });
    p.person.forEach((l, i) => { const id = add('person', l, i); eds.push({ from: id, to: 'role-' + (i % p.role.length), lbl: 'shares' }); });
    this.sims.me = this.mkSim(nds, eds, 980, 640);
    const me = { nodes: this.sims.me.nodes.map(n => ({ id: n.id, type: n.type, label: n.label, r: n.r, x: Math.round(n.x), y: Math.round(n.y) })), edges: eds.map(e => ({ from: e.from, to: e.to, lbl: e.lbl, len: e.len })), att, ts: Date.now() };
    try { localStorage.setItem('mygorithm.v1', JSON.stringify(me)); } catch (err) {}
    this.setState({ me, meSel: null, connect: false, linkFrom: null });
    this.go('me');
    this.notify('Woven. This is you — so far.');
  }

  /* ---------- your mygorithm ---------- */

  meClick(n) {
    const st = this.state;
    if (st.connect) {
      if (!st.linkFrom) { this.setState({ linkFrom: n.id }); this.notify('First node: ' + n.label + ' — now pick a second.'); }
      else if (n.id !== st.linkFrom) {
        this.sims.me.edges.push({ from: st.linkFrom, to: n.id, lbl: st.verb });
        this.sims.me.alpha = Math.max(this.sims.me.alpha, 0.3);
        const me = this.serializeMe(st.me ? st.me.att : {});
        try { localStorage.setItem('mygorithm.v1', JSON.stringify(me)); } catch (err) {}
        this.setState({ me, connect: false, linkFrom: null });
        this.notify('Thread added.');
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
    this.notify('mygorithm.rdf — the same RDF the open-source playground speaks.');
  }
  coachPack() {
    const m = this.state.me; if (!m) return;
    const md = buildCoachPack(m);
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mygorithm-coach-pack.md'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    const done = ok => this.notify(ok ? 'Coach Pack copied + downloaded — paste it to any agent.' : 'Coach Pack downloaded — paste it to any agent.');
    try { navigator.clipboard.writeText(md).then(() => done(true), () => done(false)); } catch (err) { done(false); }
  }
  startOver() {
    if (!window.confirm('Erase your mygorithm and start again?')) return;
    try { localStorage.removeItem('mygorithm.v1'); } catch (err) {}
    this.sims.me = null;
    this.setState({ me: null, buildStep: 0, meSel: null, connect: false, linkFrom: null, att: {} });
    this.go('build');
  }

  /* ---------- graph → render values ---------- */

  gvals(key, opt) {
    opt = opt || {};
    const s = this.sims[key]; if (!s) return { nodes: [], edges: [], tags: [] };
    const step = (key === 'lesson') ? this.state.lessonStep : 99;
    const byId = {}; s.nodes.forEach(n => { byId[n.id] = n; });
    const vis = n => n && (n.step == null || n.step <= step) && !(opt.hidden && opt.hidden[n.type]);
    const sel = opt.sel || null; const adj = {};
    if (sel) s.edges.forEach(e => { if (e.from === sel) adj[e.to] = 1; if (e.to === sel) adj[e.from] = 1; });
    const edges = [];
    s.edges.forEach(e => {
      if (e.step != null && e.step > step) return;
      const p = byId[e.from], q = byId[e.to]; if (!vis(p) || !vis(q)) return;
      let dx = q.x - p.x, dy = q.y - p.y; const d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
      const x1 = p.x + dx * (p.r + 2), y1 = p.y + dy * (p.r + 2), x2 = q.x - dx * (q.r + 8), y2 = q.y - dy * (q.r + 8);
      const on = sel && (e.from === sel || e.to === sel);
      const showL = on || opt.lblAll;
      edges.push({ x1: +x1.toFixed(1), y1: +y1.toFixed(1), x2: +x2.toFixed(1), y2: +y2.toFixed(1), o: on ? 0.85 : (sel ? 0.1 : 0.26), w: on ? 1.8 : 1.1, da: e.da || '', lbl: showL ? e.lbl : '', mx: +((x1 + x2) / 2).toFixed(1), my: +((y1 + y2) / 2 - 6).toFixed(1) });
    });
    const nodes = s.nodes.filter(vis).map(n => {
      const base = (key === 'lesson' && step < 1 && n.type !== 'you') ? '#75757f' : (n.c || T[n.type].c);
      return {
        x: +n.x.toFixed(1), y: +n.y.toFixed(1), r: n.r, hr: n.r + 14,
        f: n.cls ? 'rgba(255,255,255,0.02)' : base,
        o: sel ? ((n.id === sel || adj[n.id]) ? 1 : 0.3) : 1,
        sw: n.id === sel ? 2.5 : (n.cls ? 1.4 : 0),
        sc: n.cls ? base : '#f5f5f7',
        da: n.cls ? '4 5' : '',
        lbl: n.label, ly: +(n.y + n.r + 16).toFixed(1),
        lo: sel ? ((n.id === sel || adj[n.id]) ? 0.9 : 0.25) : 0.8,
        onD: (e) => this.startDrag(e, s, n, opt.onSel)
      };
    });
    let tags = [];
    if (key === 'lesson' && step === 2) { tags = LESTAGS.map(t => { const n = byId[t.id]; return { x: +n.x.toFixed(1), y: +(n.y - n.r - 12).toFixed(1), t: t.t }; }); }
    return { nodes, edges, tags };
  }

  renderVals() {
    const st = this.state, r = st.route;
    const navTabs = [['Ontology School', 'learn', r === 'learn' || r === 'lesson'], ['Catalogue', 'cat', r === 'cat'], ['Playground', 'play', r === 'play'], ['Your Mygorithm', 'me', r === 'me' || r === 'build']].map(t => ({ l: t[0], c: t[2] ? '#f5f5f7' : 'rgba(255,255,255,0.55)', onC: () => this.go(t[1]) }));
    const hero = this.gvals('hero', {});
    const les = this.gvals('lesson', { lblAll: st.lessonStep >= 3 });
    const pk = this.pgKey();
    const curCat = st.pgId === 'maya' ? null : CATS.find(c => c.id === st.pgId);
    const pg = this.gvals(pk, { sel: st.sel, onSel: n => this.setState({ sel: this.state.sel === n.id ? null : n.id }), hidden: st.pgId === 'maya' ? st.hidden : null, lblAll: st.pgId !== 'maya' });
    const me = this.gvals('me', { sel: st.meSel, onSel: n => this.meClick(n) });
    const ls = LSTEPS[Math.min(st.lessonStep, 5)];
    const lsQuiz = st.lessonStep === 6;
    const lsDots = [0, 1, 2, 3, 4, 5, 6].map(i => ({ bg: i <= st.lessonStep ? '#f5f5f7' : 'rgba(255,255,255,0.18)' }));
    const qOpts = (qi, pick) => QUIZ[qi].opts.map((t, j) => {
      const a = QUIZ[qi].a; let bg = 'rgba(255,255,255,0.035)', bc = 'rgba(255,255,255,0.12)', fg = 'rgba(255,255,255,0.8)', ic = '';
      if (pick != null) {
        if (j === pick && j === a) { bg = 'oklch(0.72 0.15 150 / 0.14)'; bc = 'oklch(0.72 0.15 150 / 0.7)'; fg = '#eafff1'; ic = '✓'; }
        else if (j === pick) { bg = 'oklch(0.62 0.19 25 / 0.12)'; bc = 'oklch(0.62 0.19 25 / 0.6)'; fg = '#ffe9e6'; ic = '✕'; }
        else if (j === a && pick !== a) { bc = 'oklch(0.72 0.15 150 / 0.4)'; }
      }
      return { t, bg, bc, fg, ic, onC: () => this.setState(qi === 0 ? { q1: j } : { q2: j }) };
    });
    const quizDone = st.q1 === QUIZ[0].a && st.q2 === QUIZ[1].a;
    const lessons = LESSONS.map((L, i) => {
      const badge = i === 0 ? (quizDone ? 'Completed' : 'New') : 'Soon';
      const bc = i === 0 ? (quizDone ? 'oklch(0.75 0.14 150)' : 'oklch(0.75 0.14 252)') : 'rgba(255,255,255,0.35)';
      const bb = i === 0 ? (quizDone ? 'oklch(0.75 0.14 150 / 0.4)' : 'oklch(0.75 0.14 252 / 0.4)') : 'rgba(255,255,255,0.14)';
      return { n: L.n, t: L.t, d: L.d, badge, bc, bb, o: L.open ? 1 : 0.42, cur: L.open ? 'pointer' : 'default', onC: L.open ? () => this.go('lesson') : () => {} };
    });
    const ps = this.sims[pk];
    const selN = (st.sel && ps) ? ps.nodes.find(n => n.id === st.sel) : null;
    const pgById = {}; if (ps) ps.nodes.forEach(n => { pgById[n.id] = n; });
    const inspLinks = (selN && ps) ? ps.edges.filter(e => e.from === st.sel || e.to === st.sel).map(e => {
      const oid = e.from === st.sel ? e.to : e.from; const o = pgById[oid];
      return { d: e.from === st.sel ? '→' : '←', verb: e.lbl, other: o.label, card: e.card || '', onC: () => this.setState({ sel: oid }) };
    }) : [];
    const pgPicker = [{ t: 'Maya — personal', id: 'maya' }].concat(CATS.map(c => ({ t: c.name, id: c.id }))).map(p => ({ t: p.t, bg: st.pgId === p.id ? '#f5f5f7' : 'rgba(255,255,255,0.05)', fg: st.pgId === p.id ? '#08080d' : 'rgba(255,255,255,0.65)', onC: () => this.switchPg(p.id) }));
    const catCards = [{ domain: 'Personal', ac: 'oklch(0.74 0.14 252)', badge: 'The point', name: 'Maya’s mygorithm', desc: 'One knowledge worker mapped as an ontology — the example the School teaches from.', dots: ['role', 'value', 'habit', 'skill', 'person', 'goal'].map(t => ({ c: T[t].c })), meta: '20 entities · 22 threads', onC: () => this.loadCat('maya') }]
      .concat(CATS.map((c, i) => ({ domain: c.domain, ac: PAL[i % PAL.length], badge: 'Official', name: c.name, desc: c.desc, dots: c.n.map((x, j) => ({ c: PAL[j % PAL.length] })), meta: c.n.length + ' entity types · ' + c.e.length + ' relationships', onC: () => this.loadCat(c.id) })));
    const pgLegend = ['role', 'value', 'habit', 'skill', 'person', 'goal'].map(t => ({ n: T[t].n, c: T[t].c, o: st.hidden[t] ? 0.35 : 1, bg: st.hidden[t] ? 'transparent' : 'rgba(255,255,255,0.05)', onT: () => { const h = { ...this.state.hidden }; h[t] = !h[t]; this.setState({ hidden: h }); } }));
    const cats = ['role', 'value', 'habit', 'skill', 'person', 'goal'];
    const chip = (cat) => {
      const sug = SUG[cat]; const list = sug.concat(st.picks[cat].filter(x => sug.indexOf(x) < 0)); const c = T[cat].c;
      return list.map(t => {
        const on = st.picks[cat].indexOf(t) >= 0;
        return { t, bg: on ? c : 'rgba(255,255,255,0.04)', fg: on ? '#08080d' : 'rgba(255,255,255,0.75)', bc: on ? 'transparent' : 'rgba(255,255,255,0.14)', onT: () => this.togglePick(cat, t) };
      });
    };
    const inp = (cat) => ({ v: st.ins[cat], onI: (e) => { const ins = { ...this.state.ins }; ins[cat] = e.target.value; this.setState({ ins }); }, onK: (e) => { if (e.key === 'Enter') this.addCustom(cat); }, onA: () => this.addCustom(cat) });
    const cnt = (cat) => st.picks[cat].length ? st.picks[cat].length + ' selected' : 'None yet';
    const invGroups = cats.filter(c => st.picks[c].length).map(c => ({ n: T[c].n.toUpperCase(), c: T[c].c, items: st.picks[c] }));
    const invTotal = cats.reduce((n, c) => n + st.picks[c].length, 0);
    let sum = 0; st.picks.role.forEach(l => { sum += st.att[l] != null ? st.att[l] : 25; });
    const attRows = st.picks.role.map(l => {
      const v = st.att[l] != null ? st.att[l] : 25;
      return { l, v, pct: sum ? Math.round(v / sum * 100) : 0, onS: (e) => { const att = { ...this.state.att }; att[l] = +e.target.value; this.setState({ att }); } };
    });
    const bsN = st.buildStep + 1;
    const bNextLbl = st.buildStep < 5 ? 'Continue' : 'Weave my mygorithm';
    const bNext = st.buildStep < 5 ? () => this.setState({ buildStep: st.buildStep + 1 }) : () => this.weave();
    const bLocked = st.buildStep === 0 && !st.picks.role.length;
    let meVals = { meOn: false, cgName: '', cgLine: '', atName: '', atLine: '', ltName: '', ltLine: '', meDate: '', meCounts: '' };
    if (st.me) {
      const m = st.me, deg = {};
      m.edges.forEach(e => { deg[e.from] = (deg[e.from] || 0) + 1; deg[e.to] = (deg[e.to] || 0) + 1; });
      const cands = m.nodes.filter(n => n.type !== 'you').sort((a, b) => (deg[b.id] || 0) - (deg[a.id] || 0));
      const c = cands[0];
      const loose = m.nodes.filter(n => n.type !== 'you' && (deg[n.id] || 0) <= 1).length;
      let atName = '—', atLine = 'Attention shares appear when you map roles.';
      const ae = Object.keys(m.att || {}).sort((a, b) => m.att[b] - m.att[a]);
      if (ae.length) {
        const top = ae[0]; const rn = m.nodes.find(n => n.type === 'role' && n.label === top);
        let gv = null; if (rn) m.edges.forEach(e => { if (e.from === rn.id && e.lbl === 'guided by' && !gv) { const vn = m.nodes.find(n => n.id === e.to); gv = vn ? vn.label : null; } });
        atName = top + ' · ' + m.att[top] + '%';
        atLine = gv ? ('Your biggest claim on attention, guided by ' + gv + '.') : 'Your biggest claim on attention. No value guides it yet — worth a thread?';
      }
      meVals = {
        meOn: true,
        cgName: c ? c.label : '—',
        cgLine: c ? ((deg[c.id] || 0) + ' threads route through it — your map’s center of gravity.') : '',
        atName, atLine,
        ltName: loose === 0 ? 'None' : String(loose),
        ltLine: loose === 0 ? 'Every entity holds at least two threads. Well woven.' : (loose === 1 ? 'One entity hangs by a single thread — underconnected, or just unexamined?' : loose + ' entities hang by a single thread — underconnected, or just unexamined?'),
        meDate: 'Woven ' + new Date(m.ts).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }),
        meCounts: m.nodes.length + ' entities · ' + m.edges.length + ' threads'
      };
    }
    const meSelN = st.meSel && this.sims.me ? this.sims.me.nodes.find(n => n.id === st.meSel) : null;
    let meSelDeg = 0; if (meSelN && this.sims.me) this.sims.me.edges.forEach(e => { if (e.from === st.meSel || e.to === st.meSel) meSelDeg++; });
    const verbs = VERBS.map(v => ({ t: v, bg: st.verb === v ? '#f5f5f7' : 'rgba(255,255,255,0.06)', fg: st.verb === v ? '#08080d' : 'rgba(255,255,255,0.7)', onC: () => this.setState({ verb: v }) }));
    return {
      rHome: r === 'home', rLearn: r === 'learn', rLesson: r === 'lesson', rPlay: r === 'play', rBuild: r === 'build', rMe: r === 'me', rCat: r === 'cat',
      navTabs,
      goHome: () => this.go('home'), goLearn: () => this.go('learn'), goLesson: () => this.go('lesson'), goPlay: () => this.go('play'), goBuild: () => this.go('build'), goBegin: () => this.go(st.me ? 'me' : 'build'), goCat: () => this.go('cat'),
      heroNodes: hero.nodes, heroEdges: hero.edges,
      lsKicker: ls.k, lsTitle: ls.t, lsBody: ls.b, lsN: st.lessonStep + 1, lsDots,
      lsContent: !lsQuiz, lsQuiz,
      lsBackOn: st.lessonStep > 0, lsBack: () => this.setLessonStep(st.lessonStep - 1),
      lsNext: () => this.setLessonStep(st.lessonStep + 1), lsNextLbl: st.lessonStep === 5 ? 'Take the quiz' : 'Continue',
      lesNodes: les.nodes, lesEdges: les.edges, lesTags: les.tags,
      lesLegendOn: st.lessonStep >= 1, lesHint: st.lessonStep < 1,
      lesLegend: [{ n: 'Person', c: '#f5f5f7' }, { n: 'Role', c: T.role.c }, { n: 'Habit', c: T.habit.c }, { n: 'Value', c: T.value.c }, { n: 'Goal', c: T.goal.c }],
      q1Text: QUIZ[0].q, q2Text: QUIZ[1].q,
      q1opts: qOpts(0, st.q1), q2opts: qOpts(1, st.q2),
      q1fbOn: st.q1 != null, q2fbOn: st.q2 != null,
      q1fb: st.q1 == null ? '' : (st.q1 === QUIZ[0].a ? QUIZ[0].ok : QUIZ[0].no),
      q2fb: st.q2 == null ? '' : (st.q2 === QUIZ[1].a ? QUIZ[1].ok : QUIZ[1].no),
      q1fbC: st.q1 === QUIZ[0].a ? 'oklch(0.78 0.13 150)' : 'oklch(0.75 0.14 25)',
      q2fbC: st.q2 === QUIZ[1].a ? 'oklch(0.78 0.13 150)' : 'oklch(0.75 0.14 25)',
      quizDone, lessons,
      pgNodes: pg.nodes, pgEdges: pg.edges, pgLegend, pgPicker, catCards,
      pgTitle: curCat ? curCat.name + '.' : 'Maya’s mygorithm.',
      pgDesc: curCat ? (curCat.desc + ' Labels stay on — read the verbs.') : 'One knowledge worker, fully mapped. Click any node to read it; drag to rearrange; toggle kinds below.',
      pgLegendOn: st.pgId === 'maya', pgInfoOn: !!curCat,
      pgInfo: curCat ? (curCat.n.length + ' entity types · ' + curCat.e.length + ' relationships · Official sample from the open-source Ontology Playground (MIT)') : '',
      inspHint: curCat ? 'Click an entity type to read its properties and relationships.' : 'Click a node to read its properties and threads. Try Curiosity — see what it guides.',
      inspDescOn: !!(selN && selN.desc), inspDesc: (selN && selN.desc) || '',
      inspOn: !!selN, inspOff: !selN,
      inspName: selN ? selN.label : '', inspType: selN ? T[selN.type].s : '', inspC: selN ? T[selN.type].c : '#fff',
      inspProps: selN ? Object.keys(selN.props || {}).map(k => ({ k, v: selN.props[k] })) : [],
      inspLinks,
      bs0: st.buildStep === 0, bs1: st.buildStep === 1, bs2: st.buildStep === 2, bs3: st.buildStep === 3, bs4: st.buildStep === 4, bs5: st.buildStep === 5,
      bsN, bwPct: Math.round(bsN / 6 * 100),
      chipsRole: chip('role'), chipsValue: chip('value'), chipsHabit: chip('habit'), chipsSkill: chip('skill'), chipsPerson: chip('person'), chipsGoal: chip('goal'),
      inRole: inp('role'), inValue: inp('value'), inHabit: inp('habit'), inSkill: inp('skill'), inPerson: inp('person'), inGoal: inp('goal'),
      cntRole: cnt('role'), cntValue: cnt('value'), cntHabit: cnt('habit'), cntSkill: cnt('skill'),
      invGroups, invTotal: invTotal + (invTotal === 1 ? ' entity' : ' entities'), invEmpty: invTotal === 0,
      attRows,
      bBackOn: st.buildStep > 0, bBack: () => this.setState({ buildStep: st.buildStep - 1 }),
      bNext, bNextLbl, bNextO: bLocked ? 0.35 : 1, bNextPe: bLocked ? 'none' : 'auto',
      meOff: !st.me, ...meVals,
      meNodes: me.nodes, meEdges: me.edges,
      connectOn: st.connect,
      toggleConnect: () => this.setState({ connect: !this.state.connect, linkFrom: null, meSel: null }),
      cLbl: st.connect ? 'Cancel connect' : 'Connect nodes',
      cBg: st.connect ? '#f5f5f7' : 'transparent', cFg: st.connect ? '#08080d' : 'rgba(255,255,255,0.7)', cBc: st.connect ? 'transparent' : 'rgba(255,255,255,0.16)',
      verbs,
      connectHint: st.connect ? (st.linkFrom ? 'Now pick a second node.' : 'Pick the first node on the map.') : '',
      meSelOn: !!meSelN, meSelName: meSelN ? meSelN.label : '', meSelC: meSelN ? T[meSelN.type].c : '#fff',
      meSelMeta: meSelN ? (T[meSelN.type].s + ' · ' + meSelDeg + (meSelDeg === 1 ? ' thread' : ' threads')) : '',
      exportRdf: () => this.exportRdf(), coachPack: () => this.coachPack(), startOver: () => this.startOver(),
      toastOn: !!st.toast, toastText: st.toast
    };
  }

  /* ---------- view ---------- */

  render() {
    const v = this.renderVals();
    const logo = html`<svg width="20" height="20" viewBox="0 0 20 20" style="display:block;"><line x1="5" y1="14" x2="10" y2="5" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"></line><line x1="10" y1="5" x2="15" y2="13" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"></line><circle cx="5" cy="14" r="3" fill="oklch(0.74 0.13 245)"></circle><circle cx="10" cy="5" r="3" fill="#f5f5f7"></circle><circle cx="15" cy="13" r="3" fill="oklch(0.74 0.13 305)"></circle></svg>`;

    return html`
<div style="min-height:100vh;background:#050508;color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text','Segoe UI',Helvetica,Arial,sans-serif;overflow-x:hidden;">
<nav style="position:fixed;top:0;left:0;right:0;z-index:60;background:rgba(6,6,10,0.6);backdrop-filter:blur(24px) saturate(1.4);-webkit-backdrop-filter:blur(24px) saturate(1.4);border-bottom:1px solid rgba(255,255,255,0.07);">
 <div style="max-width:1240px;margin:0 auto;height:58px;display:flex;align-items:center;gap:30px;padding:0 28px;">
  <button onClick=${v.goHome} style="display:flex;align-items:center;gap:9px;background:none;border:none;color:#f5f5f7;font-family:inherit;font-size:17px;font-weight:700;letter-spacing:-0.02em;cursor:pointer;padding:0;">
   ${logo}
   mygorithm</button>
  <div style="flex:1;"></div>
  <div class="nav-tabs" style="display:flex;align-items:center;gap:26px;">
   ${v.navTabs.map(t => html`<button class="navlink" onClick=${t.onC} style="background:none;border:none;font-family:inherit;font-size:14px;font-weight:500;color:${t.c};cursor:pointer;padding:6px 0;transition:color 0.2s;white-space:nowrap;">${t.l}</button>`)}
   <button class="btn-white" onClick=${v.goBegin} style="background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:8px 18px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">Begin</button>
  </div>
 </div>
</nav>

${v.rHome && html`
<div>
 <section style="position:relative;min-height:100vh;display:flex;align-items:center;padding:150px 28px 90px;overflow:hidden;">
  <div style="position:absolute;top:-240px;right:-140px;width:900px;height:700px;background:radial-gradient(closest-side, oklch(0.42 0.1 265 / 0.3), transparent 70%);filter:blur(30px);pointer-events:none;"></div>
  <div style="position:relative;max-width:1240px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:56px;align-items:center;width:100%;">
   <div style="display:flex;flex-direction:column;gap:22px;animation:rise 0.8s cubic-bezier(0.2,0.7,0.2,1) both;">
    <div style="font-size:13px;font-weight:600;letter-spacing:0.24em;color:rgba(255,255,255,0.48);">MYGORITHM</div>
    <h1 style="margin:0;font-size:clamp(48px,6vw,84px);font-weight:700;letter-spacing:-0.034em;line-height:1.02;color:#f5f5f7;">You are a system.<br /><span style="background:linear-gradient(95deg, oklch(0.78 0.15 250), oklch(0.8 0.14 315));-webkit-background-clip:text;background-clip:text;color:transparent;">Meet it.</span></h1>
    <p style="margin:0;max-width:520px;font-size:19px;line-height:1.55;color:rgba(255,255,255,0.6);text-wrap:pretty;">Roles, values, habits, people, goals — and the threads between them. This is a mygorithm: a map of one particular human. Drag it around. Then build yours.</p>
    <div style="display:flex;align-items:center;gap:18px;margin-top:6px;flex-wrap:wrap;">
     <button class="btn-primary" onClick=${v.goBegin} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:15px 28px;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;transition:all 0.25s;">Begin your mygorithm</button>
     <button class="btn-link" onClick=${v.goLesson} style="background:none;border:none;font-family:inherit;font-size:16px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:15px 6px;transition:color 0.2s;">What's an ontology? →</button>
    </div>
    <div style="font-size:13px;color:rgba(255,255,255,0.35);margin-top:2px;">Free · Open source · Stays on your device</div>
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
    <div style="position:absolute;bottom:14px;left:0;right:0;text-align:center;font-size:12.5px;color:rgba(255,255,255,0.35);pointer-events:none;">A mygorithm — go ahead, drag its nodes</div>
   </div>
  </div>
 </section>

 <section style="padding:150px 28px 40px;">
  <div style="max-width:760px;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:18px;">
   <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">THE ORIGIN</div>
   <h2 style="margin:0;font-size:clamp(36px,4.6vw,56px);font-weight:700;letter-spacing:-0.028em;line-height:1.05;text-wrap:balance;">It started with cows.</h2>
   <p style="margin:0;font-size:18.5px;line-height:1.6;color:rgba(255,255,255,0.6);text-wrap:pretty;">On farms run by smart collars, every cow carries a live model of itself — where it grazes, how it moves, what it needs next. The farmers call it a cowgorithm, and it quietly runs the herd. Which raises a question with some dignity at stake: if every cow gets a model of its own, why don't you?</p>
  </div>
  <div style="max-width:880px;margin:56px auto 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:18px;">
   <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:30px 32px;text-align:left;">
    <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;color:rgba(255,255,255,0.85);margin-bottom:18px;">cowgorithm</div>
    <div style="display:flex;flex-direction:column;gap:12px;font-size:16px;color:rgba(255,255,255,0.55);">
     <div>Written by sensors</div>
     <div>Owned by the farm</div>
     <div>Optimized for the herd</div>
    </div>
   </div>
   <div style="background:linear-gradient(160deg, oklch(0.3 0.06 265 / 0.28), rgba(255,255,255,0.03));border:1px solid oklch(0.6 0.14 260 / 0.45);border-radius:24px;padding:30px 32px;text-align:left;">
    <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;margin-bottom:18px;background:linear-gradient(95deg, oklch(0.8 0.14 250), oklch(0.82 0.13 315));-webkit-background-clip:text;background-clip:text;color:transparent;">mygorithm</div>
    <div style="display:flex;flex-direction:column;gap:12px;font-size:16px;color:rgba(255,255,255,0.78);">
     <div>Written by you</div>
     <div>Owned by you</div>
     <div>Optimized for a life you choose</div>
    </div>
   </div>
  </div>
 </section>

 <section style="padding:130px 28px;">
  <div style="max-width:760px;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:18px;">
   <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">LESSON 01</div>
   <h2 style="margin:0;font-size:clamp(36px,4.6vw,56px);font-weight:700;letter-spacing:-0.028em;line-height:1.05;text-wrap:balance;">An ontology is a map of what exists.</h2>
   <p style="margin:0;font-size:18.5px;line-height:1.6;color:rgba(255,255,255,0.6);text-wrap:pretty;">Things, sorted into kinds, joined by named relationships. It's how knowledge graphs think — and how you can think about yourself with the same rigor. The whole idea fits in six short steps.</p>
  </div>
  <div style="max-width:680px;margin:48px auto 0;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:36px 20px 28px;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:24px 24px;">
   <svg viewBox="0 0 640 132" style="width:100%;display:block;">
    <defs><marker id="ah-tease" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.45)"></path></marker></defs>
    <line x1="112" y1="58" x2="278" y2="58" stroke="rgba(255,255,255,0.3)" stroke-width="1.2" marker-end="url(#ah-tease)"></line>
    <line x1="319" y1="58" x2="496" y2="58" stroke="rgba(255,255,255,0.3)" stroke-width="1.2" marker-end="url(#ah-tease)"></line>
    <text x="197" y="46" text-anchor="middle" font-size="11.5" fill="rgba(255,255,255,0.6)" font-style="italic">embodies</text>
    <text x="409" y="46" text-anchor="middle" font-size="11.5" fill="rgba(255,255,255,0.6)" font-style="italic">guided by</text>
    <circle cx="90" cy="58" r="18" fill="#f5f5f7"></circle>
    <circle cx="302" cy="58" r="15" fill="oklch(0.74 0.13 245)"></circle>
    <circle cx="518" cy="58" r="13" fill="oklch(0.74 0.13 305)"></circle>
    <text x="90" y="98" text-anchor="middle" font-size="13" font-weight="600" fill="rgba(255,255,255,0.85)">You</text>
    <text x="302" y="98" text-anchor="middle" font-size="13" font-weight="500" fill="rgba(255,255,255,0.75)">Engineer</text>
    <text x="518" y="98" text-anchor="middle" font-size="13" font-weight="500" fill="rgba(255,255,255,0.75)">Curiosity</text>
   </svg>
  </div>
  <div style="text-align:center;margin-top:36px;">
   <button class="btn-link" onClick=${v.goLesson} style="background:none;border:none;font-family:inherit;font-size:16px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:10px 6px;transition:color 0.2s;">Take Lesson 01 · 6 minutes →</button>
  </div>
 </section>

 <section style="padding:120px 28px;">
  <div style="max-width:1100px;margin:0 auto;">
   <h2 style="margin:0 0 52px;text-align:center;font-size:clamp(34px,4.4vw,52px);font-weight:700;letter-spacing:-0.028em;line-height:1.06;text-wrap:balance;">Learn it. Play in it.<br />Then map yourself.</h2>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:18px;">
    <div class="card-h" onClick=${v.goLearn} style="display:flex;flex-direction:column;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:32px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:13px;font-weight:600;color:oklch(0.72 0.14 255);font-variant-numeric:tabular-nums;">01</div>
     <div style="font-size:22px;font-weight:700;letter-spacing:-0.015em;">Ontology School</div>
     <p style="margin:0;font-size:15.5px;line-height:1.55;color:rgba(255,255,255,0.55);">Six short lessons, from "what is a thing?" to designing a personal schema. No jargon required.</p>
     <div style="margin-top:8px;font-size:14.5px;font-weight:600;color:oklch(0.74 0.14 252);">Start with Lesson 01 →</div>
    </div>
    <div class="card-h" onClick=${v.goPlay} style="display:flex;flex-direction:column;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:32px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:13px;font-weight:600;color:oklch(0.72 0.14 255);font-variant-numeric:tabular-nums;">02</div>
     <div style="font-size:22px;font-weight:700;letter-spacing:-0.015em;">The Playground</div>
     <p style="margin:0;font-size:15.5px;line-height:1.55;color:rgba(255,255,255,0.55);">Maya's personal map, plus the six official business ontologies from the catalogue — coffee chain to university. Click anything; break nothing.</p>
     <div style="margin-top:8px;font-size:14.5px;font-weight:600;color:oklch(0.74 0.14 252);">Open the Playground →</div>
    </div>
    <div class="card-h" onClick=${v.goBegin} style="display:flex;flex-direction:column;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:32px;cursor:pointer;transition:all 0.25s;">
     <div style="font-size:13px;font-weight:600;color:oklch(0.72 0.14 255);font-variant-numeric:tabular-nums;">03</div>
     <div style="font-size:22px;font-weight:700;letter-spacing:-0.015em;">Your Mygorithm</div>
     <p style="margin:0;font-size:15.5px;line-height:1.55;color:rgba(255,255,255,0.55);">A guided build: seven kinds of thing, one honest map of you. Twenty minutes, kept on your device.</p>
     <div style="margin-top:8px;font-size:14.5px;font-weight:600;color:oklch(0.74 0.14 252);">Begin the build →</div>
    </div>
   </div>
  </div>
 </section>

 <section style="padding:170px 28px;position:relative;overflow:hidden;">
  <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:900px;height:600px;background:radial-gradient(closest-side, oklch(0.35 0.09 300 / 0.22), transparent 70%);filter:blur(40px);pointer-events:none;"></div>
  <div style="position:relative;max-width:860px;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:26px;align-items:center;">
   <h2 style="margin:0;font-size:clamp(40px,5.6vw,72px);font-weight:700;letter-spacing:-0.03em;line-height:1.04;text-wrap:balance;">AI will model you either way.<br /><span style="background:linear-gradient(95deg, oklch(0.78 0.15 250), oklch(0.8 0.14 315));-webkit-background-clip:text;background-clip:text;color:transparent;">Hold the pen.</span></h2>
   <p style="margin:0;max-width:620px;font-size:19px;line-height:1.6;color:rgba(255,255,255,0.6);text-wrap:pretty;">Feeds model your attention. Recommenders model your taste. Employers model your output. None of them will show you the schema. The only model of you that answers to you is the one you write yourself.</p>
   <button class="btn-primary" onClick=${v.goBegin} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:15px 28px;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;transition:all 0.25s;">Begin your mygorithm</button>
  </div>
 </section>

 <footer style="border-top:1px solid rgba(255,255,255,0.08);padding:56px 28px 40px;">
  <div style="max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start;justify-content:space-between;">
   <div style="display:flex;flex-direction:column;gap:10px;">
    <div style="display:flex;align-items:center;gap:9px;font-size:17px;font-weight:700;letter-spacing:-0.02em;">
     ${logo}
     mygorithm</div>
    <div style="font-size:13.5px;color:rgba(255,255,255,0.4);">Know thyself. This time, with a map.</div>
   </div>
   <div style="display:flex;gap:64px;flex-wrap:wrap;">
    <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start;">
     <div style="font-size:12px;font-weight:600;letter-spacing:0.12em;color:rgba(255,255,255,0.35);">LEARN</div>
     <button class="navlink" onClick=${v.goLearn} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">Ontology School</button>
     <button class="navlink" onClick=${v.goLesson} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">Lesson 01</button>
     <button class="navlink" onClick=${v.goCat} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">Catalogue</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start;">
     <div style="font-size:12px;font-weight:600;letter-spacing:0.12em;color:rgba(255,255,255,0.35);">DO</div>
     <button class="navlink" onClick=${v.goPlay} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">The Playground</button>
     <button class="navlink" onClick=${v.goBegin} style="background:none;border:none;padding:0;font-family:inherit;font-size:14px;color:rgba(255,255,255,0.55);cursor:pointer;">Your Mygorithm</button>
    </div>
   </div>
  </div>
  <div style="max-width:1240px;margin:36px auto 0;padding-top:22px;border-top:1px solid rgba(255,255,255,0.06);display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;font-size:12.5px;color:rgba(255,255,255,0.35);">
   <div>© 2026 mygorithm · mygorithm.com</div>
   <div style="max-width:560px;text-align:right;">Built on Ontology Playground, Microsoft's MIT-licensed open source. mygorithm is an independent project, unaffiliated with Microsoft or Halter.</div>
  </div>
 </footer>
</div>`}

${v.rLearn && html`
<div style="min-height:100vh;padding:140px 28px 120px;">
 <div style="max-width:820px;margin:0 auto;animation:rise 0.6s both;">
  <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">ONTOLOGY SCHOOL</div>
  <h2 style="margin:12px 0 14px;font-size:clamp(38px,5vw,58px);font-weight:700;letter-spacing:-0.03em;line-height:1.03;">Six lessons to fluency.</h2>
  <p style="margin:0 0 44px;font-size:18px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:620px;text-wrap:pretty;">Short, interactive, jargon-free — ontology from first principles to a working schema of your own. Lesson 01 is live; the rest are on the way.</p>
  <div style="display:flex;flex-direction:column;gap:12px;">
   ${v.lessons.map(L => html`
    <div class="row-h" onClick=${L.onC} style="display:flex;align-items:center;gap:24px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:22px 26px;opacity:${L.o};cursor:${L.cur};transition:all 0.25s;">
     <div style="font-size:15px;font-weight:600;color:rgba(255,255,255,0.35);font-variant-numeric:tabular-nums;min-width:30px;">${L.n}</div>
     <div style="flex:1;min-width:200px;">
      <div style="font-size:18px;font-weight:600;letter-spacing:-0.01em;">${L.t}</div>
      <div style="font-size:14px;color:rgba(255,255,255,0.5);margin-top:4px;">${L.d}</div>
     </div>
     <div style="font-size:12px;font-weight:600;letter-spacing:0.06em;color:${L.bc};border:1px solid ${L.bb};border-radius:999px;padding:5px 12px;white-space:nowrap;">${L.badge}</div>
    </div>`)}
  </div>
 </div>
</div>`}

${v.rCat && html`
<div style="min-height:100vh;padding:140px 28px 120px;">
 <div style="max-width:1180px;margin:0 auto;animation:rise 0.6s both;">
  <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">CATALOGUE</div>
  <h2 style="margin:12px 0 14px;font-size:clamp(38px,5vw,58px);font-weight:700;letter-spacing:-0.03em;line-height:1.03;">Study the classics.</h2>
  <p style="margin:0 0 44px;font-size:18px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:660px;text-wrap:pretty;">The six official ontologies from Microsoft's open-source playground — the shapes that run coffee chains, shops, clinics, banks, factories, and universities. Read them like literature. Then notice: you are at least this interesting.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:18px;">
   ${v.catCards.map(c => html`
    <div class="card-h" onClick=${c.onC} style="display:flex;flex-direction:column;gap:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);border-radius:24px;padding:28px;cursor:pointer;transition:all 0.25s;">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
      <div style="font-size:12px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${c.ac};">${c.domain}</div>
      <div style="font-size:11px;font-weight:600;letter-spacing:0.06em;color:rgba(255,255,255,0.4);border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:4px 10px;white-space:nowrap;">${c.badge}</div>
     </div>
     <div style="font-size:21px;font-weight:700;letter-spacing:-0.015em;">${c.name}</div>
     <p style="margin:0;font-size:14.5px;line-height:1.55;color:rgba(255,255,255,0.55);flex:1;">${c.desc}</p>
     <div style="display:flex;gap:6px;">
      ${c.dots.map(d => html`<span style="width:9px;height:9px;border-radius:50%;background:${d.c};display:inline-block;"></span>`)}
     </div>
     <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:4px;">
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${c.meta}</div>
      <div style="font-size:13.5px;font-weight:600;color:oklch(0.74 0.14 252);white-space:nowrap;">Open →</div>
     </div>
    </div>`)}
  </div>
  <div style="margin-top:36px;font-size:12.5px;color:rgba(255,255,255,0.35);max-width:660px;line-height:1.6;">The six official ontologies ship with Microsoft's Ontology Playground, reproduced here for study under its MIT license. Learn their grammar in the School — then apply it to the one system nobody else will map for you.</div>
 </div>
</div>`}

${v.rLesson && html`
<div style="min-height:100vh;padding:118px 28px 100px;">
 <div style="max-width:1240px;margin:0 auto;">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
   <button class="navlink" onClick=${v.goLearn} style="background:none;border:none;padding:6px 0;font-family:inherit;font-size:14px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;">← Ontology School</button>
   <div style="display:flex;align-items:center;gap:14px;">
    <div style="display:flex;gap:6px;">
     ${v.lsDots.map(d => html`<div style="width:7px;height:7px;border-radius:50%;background:${d.bg};transition:background 0.3s;"></div>`)}
    </div>
    <div style="font-size:13px;color:rgba(255,255,255,0.45);font-variant-numeric:tabular-nums;">Step ${v.lsN} of 7</div>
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
      ${v.lsBackOn && html`<button class="navlink" onClick=${v.lsBack} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;padding:14px 4px;">← Back</button>`}
      <button class="btn-primary-sm" onClick=${v.lsNext} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:14px 26px;font-family:inherit;font-size:15.5px;font-weight:600;cursor:pointer;transition:all 0.25s;">${v.lsNextLbl}</button>
     </div>
    </div>`}
    ${v.lsQuiz && html`
    <div style="display:flex;flex-direction:column;gap:22px;animation:fadein 0.45s both;">
     <div style="font-size:13px;font-weight:600;letter-spacing:0.16em;color:oklch(0.72 0.14 255);">07 · CHECK</div>
     <h2 style="margin:0;font-size:clamp(30px,3.6vw,44px);font-weight:700;letter-spacing:-0.025em;line-height:1.08;">Two questions.</h2>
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
       <div style="font-size:20px;font-weight:700;">Lesson 01 complete.</div>
       <p style="margin:0;font-size:15px;line-height:1.55;color:rgba(255,255,255,0.6);">You can now read a knowledge graph — including one of yourself. The next fluency is authorship.</p>
       <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:6px;">
        <button class="btn-white" onClick=${v.goBuild} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:13px 24px;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:all 0.25s;">Build your mygorithm</button>
        <button class="btn-link" onClick=${v.goLearn} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:13px 4px;">Back to the School</button>
       </div>
      </div>`}
     <div>
      <button class="navlink" onClick=${v.lsBack} style="background:none;border:none;font-family:inherit;font-size:14px;font-weight:500;color:rgba(255,255,255,0.45);cursor:pointer;padding:6px 0;">← Back to step 06</button>
     </div>
    </div>`}
   </div>
   <div class="les-side" style="position:sticky;top:96px;">
    <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:26px 26px;">
     <svg viewBox="0 0 720 520" style="width:100%;display:block;touch-action:none;user-select:none;">
      <defs><marker id="ah-les" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker></defs>
      ${v.lesEdges.map(e => html`<g>
        <line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} stroke-dasharray=${e.da} marker-end="url(#ah-les)"></line>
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
      ${v.lesHint && html`<div style="font-size:12.5px;color:rgba(255,255,255,0.4);">Five things from one ordinary Tuesday. Drag them around.</div>`}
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
    <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">PLAYGROUND</div>
    <h2 style="margin:10px 0 8px;font-size:clamp(32px,4vw,44px);font-weight:700;letter-spacing:-0.025em;line-height:1.05;">${v.pgTitle}</h2>
    <p style="margin:0;font-size:16px;line-height:1.5;color:rgba(255,255,255,0.55);max-width:540px;text-wrap:pretty;">${v.pgDesc}</p>
   </div>
   <div style="display:flex;flex-wrap:wrap;gap:8px;max-width:420px;justify-content:flex-end;align-items:center;">
    ${v.pgInfoOn && html`<div style="font-size:12.5px;color:rgba(255,255,255,0.4);text-align:right;max-width:380px;line-height:1.5;">${v.pgInfo}</div>`}
    ${v.pgLegendOn && v.pgLegend.map(g => html`
     <button class="pill-soft" onClick=${g.onT} style="display:flex;align-items:center;gap:7px;font-family:inherit;font-size:12.5px;color:rgba(255,255,255,0.65);background:${g.bg};border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:6px 13px;cursor:pointer;opacity:${g.o};transition:all 0.2s;">
      <span style="width:8px;height:8px;border-radius:50%;background:${g.c};display:inline-block;"></span>${g.n}
     </button>`)}
   </div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:22px;">
   ${v.pgPicker.map(p => html`<button class="pill" onClick=${p.onC} style="background:${p.bg};color:${p.fg};border:1px solid rgba(255,255,255,0.1);border-radius:999px;padding:8px 16px;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s;white-space:nowrap;">${p.t}</button>`)}
  </div>
  <div class="pg-grid" style="display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:20px;margin-top:18px;align-items:stretch;">
   <div style="position:relative;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:26px 26px;min-height:540px;height:66vh;">
    <svg viewBox="0 0 980 640" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;touch-action:none;user-select:none;">
     <defs><marker id="ah-pg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker></defs>
     ${v.pgEdges.map(e => html`<g>
       <line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end="url(#ah-pg)"></line>
       <text x=${e.mx} y=${e.my} text-anchor="middle" font-size="10.5" font-style="italic" fill="#ffffff" fill-opacity="0.75" stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;">${e.lbl}</text>
      </g>`)}
     ${v.pgNodes.map(n => html`<g style="cursor:grab;">
       <circle cx=${n.x} cy=${n.y} r=${n.hr} fill="transparent" onPointerDown=${n.onD}></circle>
       <circle cx=${n.x} cy=${n.y} r=${n.r} fill=${n.f} opacity=${n.o} stroke=${n.sc} stroke-width=${n.sw} onPointerDown=${n.onD}></circle>
       <text x=${n.x} y=${n.ly} text-anchor="middle" font-size="12.5" font-weight="500" fill="#ffffff" fill-opacity=${n.lo} stroke="#06060a" stroke-width="4" style="paint-order:stroke;pointer-events:none;font-family:inherit;">${n.lbl}</text>
      </g>`)}
    </svg>
   </div>
   <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;padding:26px;display:flex;flex-direction:column;gap:14px;">
    ${v.inspOn && html`
     <div style="display:flex;flex-direction:column;gap:14px;flex:1;animation:fadein 0.3s both;">
      <div style="align-self:flex-start;font-size:11px;font-weight:700;letter-spacing:0.09em;color:#08080d;background:${v.inspC};border-radius:999px;padding:4px 11px;">${v.inspType}</div>
      <div style="font-size:26px;font-weight:700;letter-spacing:-0.02em;line-height:1.1;">${v.inspName}</div>
      ${v.inspDescOn && html`<div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.inspDesc}</div>`}
      <div style="display:flex;flex-direction:column;gap:8px;">
       ${v.inspProps.map(p => html`
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:13.5px;">
         <span style="color:rgba(255,255,255,0.45);">${p.k}</span>
         <span style="color:rgba(255,255,255,0.85);text-align:right;">${p.v}</span>
        </div>`)}
      </div>
      <div style="height:1px;background:rgba(255,255,255,0.08);"></div>
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">THREADS</div>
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
    ${v.inspOff && html`
     <div style="display:flex;flex-direction:column;gap:10px;flex:1;justify-content:center;text-align:center;padding:20px 6px;">
      <div style="font-size:17px;font-weight:600;color:rgba(255,255,255,0.7);">Nothing selected.</div>
      <p style="margin:0;font-size:14px;line-height:1.55;color:rgba(255,255,255,0.45);">${v.inspHint}</p>
     </div>`}
    <div style="height:1px;background:rgba(255,255,255,0.08);"></div>
    <button class="btn-ghost" onClick=${v.goBuild} style="background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.85);border-radius:14px;padding:13px 16px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.2s;">Map yourself instead →</button>
   </div>
  </div>
 </div>
</div>`}

${v.rBuild && html`
<div style="min-height:100vh;padding:118px 28px 100px;">
 <div style="max-width:1120px;margin:0 auto;">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap;">
   <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">YOUR MYGORITHM</div>
   <div style="font-size:13px;color:rgba(255,255,255,0.45);font-variant-numeric:tabular-nums;">Step ${v.bsN} of 6</div>
  </div>
  <div style="height:3px;border-radius:2px;background:rgba(255,255,255,0.08);margin-top:14px;overflow:hidden;">
   <div style="height:100%;border-radius:2px;background:linear-gradient(90deg, oklch(0.72 0.15 250), oklch(0.75 0.14 315));width:${v.bwPct}%;transition:width 0.4s cubic-bezier(0.2,0.7,0.2,1);"></div>
  </div>
  <div class="build-grid" style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:44px;margin-top:44px;align-items:start;">
   <div>
    ${v.bs0 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">Who are you, plural?</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">The roles you actually live — not the ones on your business card. Three to five is plenty.</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsRole.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inRole.v} onInput=${v.inRole.onI} onKeyDown=${v.inRole.onK} placeholder="Add your own — Gardener, Coach…" style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inRole.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">Add</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntRole}</div>
     </div>`}
    ${v.bs1 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">What won't you trade?</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">Values are the constraints you keep when they're inconvenient. Up to four.</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsValue.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inValue.v} onInput=${v.inValue.onI} onKeyDown=${v.inValue.onK} placeholder="Add your own — Generosity…" style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inValue.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">Add</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntValue}</div>
     </div>`}
    ${v.bs2 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">What do you repeat?</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">The routines that hold your weeks together — or should.</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsHabit.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inHabit.v} onInput=${v.inHabit.onI} onKeyDown=${v.inHabit.onK} placeholder="Add your own — Evening pages…" style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inHabit.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">Add</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntHabit}</div>
     </div>`}
    ${v.bs3 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">What would you bet on?</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">The crafts you trust your hands with — including the ones AI hasn't met yet.</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;">
       ${v.chipsSkill.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
      </div>
      <div style="display:flex;gap:10px;max-width:460px;margin-top:6px;">
       <input class="input" value=${v.inSkill.v} onInput=${v.inSkill.onI} onKeyDown=${v.inSkill.onK} placeholder="Add your own — Public speaking…" style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
       <button class="btn-add" onClick=${v.inSkill.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">Add</button>
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">${v.cntSkill}</div>
     </div>`}
    ${v.bs4 && html`
     <div style="display:flex;flex-direction:column;gap:26px;animation:fadein 0.4s both;">
      <div style="display:flex;flex-direction:column;gap:10px;">
       <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">Who — and what — pulls you forward?</h2>
       <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">The people you share roles with, and the goals with your name on them.</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
       <div style="font-size:12px;font-weight:600;letter-spacing:0.14em;color:oklch(0.78 0.12 350);">PEOPLE</div>
       <div style="display:flex;flex-wrap:wrap;gap:9px;">
        ${v.chipsPerson.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
       </div>
       <div style="display:flex;gap:10px;max-width:460px;">
        <input class="input" value=${v.inPerson.v} onInput=${v.inPerson.onI} onKeyDown=${v.inPerson.onK} placeholder="Add your own — Ana, the running club…" style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
        <button class="btn-add" onClick=${v.inPerson.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">Add</button>
       </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
       <div style="font-size:12px;font-weight:600;letter-spacing:0.14em;color:oklch(0.8 0.12 80);">GOALS</div>
       <div style="display:flex;flex-wrap:wrap;gap:9px;">
        ${v.chipsGoal.map(c => html`<button class="chip" onClick=${c.onT} style="background:${c.bg};color:${c.fg};border:1px solid ${c.bc};border-radius:999px;padding:10px 18px;font-family:inherit;font-size:14.5px;font-weight:500;cursor:pointer;transition:all 0.18s;">${c.t}</button>`)}
       </div>
       <div style="display:flex;gap:10px;max-width:460px;">
        <input class="input" value=${v.inGoal.v} onInput=${v.inGoal.onI} onKeyDown=${v.inGoal.onK} placeholder="Add your own — Move abroad…" style="flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:12px 16px;color:#f5f5f7;font-family:inherit;font-size:14.5px;outline:none;" />
        <button class="btn-add" onClick=${v.inGoal.onA} style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:rgba(255,255,255,0.85);border-radius:12px;padding:12px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.2s;">Add</button>
       </div>
      </div>
     </div>`}
    ${v.bs5 && html`
     <div style="display:flex;flex-direction:column;gap:18px;animation:fadein 0.4s both;">
      <h2 style="margin:0;font-size:clamp(30px,4vw,42px);font-weight:700;letter-spacing:-0.025em;line-height:1.06;">Where does the week actually go?</h2>
      <p style="margin:0;font-size:16.5px;line-height:1.55;color:rgba(255,255,255,0.55);max-width:560px;text-wrap:pretty;">Slide honestly. The gap between attention and values is the most useful thing this map will show you.</p>
      <div style="display:flex;flex-direction:column;gap:20px;margin-top:14px;max-width:560px;">
       ${v.attRows.map(a => html`
        <div style="display:grid;grid-template-columns:140px 1fr 56px;gap:16px;align-items:center;">
         <div style="font-size:15px;font-weight:600;">${a.l}</div>
         <input type="range" min="0" max="60" step="5" value=${a.v} onInput=${a.onS} style="width:100%;" />
         <div style="font-size:14px;color:rgba(255,255,255,0.7);font-variant-numeric:tabular-nums;text-align:right;">${a.pct}%</div>
        </div>`)}
      </div>
      <div style="font-size:12.5px;color:rgba(255,255,255,0.4);">Shares normalize to 100% of the attention you're mapping.</div>
     </div>`}
    <div style="display:flex;align-items:center;gap:16px;margin-top:36px;">
     ${v.bBackOn && html`<button class="navlink" onClick=${v.bBack} style="background:none;border:none;font-family:inherit;font-size:15px;font-weight:500;color:rgba(255,255,255,0.5);cursor:pointer;padding:14px 4px;">← Back</button>`}
     <button class="btn-primary-sm" onClick=${v.bNext} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:14px 28px;font-family:inherit;font-size:15.5px;font-weight:600;cursor:pointer;transition:all 0.25s;opacity:${v.bNextO};pointer-events:${v.bNextPe};">${v.bNextLbl}</button>
    </div>
   </div>
   <div class="build-side" style="position:sticky;top:96px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:22px;padding:24px;display:flex;flex-direction:column;gap:6px;">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;">
     <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">YOUR ENTITIES</div>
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
    ${v.invEmpty && html`<div style="font-size:13px;color:rgba(255,255,255,0.4);line-height:1.5;margin-top:10px;">Picks land here as you go — the raw material of your map.</div>`}
    <div style="font-size:12px;color:rgba(255,255,255,0.35);margin-top:18px;">Nothing leaves your browser.</div>
   </div>
  </div>
 </div>
</div>`}

${v.rMe && html`
<div style="min-height:100vh;padding:118px 28px 90px;">
 <div style="max-width:1280px;margin:0 auto;">
  ${v.meOff && html`
   <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:20px;padding:90px 0;animation:rise 0.6s both;">
    <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">YOUR MYGORITHM</div>
    <h2 style="margin:0;font-size:clamp(38px,5vw,60px);font-weight:700;letter-spacing:-0.03em;line-height:1.04;">No map yet.</h2>
    <p style="margin:0;max-width:520px;font-size:18px;line-height:1.55;color:rgba(255,255,255,0.55);text-wrap:pretty;">Twenty minutes, seven kinds of thing, one honest map of you — built here, kept here.</p>
    <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
     <button class="btn-primary" onClick=${v.goBuild} style="display:inline-flex;align-items:center;gap:8px;background:#f5f5f7;color:#050508;border:none;border-radius:999px;padding:15px 28px;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;transition:all 0.25s;">Begin the guided build</button>
     <button class="btn-link" onClick=${v.goLesson} style="background:none;border:none;font-family:inherit;font-size:16px;font-weight:500;color:oklch(0.74 0.14 252);cursor:pointer;padding:15px 6px;">Start with Lesson 01 instead</button>
    </div>
   </div>`}
  ${v.meOn && html`
   <div style="animation:rise 0.6s both;">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px;">
     <div>
      <div style="font-size:13px;font-weight:600;letter-spacing:0.18em;color:oklch(0.72 0.14 255);">YOUR MYGORITHM</div>
      <h2 style="margin:10px 0 8px;font-size:clamp(32px,4vw,44px);font-weight:700;letter-spacing:-0.025em;line-height:1.05;">Here you are.</h2>
      <div style="font-size:14px;color:rgba(255,255,255,0.45);">${v.meDate} · ${v.meCounts}</div>
     </div>
     <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <button onClick=${v.toggleConnect} style="background:${v.cBg};color:${v.cFg};border:1px solid ${v.cBc};border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">${v.cLbl}</button>
      <button class="btn-outline" onClick=${v.coachPack} style="background:none;color:rgba(255,255,255,0.7);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">Coach Pack</button>
      <button class="btn-outline" onClick=${v.exportRdf} style="background:none;color:rgba(255,255,255,0.7);border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">Export RDF</button>
      <button class="btn-danger" onClick=${v.startOver} style="background:none;color:oklch(0.72 0.15 25);border:1px solid oklch(0.72 0.15 25 / 0.35);border-radius:999px;padding:9px 18px;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:all 0.2s;">Start over</button>
     </div>
    </div>
    ${v.connectOn && html`
     <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px;">
      <div style="font-size:12.5px;color:rgba(255,255,255,0.45);">Thread verb:</div>
      ${v.verbs.map(vb => html`<button onClick=${vb.onC} style="background:${vb.bg};color:${vb.fg};border:none;border-radius:999px;padding:7px 14px;font-family:inherit;font-size:12.5px;font-weight:500;cursor:pointer;transition:all 0.2s;">${vb.t}</button>`)}
      <div style="font-size:12.5px;color:oklch(0.74 0.14 252);">${v.connectHint}</div>
     </div>`}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:16px;margin-top:26px;">
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">CENTER OF GRAVITY</div>
      <div style="font-size:23px;font-weight:700;letter-spacing:-0.015em;">${v.cgName}</div>
      <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.cgLine}</div>
     </div>
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">ATTENTION</div>
      <div style="font-size:23px;font-weight:700;letter-spacing:-0.015em;">${v.atName}</div>
      <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.atLine}</div>
     </div>
     <div style="background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:rgba(255,255,255,0.35);">LOOSE THREADS</div>
      <div style="font-size:23px;font-weight:700;letter-spacing:-0.015em;">${v.ltName}</div>
      <div style="font-size:13.5px;line-height:1.5;color:rgba(255,255,255,0.5);">${v.ltLine}</div>
     </div>
    </div>
    <div style="position:relative;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:26px;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px);background-size:26px 26px;min-height:500px;height:64vh;margin-top:20px;">
     <svg viewBox="0 0 980 640" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;touch-action:none;user-select:none;">
      <defs><marker id="ah-me" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9 z" fill="rgba(255,255,255,0.4)"></path></marker></defs>
      ${v.meEdges.map(e => html`<g>
        <line x1=${e.x1} y1=${e.y1} x2=${e.x2} y2=${e.y2} stroke="#ffffff" stroke-opacity=${e.o} stroke-width=${e.w} marker-end="url(#ah-me)"></line>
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
     <div>Stored only on this device — export anytime.</div>
     <div>Add threads with Connect; drag nodes to rearrange.</div>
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
