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

// zh framing for every catalogue entry (dual-authored, not machine-translated).
// n = the map's name as a Chinese reader would say it; d = domain badge;
// z = description, written from each ontology's ACTUAL parsed classes.
// Scope note: this translates the WAYFINDING layer only. Schema identifiers,
// class names, properties and RDF stay verbatim English — provenance is the
// artifact; the title is how someone finds it.
// Proper nouns stay Latin (Fourth Coffee, FIBO, Zava, Discord, Fabric, DevOps).
const ZH = {
  // ---- official: the six classics, then the labs ----
  'cosmic-coffee':        { n: 'Fourth Coffee 咖啡连锁', d: '零售', z: '一家咖啡连锁：顾客、订单、商品、门店、供应商，以及其间的货运。' },
  'ecommerce':            { n: '电商平台', d: '电商', z: '线上零售：买家、商品、购物车、订单与评价。' },
  'healthcare':           { n: '医疗体系', d: '医疗', z: '患者照护：医护、预约、诊断与处方。' },
  'finance':              { n: '银行与金融', d: '金融', z: '金融服务：客户、账户、交易、贷款与投资。' },
  'manufacturing':        { n: '智能制造', d: '制造', z: '一条产线：机器、传感器、工单、零件与质检。' },
  'university':           { n: '大学体系', d: '教育', z: '一所大学：学生、教授、课程、院系与选课。' },
  'fibo-loans':           { n: 'FIBO 贷款实验室', d: '金融实验室', z: 'FIBO 贷款实验室：从贷款三角到抵押、还款计划与风险分类，逐步织成。' },
  'fibo-risk':            { n: 'FIBO 风险实验室', d: '金融实验室', z: 'FIBO 风险实验室：行业分类、地理层级、贷款分级与监管语境。' },
  'iq-lab-retail':        { n: '零售供应链', d: '零售实验室', z: '零售供应链实验室：从核心商务实体到履约、库存与促销，八步织成完整链路。' },
  'zava-grove-to-shelf':  { n: 'Zava 从果园到货架', d: '冷链实验室', z: 'Zava 从果园到货架：种植、冷链物流、零售订单与可持续性的语义冷链。' },

  // ---- community (a-z by English name, as the picker orders them) ----
  'c-baby-routine-tracking':                  { n: '婴儿作息记录', d: '家庭', z: '记录一个婴儿的一天：喂养、睡眠、换尿布，照护者的观察，以及从中浮现的作息规律。' },
  'c-clinical-supply-chain-management':       { n: '临床试验供应链', d: '医药', z: '临床试验的药品供应：从研究、中心、受试者入组与访视，到药品生产、需求预测、仓储与跨国配送。' },
  'c-cruise-company-ontology':                { n: '邮轮公司', d: '旅游', z: '一家邮轮公司：船舶、航次、航线与港口，客舱预订与宾客等级，以及船员和岸上行程。' },
  'c-devops-value-stream-release-intelligence': { n: 'DevOps 价值流与发布洞察', d: '研发效能', z: '一条需求的完整旅程：从功能请求、工作项、构建流水线到发布上线，再到故障与复盘。' },
  'c-discord-server-ontology':                { n: 'Discord 社区服务器', d: '社区', z: '一个 Discord 服务器：频道与分类、成员与角色、消息、话题串与表情回应，以及机器人和管理操作。' },
  'c-emergency-management-agency':            { n: '应急管理与消防调度', d: '公共安全', z: '一通报警电话之后：调度中心分级派单，消防站出动人车编成的处置单元，直至事件处置完毕。' },
  'c-fabric-data-quality':                    { n: 'Fabric 数据质量', d: '数据治理', z: '数据质量问题的追踪闭环：数据资产与管道、问题发现、根因定位，到数据工程师的修复。' },
  'c-hr-system':                              { n: '人力资源体系', d: '人力资源', z: '一套人事骨架：员工、部门、岗位、任职关系与绩效评估。' },
  // Two community authors modeled the same domain differently and both named it
  // "Incident Management". The English picker shows a confusing duplicate; the
  // Chinese titles say which lens each one is, and the descriptions lean into
  // the contrast — two ontologies of one domain is the lesson, not a bug.
  'c-incident-management-ontology':           { n: '事件管理（ITIL 精简版）', d: 'IT 运维', z: '最精简的 ITIL 事件管理：用户报障、事件与问题、受影响的服务与配置项，以及处理人。' },
  'c-incident-management':                    { n: '事件管理（研发团队版）', d: 'IT 运维', z: '同一件事，换研发团队的视角：事件、根因与解决方案、变更请求，以及开发、测试、业务分析与架构师各自的位置。' },
  'c-learning-ontology':                      { n: '学习与技能体系', d: '教育', z: '企业学习的骨架：培养项目、课程体系与学习内容，指派与完成记录，以及最终指向的技能。' },
  'c-preventive-healthcare':                  { n: '预防医疗与健康管理', d: '健康', z: '一套预防式健康服务：会员与雇主渠道、体检观察与风险标记、干预建议与完成情况，以及订阅、购买与计费。' },
  'c-productionline-ontology-sample':         { n: '产线示例', d: '制造', z: '一条产线的最小样本：工单与排程、操作员与技师，以及定位与环境两类传感器。' },
  'c-sales-analytics-that-speaks-business':   { n: '会说业务话的销售分析', d: '销售分析', z: '把销售数据翻译成业务语言：客户与订单、发票与退货、仓储与门店，直到应收余额、营收与销售业绩。' },
  'c-service-order-management':               { n: '服务工单管理', d: '售后服务', z: '售后现场的运转：服务工单与工程师、备件与仓储、发货与退货、回款与销售目标。' },
  'c-supply-chain-disruption-risk-propagation': { n: '供应链中断与风险传导', d: '供应链', z: '一次中断如何顺着链条扩散：供应商、零部件与产品线，中断事件、风险评估、缓解措施与备选供应商。' },
  'c-university-class-search':                { n: '高校排课与选课检索', d: '教育', z: '学生查一门课时，背后要串起的东西：课程与开课、班次与学期、授课教师、上课时间规律，以及校区、楼宇与教室。' },

  // ---- our own contributions (source in local-catalogue/, PR'd upstream) ----
  'c-elements-of-software':                   { n: '软件元素', d: '软件', z: '任何 SaaS 产品的通用骨架，用本体的纪律来建模：人、组织与智能体同为参与方（Party）；Lead 与 Customer 是参与方扮演的角色，而非类；任务自嵌套；订阅、账单、付款连成一条链；视图、自动化、权限与审计记录都是一等实体。' },
  'c-elements-of-thinking':                   { n: '思维元素', d: '思维', z: 'Paul–Elder 批判性思维框架的本体：每一次思考都带着八个思维要素——目的、问题、信息、推断、概念、假设、推论与后果、视角；九条思维标准衡量它们的质量；坚持运用标准，长出八种思维品格。含六阶段成长阶梯与每种品格所顶替的恶习。' },
  'c-amazon-dsp':                             { n: '亚马逊 DSP', d: '物流创业', z: '亚马逊配送服务合作伙伴计划的本体——「开箱即用生意」最干净的公开样本：平台出品牌、订单、手册与教练；主理人出领导力和队伍，靠雇司机而非自己多跑来增长。整套账目诚实在图上：约一万美元启动、百万到四百五十万美元年营收、四十辆车的天花板、每周记分卡，以及客户关系归谁。' },
  'c-starbucks-partner-ladder':               { n: '星巴克伙伴阶梯', d: '职业阶梯', z: '从咖啡师到区经理的星巴克零售晋升之路，以及一路随行的薪酬体系：值班主管及以下时薪加集体小费，副门店经理起年薪加奖金，咖啡豆股票两年归属，每周平均 20 小时解锁全套福利，还有一个学费全免的本科学位。晋升要求就写在阶梯的边上；九成领导者从内部长成。' },
  'c-intelligence-as-a-resource':             { n: '智能即资源', d: '人工智能', z: 'Sébastien Krier（2026）把两套人工智能本体摆在一起：主导的生物心智或统一行动者框架，以及把智能看成资源——来自 Drexler 的综合人工智能服务（CAIS），和 Drexler 与 Miller 的市场式开放系统。图上有单极体、工具性收敛、偏好稳定性、进化竞争、递归自我改进和「解决」对齐，以及 CAIS 的要旨和图 1 层层嵌套的控制。' }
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

// Authors chose their ont:color against a light app; our canvas is #06060a.
// Keep the hue (the author's meaning), clamp lightness into a legible band —
// monotonic, so a deliberate light-to-dark ordering (the money chain) survives.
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
    classes[id] = { id, label: decode(text(b, 'rdfs:label') || localName(about)), desc: decode(text(b, 'rdfs:comment') || ''), icon: text(b, 'ont:icon') || '', c: legible(text(b, 'ont:color')), props: {} };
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
  const n = order.map(id => { const c = classes[id]; return { id: c.id, label: c.label, desc: c.desc, props: c.props, ...(c.c ? { c: c.c } : {}) }; });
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
    nameZh: (ZH[slug] || {}).n || '',
    domainZh: (ZH[slug] || {}).d || '', descZh: (ZH[slug] || {}).z || '',
    icon: md.icon || '', category: md.category || '', entities: finalParsed.n.length, relationships: finalParsed.e.length,
    stepCount: steps.length, rdf: 'catalogue/official/' + basename(mainDir) + '/' + basename(rdfIn(mainDir))
  });
}

