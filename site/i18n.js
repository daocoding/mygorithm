// Bilingual strings — English + 中文, dual-authored (both are first-class copy,
// neither is a mechanical translation of the other). UI text lives here;
// user-entered labels are data and render as typed. The six official Microsoft
// ontology schemas stay in English for fidelity to the reproduced source —
// only the framing around them is translated.

import { KRIER_COPY } from './krier.js';

// Graph verbs: stored canonically in English (data + RDF stay stable);
// translated at display time. 遵循/滋养/同担 chosen so the arrow's direction
// reads naturally in Chinese.
export const VERB_ZH = {
  'embodies': '担任', 'guided by': '遵循', 'sustains': '滋养', 'serves': '服务',
  'shares': '同担', 'advances': '推进', 'protects': '守护', 'relates to': '关联',
  'guides': '指引', 'is a': '是一种'
};

export const STR = {
  en: {
    title: 'mygorithm — Know thyself. This time, with a map.',
    langBtn: '中',
    nav: { learn: 'Ontology School', cat: 'Catalogue', play: 'Playground', me: 'Your Mygorithm', begin: 'Begin' },
    T: { you: ['You', 'Person'], role: ['Roles', 'Role'], value: ['Values', 'Value'], habit: ['Habits', 'Habit'], skill: ['Skills', 'Skill'], person: ['People', 'Person'], goal: ['Goals', 'Goal'], ent: ['Entities', 'Entity type'] },
    hero: {
      kicker: 'MYGORITHM', h1a: 'You are a system.', h1b: 'Meet it.',
      p: 'Roles, values, habits, people, goals — and the threads between them. This is a mygorithm: a map of one particular human. Drag it around. Then build yours.',
      cta: 'Begin your mygorithm', lesson: "What's an ontology? →", free: 'Free · Open source · Stays on your device',
      caption: 'A mygorithm — go ahead, drag its nodes'
    },
    story: {
      kicker: 'THE ORIGIN', h2: 'It started with cows.',
      p: "In 2016, a young Rocket Lab engineer named Craig Piggott went home to what he knew — his family's dairy farm — and founded Halter: solar-powered smart collars that give every cow a live model of itself. Where it grazes, how it moves, what it needs next; the press named it the cowgorithm. By 2026, Peter Thiel's Founders Fund had led a $220 million round valuing the company behind it at over two billion dollars. Which leaves a question with some dignity at stake: if a live model of every cow is worth billions, why don't you have one of you?",
      src: 'Halter · founded by Craig Piggott, 2016 · Series E led by Founders Fund, 2026 — as reported by TechCrunch, Fortune and Inc.',
      cow: 'cowgorithm', cowLines: ['Written by sensors', 'Owned by the farm', 'Optimized for the herd'],
      my: 'mygorithm', myLines: ['Written by you', 'Owned by you', 'Optimized for a life you choose']
    },
    tease: {
      kicker: 'LESSON 01', h2: 'An ontology is a map of what exists.',
      p: "Things, sorted into kinds, joined by named relationships. It's how knowledge graphs think — and how you can think about yourself with the same rigor. The whole idea fits in six short steps.",
      you: 'You', eng: 'Engineer', cur: 'Curiosity', v1: 'embodies', v2: 'guided by',
      cta: 'Take Lesson 01 · 6 minutes →'
    },
    cards: {
      h2a: 'Learn it. Play in it.', h2b: 'Then map yourself.',
      c1t: 'Ontology School', c1p: 'Six short lessons of our own, plus the complete open-source curriculum — thirteen paths from first principles to enterprise labs.', c1a: 'Start with Lesson 01 →',
      c2t: 'The Playground', c2p: "Every map in one place: Maya's personal ontology, the official samples with their build steps, and every community contribution. Click anything; break nothing.", c2a: 'Open the Playground →',
      c3t: 'Your Mygorithm', c3p: 'A guided build: seven kinds of thing, one honest map of you. Twenty minutes, kept on your device.', c3a: 'Begin the build →'
    },
    cta: {
      h2a: 'AI will model you either way.', h2b: 'Hold the pen.',
      p: 'Feeds model your attention. Recommenders model your taste. Employers model your output. None of them will show you the schema. The only model of you that answers to you is the one you write yourself.',
      btn: 'Begin your mygorithm'
    },
    footer: {
      tag: 'Know thyself. This time, with a map.', learn: 'LEARN', doo: 'DO',
      l1: 'Ontology School', l2: 'Lesson 01', l3: 'All the maps', d1: 'The Playground', d2: 'Your Mygorithm',
      copy: '© 2026 mygorithm · mygorithm.com',
      msft: "Built on Ontology Playground, Microsoft's MIT-licensed open source. mygorithm is an independent project, unaffiliated with Microsoft or Halter."
    },
    learn: {
      kicker: 'ONTOLOGY SCHOOL', h2: 'Four lessons to fluency.',
      p: 'Short, interactive, jargon-free — ontology from first principles to a map of your own. Each one ends by handing you a control you then actually use.',
      badgeNew: 'New', badgeDone: 'Completed', badgeSoon: 'Soon',
      roadmap: 'Not yet written', roadmapP: 'One lesson is deliberately held back — it teaches a review ritual, and that needs map versioning before it can be honest. "Design your personal schema" was folded into the guided build itself, where it belongs.'
    },
    cat: {
      kicker: 'CATALOGUE', h2: 'Study the classics.',
      p: "The six official ontologies from Microsoft's open-source playground — the shapes that run coffee chains, shops, clinics, banks, factories, and universities. Read them like literature. Then notice: you are at least this interesting.",
      badgePoint: 'The point', badgeOfficial: 'Official', open: 'Open →', personal: 'Personal',
      mayaName: 'Maya’s mygorithm', mayaDesc: 'One knowledge worker mapped as an ontology — the example the School teaches from.',
      mayaMeta: '20 entities · 22 threads',
      note: 'The six official ontologies ship with Microsoft’s Ontology Playground, reproduced here for study under its MIT license (schemas kept in their original English). Learn their grammar in the School — then apply it to the one system nobody else will map for you.',
      catMeta: (n, e) => n + ' entity types · ' + e + ' relationships'
    },
    lesson: {
      back: '← Ontology School', step: (n) => 'Step ' + n + ' of 7',
      quizKicker: '07 · CHECK', quizH2: 'Two questions.',
      done: 'Lesson 01 complete.', doneP: 'You can now read a knowledge graph — including one of yourself. The next fluency is authorship.',
      doneBuild: 'Build your mygorithm', doneBack: 'Back to the School', back06: '← Back to step 06',
      backBtn: '← Back', next: 'Continue', takeQuiz: 'Take the quiz',
      ctaBuild: 'Build your mygorithm', ctaConnect: 'Open Connect on your map',
      ctaAttention: 'Set your attention shares', ctaExport: 'Export your model',
      nextLesson: (t) => 'Next: ' + t + ' →',
      hint: 'Five things from one ordinary Tuesday. Drag them around.',
      legend: [['Person', 'you'], ['Role', 'role'], ['Habit', 'habit'], ['Value', 'value'], ['Goal', 'goal']]
    },
    play: {
      kicker: 'PLAYGROUND', mayaTitle: 'Maya’s mygorithm.',
      mayaDesc: 'One knowledge worker, fully mapped. Click any node to read it; drag to rearrange; toggle kinds below.',
      catDescSuffix: ' Labels stay on — read the verbs.',
      info: (n, e, g) => n + ' entity types · ' + e + ' relationships · ' +
        (g === 'teamapex' ? 'Team Apex contribution to' : g === 'community' ? 'Community contribution to' : 'Official sample from') +
        ' the open-source Ontology Playground (MIT)',
      pickerMaya: 'Maya — personal',
      nothing: 'Nothing selected.',
      hintMaya: 'Click a node to read its properties and threads. Try Curiosity — see what it guides.',
      hintCat: 'Click an entity type to read its properties and relationships.',
      threads: 'THREADS', mapMe: 'Map yourself instead →'
    },
    build: {
      kicker: 'YOUR MYGORITHM', step: (n) => 'Step ' + n + ' of 6',
      s0h: 'Who are you, plural?', s0p: 'The roles you actually live — not the ones on your business card. Three to five is plenty.', s0ph: 'Add your own — Gardener, Coach…',
      s1h: "What won't you trade?", s1p: "Values are the constraints you keep when they're inconvenient. Up to four.", s1ph: 'Add your own — Generosity…',
      s2h: 'What do you repeat?', s2p: 'The routines that hold your weeks together — or should.', s2ph: 'Add your own — Evening pages…',
      s3h: 'What would you bet on?', s3p: "The crafts you trust your hands with — including the ones AI hasn't met yet.", s3ph: 'Add your own — Public speaking…',
      s4h: 'Who — and what — pulls you forward?', s4p: 'The people you share roles with, and the goals with your name on them.',
      people: 'PEOPLE', goals: 'GOALS', s4php: 'Add your own — Ana, the running club…', s4phg: 'Add your own — Move abroad…',
      s5h: 'Where does the week actually go?', s5p: 'Slide honestly. The gap between attention and values is the most useful thing this map will show you.',
      s5note: "Shares normalize to 100% of the attention you're mapping.",
      add: 'Add', back: '← Back', next: 'Continue', weave: 'Weave my mygorithm',
      inv: 'YOUR ENTITIES', invEmpty: 'Picks land here as you go — the raw material of your map.', invNote: 'Nothing leaves your browser.',
      cnt: (n) => n ? n + ' selected' : 'None yet',
      invTotal: (n) => n + (n === 1 ? ' entity' : ' entities')
    },
    me: {
      kicker: 'YOUR MYGORITHM', emptyH2: 'No map yet.',
      emptyP: 'Twenty minutes, seven kinds of thing, one honest map of you — built here, kept here.',
      emptyCta: 'Begin the guided build', emptyAlt: 'Start with Lesson 01 instead',
      h2: 'Here you are.',
      meDate: (d) => 'Woven ' + d, meCounts: (n, e) => n + ' entities · ' + e + ' threads',
      connect: 'Connect nodes', connectOff: 'Cancel connect', coach: 'Coach Pack', rdf: 'Export RDF', over: 'Start over',
      verb: 'Thread verb:', hint1: 'Pick the first node on the map.', hint2: 'Now pick a second node.',
      cg: 'CENTER OF GRAVITY', cgLine: (d) => d + ' threads route through it — your map’s center of gravity.',
      at: 'ATTENTION', atNone: '—', atNoneLine: 'Attention shares appear when you map roles.',
      atName: (t, p) => t + ' · ' + p + '%',
      atLineG: (gv) => 'Your biggest claim on attention, guided by ' + gv + '.',
      atLineN: 'Your biggest claim on attention. No value guides it yet — worth a thread?',
      lt: 'LOOSE THREADS', ltNone: 'None',
      ltLine0: 'Every entity holds at least two threads. Well woven.',
      ltLine1: 'One entity hangs by a single thread — underconnected, or just unexamined?',
      ltLineN: (n) => n + ' entities hang by a single thread — underconnected, or just unexamined?',
      selMeta: (kind, d) => kind + ' · ' + d + (d === 1 ? ' thread' : ' threads'),
      note1: 'Stored only on this device — export anytime.', note2: 'Add threads with Connect; drag nodes to rearrange.'
    },
    toast: {
      pickRole: 'Pick at least one role first.',
      woven: 'Woven. This is you — so far.',
      first: (l) => 'First node: ' + l + ' — now pick a second.',
      thread: 'Thread added.',
      rdf: 'mygorithm.rdf — the same RDF the open-source playground speaks.',
      coachCopied: 'Coach Pack copied + downloaded — paste it to any agent.',
      coachDl: 'Coach Pack downloaded — paste it to any agent.'
    },
    confirmErase: 'Erase your mygorithm and start again?',
    groups: { personal: 'Personal', teamapex: 'Team Apex', official: 'Official', labs: 'Labs', community: 'Community' },
    pg: {
      search: 'Filter maps…', none: 'No map matches that.', loading: 'Loading…',
      steps: 'Build step', full: 'Full',
      stepHint: 'Watch it get built — each step adds entities and relationships.',
      byAuthor: (a) => 'Contributed by ' + a,
      rdfLink: 'View source RDF ↗',
      relayout: 'Untangle again ↺',
      count: (n) => n + ' maps',
      officialNote: 'Official samples and community contributions from Microsoft’s open-source Ontology Playground (MIT). Schemas are shown in their original English.'
    },
    courses: {
      kicker: 'THE CURRICULUM', h2: 'Thirteen paths through real ontologies.',
      p: 'The complete learning curriculum from Microsoft’s open-source Ontology Playground, reproduced under its MIT license — from first principles to enterprise labs. Every module’s diagram is live here: read a step, then take the map apart.',
      modules: (n) => n + (n === 1 ? ' module' : ' modules'),
      typePath: 'Path', typeLab: 'Lab',
      open: 'Open →', back: '← All paths', backCourse: '← ',
      mod: (i, n) => 'Module ' + i + ' of ' + n,
      next: 'Next module →', prev: '← Previous',
      openInPg: 'Open this map in the Playground →',
      done: 'Path complete.', doneP: 'You have read the whole path. The maps stay in the Playground whenever you want them.',
      ownSchool: 'mygorithm’s own school', ownSchoolP: 'Six lessons that turn ontology on you, not on a business.'
    },
    krier: KRIER_COPY.en
  },

  zh: {
    title: 'mygorithm — 认识你自己，这一次带着地图。',
    langBtn: 'EN',
    nav: { learn: '本体学堂', cat: '典藏', play: '游乐场', me: '你的 mygorithm', begin: '开始' },
    T: { you: ['你', '人'], role: ['角色', '角色'], value: ['价值观', '价值观'], habit: ['习惯', '习惯'], skill: ['技能', '技能'], person: ['伙伴', '人'], goal: ['目标', '目标'], ent: ['实体', '实体类型'] },
    hero: {
      kicker: 'MYGORITHM', h1a: '你是一个系统。', h1b: '来见见它。',
      p: '角色、价值观、习惯、伙伴、目标——还有它们之间的线。这就是一张 mygorithm：一个具体的人的地图。拖一拖试试，然后织一张你自己的。',
      cta: '开始你的 mygorithm', lesson: '什么是本体？→', free: '免费 · 开源 · 数据只留在你的设备上',
      caption: '这是一张 mygorithm——去拖动它的节点'
    },
    story: {
      kicker: '缘起', h2: '这件事，从奶牛开始。',
      p: '2016 年，一位在 Rocket Lab 造过火箭的年轻工程师 Craig Piggott，回到他最熟悉的地方——自家的奶牛场——创办了 Halter：太阳能智能项圈，让每头奶牛都带上一个关于自己的实时模型。在哪吃草、怎么活动、接下来需要什么；媒体给它起了个名字：cowgorithm（牛的算法）。到 2026 年，彼得·蒂尔（Peter Thiel）的 Founders Fund 领投 2.2 亿美元，把这家公司估到二十多亿美元。于是有了一个关乎尊严的问题：每头牛的实时模型都价值数十亿了，你为什么还没有一个自己的？',
      src: 'Halter · Craig Piggott 创办于 2016 年 · 2026 年 Founders Fund 领投——TechCrunch、Fortune、Inc. 均有报道',
      cow: 'cowgorithm', cowLines: ['由传感器书写', '归牧场所有', '为牛群而优化'],
      my: 'mygorithm', myLines: ['由你亲手书写', '归你所有', '为你选择的人生而优化']
    },
    tease: {
      kicker: '第 01 课', h2: '本体，是一张「存在之物」的地图。',
      p: '把事物分成类别，用有名字的关系连起来——知识图谱就是这样思考的。你也可以用同样的严谨来认识自己。整个思想，六小步就能讲完。',
      you: '你', eng: '工程师', cur: '好奇', v1: '担任', v2: '遵循',
      cta: '开始第 01 课 · 6 分钟 →'
    },
    cards: {
      h2a: '先学会，再玩懂。', h2b: '然后，画出你自己。',
      c1t: '本体学堂', c1p: '我们自己的六节小课，加上完整的开源课程——十三条路径，从第一性原理到企业级实验室。', c1a: '从第 01 课开始 →',
      c2t: '游乐场', c2p: '所有地图都在这里：玛雅的个人本体、官方样本及其构建步骤，以及每一个社区贡献。随便点，坏不了。', c2a: '打开游乐场 →',
      c3t: '你的 Mygorithm', c3p: '一次引导式的织图：七种事物，一张诚实的你。二十分钟，只存在你的设备上。', c3a: '开始织图 →'
    },
    cta: {
      h2a: '无论如何，AI 都会为你建模。', h2b: '笔，要握在自己手里。',
      p: '信息流建模你的注意力，推荐系统建模你的品味，雇主建模你的产出——没有一个会把模式给你看。唯一一个对你负责的你的模型，是你亲手写下的那个。',
      btn: '开始你的 mygorithm'
    },
    footer: {
      tag: '认识你自己，这一次带着地图。', learn: '学', doo: '做',
      l1: '本体学堂', l2: '第 01 课', l3: '全部地图', d1: '游乐场', d2: '你的 mygorithm',
      copy: '© 2026 mygorithm · mygorithm.com',
      msft: '基于微软 MIT 开源项目 Ontology Playground 构建。mygorithm 是独立项目，与 Microsoft 及 Halter 无关。'
    },
    learn: {
      kicker: '本体学堂', h2: '四节课，到通透。',
      p: '简短、可交互、零行话——从第一性原理到一张属于你自己的地图。每一节课的结尾，都会把一个你真正会用到的功能交到你手里。',
      badgeNew: '新', badgeDone: '已完成', badgeSoon: '敬请期待',
      roadmap: '尚未写就', roadmapP: '有一节课被刻意押后——它讲的是复盘的仪式，而这需要先有地图版本功能，否则讲了也不诚实。「设计你的个人模式」则被并入了引导式织图本身，那才是它该在的地方。'
    },
    cat: {
      kicker: '典藏', h2: '研读经典。',
      p: '微软开源游乐场的六个官方本体——驱动咖啡连锁、商店、诊所、银行、工厂与大学的那些结构。像读文学一样读它们，然后你会发现：你至少和它们一样有意思。',
      badgePoint: '正题', badgeOfficial: '官方', open: '打开 →', personal: '个人',
      mayaName: '玛雅的 mygorithm', mayaDesc: '一位知识工作者的完整本体——学堂里所有课程的示范样本。',
      mayaMeta: '20 个实体 · 22 条线',
      note: '这六个官方本体随微软 Ontology Playground 开源发布，此处依 MIT 许可转载供学习（模式保留英文原文）。先在学堂学会它们的语法——再用在那个没人会替你建模的系统上。',
      catMeta: (n, e) => n + ' 种实体 · ' + e + ' 条关系'
    },
    lesson: {
      back: '← 本体学堂', step: (n) => '第 ' + n + ' / 7 步',
      quizKicker: '07 · 小测', quizH2: '两个问题。',
      done: '第 01 课完成。', doneP: '你已经能读懂一张知识图谱了——包括一张关于你自己的。下一层能力，是亲手书写。',
      doneBuild: '织出你的 mygorithm', doneBack: '回到学堂', back06: '← 回到第 06 步',
      backBtn: '← 上一步', next: '继续', takeQuiz: '开始小测',
      ctaBuild: '织出你的 mygorithm', ctaConnect: '在你的地图上打开「连接」',
      ctaAttention: '设置你的注意力份额', ctaExport: '导出你的模型',
      nextLesson: (t) => '下一课：' + t + ' →',
      hint: '一个平常周二里的五样东西。拖动它们看看。',
      legend: [['人', 'you'], ['角色', 'role'], ['习惯', 'habit'], ['价值观', 'value'], ['目标', 'goal']]
    },
    play: {
      kicker: '游乐场', mayaTitle: '玛雅的 mygorithm。',
      mayaDesc: '一位知识工作者，完整成图。点击节点读它的属性；拖动重新排布；用下方的类别开关筛选。',
      catDescSuffix: ' 标签常亮——请读那些动词。',
      info: (n, e, g) => n + ' 种实体 · ' + e + ' 条关系 · 开源 Ontology Playground ' +
        (g === 'teamapex' ? '登峰团队贡献' : g === 'community' ? '社区贡献' : '官方样本') + '（MIT，保留英文原文）',
      pickerMaya: '玛雅 — 个人',
      nothing: '尚未选中。',
      hintMaya: '点击节点，读它的属性和线。试试「好奇」——看看它在指引什么。',
      hintCat: '点击一种实体，读它的属性与关系。',
      threads: '线', mapMe: '还是来画你自己 →'
    },
    build: {
      kicker: '你的 MYGORITHM', step: (n) => '第 ' + n + ' / 6 步',
      s0h: '你是谁？——复数的你。', s0p: '你真实活着的角色，而不是名片上的头衔。三到五个足够。', s0ph: '添加你自己的——园丁、教练……',
      s1h: '什么是你不肯拿去交换的？', s1p: '价值观，是不方便的时候你仍然守住的约束。最多四个。', s1ph: '添加你自己的——慷慨……',
      s2h: '你在重复什么？', s2p: '把你一周托住的那些例行——或本该托住的。', s2ph: '添加你自己的——睡前随笔……',
      s3h: '你敢押注在什么上？', s3p: '你信得过自己双手的手艺——包括 AI 还没学会的那些。', s3ph: '添加你自己的——公开演讲……',
      s4h: '谁——和什么——在拉着你向前？', s4p: '与你分担角色的人，和写着你名字的目标。',
      people: '伙伴', goals: '目标', s4php: '添加你自己的——安娜、跑团……', s4phg: '添加你自己的——搬去远方……',
      s5h: '一周的时间，究竟去了哪里？', s5p: '诚实地滑。注意力与价值观之间的落差，是这张图能给你的最有用的东西。',
      s5note: '份额会归一化为你所映射注意力的 100%。',
      add: '添加', back: '← 上一步', next: '继续', weave: '织出我的 mygorithm',
      inv: '你的实体', invEmpty: '你的选择会落在这里——这是你地图的原材料。', invNote: '一切都不会离开你的浏览器。',
      cnt: (n) => n ? '已选 ' + n + ' 个' : '还没有',
      invTotal: (n) => n + ' 个实体'
    },
    me: {
      kicker: '你的 MYGORITHM', emptyH2: '还没有地图。',
      emptyP: '二十分钟，七种事物，一张诚实的你——在这里织成，只存在这里。',
      emptyCta: '开始引导式织图', emptyAlt: '先上第 01 课',
      h2: '这，就是你。',
      meDate: (d) => '织于 ' + d, meCounts: (n, e) => n + ' 个实体 · ' + e + ' 条线',
      connect: '连接节点', connectOff: '取消连接', coach: '教练包', rdf: '导出 RDF', over: '重新开始',
      verb: '线的动词：', hint1: '先在图上选第一个节点。', hint2: '再选第二个节点。',
      cg: '重心', cgLine: (d) => d + ' 条线经过它——这是你地图的重心。',
      at: '注意力', atNone: '—', atNoneLine: '映射了角色之后，这里会出现注意力份额。',
      atName: (t, p) => t + ' · ' + p + '%',
      atLineG: (gv) => '你最大的一块注意力，由「' + gv + '」遵循指引。',
      atLineN: '你最大的一块注意力，却还没有价值观在指引——值得连一条线吗？',
      lt: '松散线头', ltNone: '没有',
      ltLine0: '每个实体都至少有两条线。织得很好。',
      ltLine1: '有一个实体只挂着一条线——是连接不足，还是尚未审视？',
      ltLineN: (n) => '有 ' + n + ' 个实体只挂着一条线——是连接不足，还是尚未审视？',
      selMeta: (kind, d) => kind + ' · ' + d + ' 条线',
      note1: '只存在这台设备上——随时可以导出。', note2: '用「连接」添加线；拖动节点重新排布。'
    },
    toast: {
      pickRole: '请先选至少一个角色。',
      woven: '织好了。这就是你——目前为止。',
      first: (l) => '第一个节点：' + l + '——再选第二个。',
      thread: '线已添加。',
      rdf: 'mygorithm.rdf——与开源游乐场同一种 RDF 语言。',
      coachCopied: '教练包已复制并下载——把它交给任何一个智能体。',
      coachDl: '教练包已下载——把它交给任何一个智能体。'
    },
    confirmErase: '抹去你的 mygorithm，重新开始？',
    groups: { personal: '个人', teamapex: '登峰团队', official: '官方', labs: '实验室', community: '社区' },
    pg: {
      search: '筛选地图……', none: '没有匹配的地图。', loading: '加载中……',
      steps: '构建步骤', full: '完整',
      stepHint: '看着它一步步建成——每一步都会加入新的实体与关系。',
      byAuthor: (a) => '贡献者：' + a,
      rdfLink: '查看源 RDF ↗',
      relayout: '重新排布 ↺',
      count: (n) => n + ' 张地图',
      officialNote: '来自微软开源 Ontology Playground（MIT）的官方样本与社区贡献。模式按原文以英文呈现。'
    },
    courses: {
      kicker: '完整课程', h2: '十三条路径，走进真实的本体。',
      p: '微软开源 Ontology Playground 的完整学习课程，依 MIT 许可完整转载——从第一性原理到企业级实验室。每一模块的图都在这里活着：读完一步，就去把那张图拆开看看。',
      modules: (n) => n + ' 个模块',
      typePath: '路径', typeLab: '实验室',
      open: '打开 →', back: '← 全部路径', backCourse: '← ',
      mod: (i, n) => '第 ' + i + ' / ' + n + ' 模块',
      next: '下一模块 →', prev: '← 上一模块',
      openInPg: '在游乐场打开这张图 →',
      done: '路径完成。', doneP: '你已读完整条路径。这些地图会一直留在游乐场，随时可以回来拆解。',
      ownSchool: 'mygorithm 自己的学堂', ownSchoolP: '六节课，把本体论用在你自己身上，而不是一门生意上。'
    },
    krier: KRIER_COPY.zh
  }
};

export const initialLang = () => {
  try { const saved = localStorage.getItem('mygorithm.lang'); if (saved === 'en' || saved === 'zh') return saved; } catch (err) {}
  return (navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
};
