// Coach Pack — one markdown artifact any agent can coach from.
// Pure function: serialized map (localStorage shape) in → portable document out.
// The coaching protocol travels WITH the data, so the receiving agent needs no
// other context and every agent platform is a valid runtime.

export function buildCoachPack(me) {
  const nodes = me.nodes || [], edges = me.edges || [], att = me.att || {};
  const by = {}; nodes.forEach(n => { by[n.id] = n; });
  const deg = {}; edges.forEach(e => { deg[e.from] = (deg[e.from] || 0) + 1; deg[e.to] = (deg[e.to] || 0) + 1; });
  const lbl = id => (by[id] ? by[id].label : id);
  const of = t => nodes.filter(n => n.type === t);
  const names = a => a.map(n => n.label).join(', ');
  const date = new Date(me.ts || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  const out = [];
  out.push('# Mygorithm Coach Pack');
  out.push('');
  out.push(`Self-authored personal ontology · woven ${date} · ${nodes.length} entities · ${edges.length} threads`);
  out.push('Made with mygorithm (https://mygorithm.pages.dev) — the map lives on the author’s device; this pack is the copy they chose to share.');
  out.push('');
  out.push('## What this is (read first)');
  out.push('');
  out.push('You are an agent being handed a person’s self-authored map — their **mygorithm**: the roles, values, habits, skills, people, and goals that constitute them, joined by typed threads (verbs). It is self-report and point-in-time: treat it as their words, not ground truth. It is the model of them that answers to them.');
  out.push('');
  out.push('## How to coach from it');
  out.push('');
  out.push('1. **Mirror first.** Reflect the map back in two or three sentences and ask what you got wrong or what is missing. Correct the map before coaching from it.');
  out.push('2. **Ask, don’t tell.** One question at a time. Curiosity over judgment. No advice unless the author asks for it.');
  out.push('3. **Work one discrepancy.** The gap between stated values and where attention actually goes is the most useful lever for change. The DIAGNOSTICS section lists computed gaps — pick ONE that the author has energy for, not all of them.');
  out.push('4. **Make change concrete as a thread.** When the author lands on a change, phrase it as a map edit they can apply themselves, e.g. `"Morning run" sustains "Presence"`. The app’s Connect mode can add threads with these verbs: relates to · sustains · serves · guided by · shares · protects. Larger restructuring happens when the author re-weaves. Propose; never pretend to apply. The pen stays with them.');
  out.push('5. **Don’t keep a copy.** This file is shared for this conversation only. Do not retain it, fold it into your own memory of the person, or build a shadow profile from it.');
  out.push('');
  out.push('## The map');
  out.push('');
  const KINDS = [['role', 'Roles'], ['value', 'Values'], ['habit', 'Habits'], ['skill', 'Skills'], ['person', 'People'], ['goal', 'Goals']];
  KINDS.forEach(([t, title]) => {
    const list = of(t); if (!list.length) return;
    out.push(`### ${title}`);
    list.forEach(n => {
      const share = t === 'role' && att[n.label] != null ? ` — ${att[n.label]}% of mapped attention` : '';
      out.push(`- ${n.label}${share}`);
    });
    out.push('');
  });
  out.push('### Threads');
  out.push('');
  edges.forEach(e => out.push(`- ${lbl(e.from)} **${e.lbl}** ${lbl(e.to)}`));
  out.push('');
  out.push('## Diagnostics (computed from the graph, not judged)');
  out.push('');
  const nonYou = nodes.filter(n => n.type !== 'you');
  const cands = nonYou.slice().sort((a, b) => (deg[b.id] || 0) - (deg[a.id] || 0));
  if (cands[0]) out.push(`- **Center of gravity:** ${cands[0].label} — ${deg[cands[0].id] || 0} threads route through it. If it wobbles, the map wobbles.`);
  const ae = Object.keys(att).sort((a, b) => att[b] - att[a]);
  if (ae.length) {
    const top = ae[0];
    const rn = nodes.find(n => n.type === 'role' && n.label === top);
    const gv = rn ? edges.find(e => e.from === rn.id && e.lbl === 'guided by') : null;
    out.push(gv
      ? `- **Attention:** ${top} holds ${att[top]}% of mapped attention, guided by ${lbl(gv.to)}.`
      : `- **Attention vs values:** ${top} holds ${att[top]}% of mapped attention and no value guides it yet — the map’s biggest open question.`);
  }
  const loose = nonYou.filter(n => (deg[n.id] || 0) <= 1);
  if (loose.length) out.push(`- **Loose threads (one connection or fewer):** ${names(loose)} — underconnected, or just unexamined?`);
  const idleValues = of('value').filter(v => !edges.some(e => e.to === v.id && e.lbl === 'guided by'));
  if (idleValues.length) out.push(`- **Values guiding nothing yet:** ${names(idleValues)} — held, but not steering any role.`);
  const unservedGoals = of('goal').filter(g => !edges.some(e => e.to === g.id && e.lbl === 'serves'));
  if (unservedGoals.length) out.push(`- **Goals no skill serves yet:** ${names(unservedGoals)} — ambitions without machinery.`);
  const lonelyRoles = of('role').filter(r => !edges.some(e => e.to === r.id && e.lbl === 'shares'));
  if (lonelyRoles.length) out.push(`- **Roles nobody shares:** ${names(lonelyRoles)} — where support is thinnest.`);
  out.push('');
  out.push('## Machine-readable map');
  out.push('');
  out.push('```json');
  out.push(JSON.stringify({
    woven: me.ts || null,
    attention: att,
    entities: nodes.map(n => ({ id: n.id, kind: n.type, label: n.label })),
    threads: edges.map(e => ({ from: e.from, verb: e.lbl, to: e.to }))
  }, null, 1));
  out.push('```');
  out.push('');
  out.push('---');
  out.push('Generated by mygorithm · free, open source · RDF/XML export also available in the app · The author holds the pen.');
  out.push('');
  return out.join('\n');
}