// ---------- community catalogue ----------
// Two roots, one code path: the upstream checkout, then OUR contributions in
// local-catalogue/ (the working copies of what we PR upstream). When a PR
// merges, the same slug arrives from upstream and the local copy is skipped —
// upstream becomes the source of truth the moment it accepts the contribution.
console.log('community:');
const zhSidecarErrors = [];
const LOCAL_COM = join(new URL('..', import.meta.url).pathname, 'local-catalogue', 'community');
const comRoots = [join(REPO, 'catalogue', 'community'), LOCAL_COM].filter(r => existsSync(r));
// Our own contributions live under Team Apex (登峰团队) on this site, keyed by
// which slugs local-catalogue declares — NOT by which root supplied the files,
// so the grouping survives the day an upstream PR merges and its copy wins.
const ownSlugs = new Set(existsSync(LOCAL_COM)
  ? readdirSync(LOCAL_COM).filter(a => statSync(join(LOCAL_COM, a)).isDirectory())
      .flatMap(a => readdirSync(join(LOCAL_COM, a)).filter(n => statSync(join(LOCAL_COM, a, n)).isDirectory()).map(n => 'c-' + n))
  : []);
const community = [];
const comSeen = new Set();
comRoots.forEach(comDir => readdirSync(comDir).filter(d => statSync(join(comDir, d)).isDirectory()).forEach(author => {
  readdirSync(join(comDir, author)).filter(d => statSync(join(comDir, author, d)).isDirectory()).forEach(name => {
    const dir = join(comDir, author, name);
    const rdf = rdfIn(dir); if (!rdf) return;
    const md = meta(dir);
    const slug = 'c-' + name;
    if (comSeen.has(slug)) { console.log(`  (skip ${author}/${name}: slug ${slug} already imported — upstream copy wins)`); return; }
    comSeen.add(slug);
    // Optional 中文 sidecar next to the RDF (our own contributions only): full
    // class labels + teaching descriptions + verb translations. Merged into the
    // generated JSON; the upstream PR files stay pure EN. Coverage failures are
    // COLLECTED, not thrown — early exits here have destroyed translations before.
    const zhSidecarPath = rdf.replace(/\.rdf$/, '.zh.json');
    let zhSidecar = null, clusters = null;
    if (existsSync(zhSidecarPath)) {
      try { zhSidecar = JSON.parse(readFileSync(zhSidecarPath, 'utf8')); }
      catch (err) { zhSidecarErrors.push(`${slug}: unparseable zh sidecar — ${err.message}`); }
    }
    const p = parseRdf(readFileSync(rdf, 'utf8'), rdf);
    if (!p.n.length) { console.log(`  !! ${author}/${name}: no classes parsed — listed with RDF link only`); }
    const dst = join(SITE, 'catalogue', 'community', author, name); mkdirSync(dst, { recursive: true });
    copyFileSync(rdf, join(dst, basename(rdf)));
    if (existsSync(join(dir, 'metadata.json'))) copyFileSync(join(dir, 'metadata.json'), join(dst, 'metadata.json'));
    let verbsZh;
    if (zhSidecar) {
      const zc = zhSidecar.classes || {}, zv = zhSidecar.verbs || {};
      p.n.forEach(n => {
        const z = zc[n.id];
        if (!z || !z.l || !z.d) { zhSidecarErrors.push(`${slug}: class '${n.id}' missing zh label/desc`); return; }
        n.zh = z.l; n.zhDesc = z.d;
      });
      const usedVerbs = [...new Set(p.e.map(e => e.lbl))];
      usedVerbs.forEach(v => { if (!zv[v]) zhSidecarErrors.push(`${slug}: verb '${v}' missing zh`); });
      Object.keys(zv).forEach(v => { if (!usedVerbs.includes(v)) zhSidecarErrors.push(`${slug}: zh verb '${v}' matches no edge (typo?)`); });
      verbsZh = zv;
      // Clusters drive the legend; they must partition the entity types exactly —
      // a legend that silently omits a node would lie about the map.
      if (zhSidecar.clusters) {
        const seen = {};
        zhSidecar.clusters.forEach(cl => cl.ids.forEach(id => {
          if (seen[id]) zhSidecarErrors.push(`${slug}: '${id}' in clusters '${seen[id]}' and '${cl.en}'`);
          seen[id] = cl.en;
          if (!p.n.some(x => x.id === id)) zhSidecarErrors.push(`${slug}: cluster '${cl.en}' names unknown entity type '${id}'`);
        }));
        p.n.forEach(x => { if (!seen[x.id]) zhSidecarErrors.push(`${slug}: entity type '${x.id}' in no cluster`); });
        clusters = zhSidecar.clusters.map(cl => ({ en: cl.en, zh: cl.zh, c: (p.n.find(x => x.id === cl.ids[0]) || {}).c || '' }));
      }
    }
    writeFileSync(join(SITE, 'gen', 'onto', slug + '.json'), JSON.stringify({ final: { n: p.n, e: p.e }, steps: [], ...(verbsZh ? { verbsZh } : {}), ...(clusters ? { clusters } : {}) }));
    community.push({
      slug, group: ownSlugs.has(slug) ? 'teamapex' : 'community', name: md.name || name, desc: md.description || '',
      nameZh: (ZH[slug] || {}).n || '', domainZh: (ZH[slug] || {}).d || '', descZh: (ZH[slug] || {}).z || '',
      icon: md.icon || '', category: md.category || '', author: md.author || author,
      entities: p.n.length, relationships: p.e.length, stepCount: 0,
      rdf: 'catalogue/community/' + author + '/' + name + '/' + basename(rdf)
    });
  });
}));
community.sort((a, b) => a.name.localeCompare(b.name));

const ordered = OFFICIAL_ORDER.map(s => index.find(x => x.slug === s)).filter(Boolean)
  .concat(index.filter(x => !OFFICIAL_ORDER.includes(x.slug)))
  .concat(community);
// A new upstream ontology arriving in a re-sync must not slip out in English
// only — the Chinese picker would show a hole. Fail the import instead.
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

// Catalogue zh coverage. This MUST stay down here with the other guards, after
// site/learn has been rebuilt and our .zh.md translations written back to disk.
// An early exit above would land between the wipe and the restore and delete
// all 61 of them — which is exactly what happened while testing this check.
const staleZh = Object.keys(ZH).filter(s => !ordered.some(c => c.slug === s));
if (staleZh.length) console.warn('  !! zh entries with no matching ontology (typo?): ' + staleZh.join(', '));

if (zhSidecarErrors.length) {
  console.error('\nFAIL: zh sidecar coverage (' + zhSidecarErrors.length + '):');
  zhSidecarErrors.forEach(e => console.error('  !! ' + e));
  process.exit(1);
}

const untranslated = ordered.filter(c => !c.nameZh || !c.domainZh || !c.descZh);
if (untranslated.length) {
  console.error('\nFAIL: no zh framing for ' + untranslated.length + ' catalogue entr' +
    (untranslated.length === 1 ? 'y' : 'ies') + ' — add to the ZH table in this file:');
  untranslated.forEach(c => console.error(`  !! '${c.slug}': missing ` +
    [!c.nameZh && 'n', !c.domainZh && 'd', !c.descZh && 'z'].filter(Boolean).join('+') + `  (EN: ${c.name})`));
  process.exit(1);
}

const totalSteps = ordered.reduce((n, c) => n + c.stepCount, 0);
const totalModules = courses.reduce((n, c) => n + c.articles.length, 0);
const withEmbed = courses.reduce((n, c) => n + c.articles.filter(a => a.ref).length, 0);
console.log(`\nDONE: ${ordered.filter(x => x.group === 'official').length} official (+${totalSteps} step versions) · ${community.length} community · ${courses.length} courses / ${totalModules} modules (${withEmbed} with resolved embeds)`);
