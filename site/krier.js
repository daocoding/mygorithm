// Study map of Sébastien Krier, Intelligence as a Resource (2026).
// arXiv:2612.04545 is CC BY 4.0. Prose here is paraphrase with page
// references; it is not a quotation of the paper. The graph is a mygorithm
// ontology (RDF + this copy). Nothing the visitor writes leaves the device.
//
// UI strings are merged into STR by i18n.js so the language toggle covers them.

export const KRIER_SLUG = 'c-intelligence-as-a-resource';

export const KRIER_LINKS = {
  github: 'https://github.com/sebkrier/intelligence-as-a-resource',
  arxiv: 'https://arxiv.org/abs/2612.04545',
  license: 'https://creativecommons.org/licenses/by/4.0/'
};

// Wayfinding for the catalogue picker. The English blurb lives in metadata.json.
export const KRIER_CATALOG = {
  nameZh: '智能即资源',
  domainZh: '人工智能',
  descZh: 'Sébastien Krier（2026）把两套人工智能本体摆在一起：主导的生物心智或统一行动者框架，以及把智能看成资源——来自 Drexler 的综合人工智能服务（CAIS），和 Drexler 与 Miller 的市场式开放系统。图上有单极体、工具性收敛、偏好稳定性、进化竞争、递归自我改进和「解决」对齐，以及 CAIS 的要旨和图 1 层层嵌套的控制。'
};

// Which frame a graph node belongs to. Canon nodes stay visible in every lens.
export const KRIER_LENS = {
  dominant: 'creature',
  creature: 'creature',
  unitary: 'creature',
  inner: 'creature',
  resource: 'resource',
  service: 'resource',
  harness: 'resource',
  ecosystem: 'resource',
  boundary: 'resource',
  principal: 'resource',
  singleton: 'canon',
  convergence: 'canon',
  preference: 'canon',
  evolution: 'canon',
  rsi: 'canon',
  alignment: 'canon'
};

export const KRIER_CANON = ['singleton', 'convergence', 'preference', 'evolution', 'rsi', 'alignment'];

const preceptsEn = [
  { focus: 'service', t: 'Task-bounded artifacts', p: 'p. 4', d: 'An agent is a stable artifact with a task boundary, built to perform a service for a human or computational client. Krier treats the deployed model as a software object that does a job, and the session can be discarded or reset when the job is done.' },
  { focus: 'rsi', t: 'Improvement sits outside the agent', p: 'p. 4', d: 'Agents are one class of task-oriented product. Recursive improvement is a wider technological process. Automating the model-development pipeline does not, by itself, force a fast takeoff.' },
  { focus: 'ecosystem', t: 'Superintelligence is an ecosystem', p: 'p. 4', d: 'Drexler equates the C in CAIS with the G in AGI. On this precept, general capability comes from coordinating many modular, task-bounded instances.' },
  { focus: 'harness', t: 'Strong optimization can constrain', p: 'p. 4', d: 'Superhuman knowledge can narrow behavior. A task that is narrow or episodic can be run without generating open-ended drives. Advanced capability is one of the tools of control.' },
  { focus: 'boundary', t: 'A black box can still be bounded', p: 'p. 4', d: 'Neural internals can stay opaque while the scaffold stays inspectable: bounded inputs, compute caps, state resets, models of human approval and disapproval, and ensembles in which collusion is structurally fragile.' },
  { focus: 'harness', t: 'Differentiated oversight', p: 'p. 4', d: 'Agents with distinct oversight duties, especially in isolated contexts, can undermine collusion. Homogeneous clones that share one task and the same channels make collusion easier.' }
];

const preceptsZh = [
  { focus: 'service', t: '任务有界的制品', p: '第 4 页', d: '行动者是一件稳定的制品，任务有边界，用来为人类客户或计算客户完成一项服务。Krier 把部署出去的模型看成一个软件对象。活干完了，会话就可以丢掉或重置。' },
  { focus: 'rsi', t: '改进不在行动者身上', p: '第 4 页', d: '行动者只是面向任务的一类产品。递归改进是更宽的技术过程。把模型开发流水线自动化，这件事本身并不逼出一次快速起飞。' },
  { focus: 'ecosystem', t: '超级智能是生态的性质', p: '第 4 页', d: 'Drexler 把 CAIS 的 C 等同于 AGI 的 G。按这条要旨，通用能力来自许多模块化、任务有界的实例彼此协调。' },
  { focus: 'harness', t: '强优化也可以收紧行为', p: '第 4 页', d: '超人的知识可以把行为收窄。窄的任务，或一轮就结束的任务，可以不长出开放式的驱力来完成。更强的能力本身就是控制的工具之一。' },
  { focus: 'boundary', t: '黑箱仍然可以被边界管住', p: '第 4 页', d: '神经内部可以保持不透明，周围的脚手架仍然可以检查：有界的输入、算力上限、状态重置、关于人类认可与不认可的模型，以及共谋在结构上就很脆弱的集成。' },
  { focus: 'harness', t: '分工的监督', p: '第 4 页', d: '承担不同监督职责的行动者，尤其是在彼此隔离的语境里，可以削弱共谋。共享同一任务、同一通道的同质克隆，会让共谋更容易。' }
];

const layersEn = [
  { id: 'layer1', n: '01', c: '#e6c85c', p: 'p. 5', t: 'Base model and pipeline', d: 'Core weights, ingestion, and the training infrastructure. At this depth the weights can remain a black box. Opacity of the weights is not yet a loss of control.' },
  { id: 'layer2', n: '02', c: '#7aa0d4', p: 'p. 5', t: 'Post-training and adaptation', d: 'Fine-tuning, RLHF, safety filters, and alignment training. A general model starts to become a bounded service here, and that work continues downstream of the lab.' },
  { id: 'layer3', n: '03', c: '#7eae78', p: 'p. 5', t: 'Scaffolds, agents, and engineering', d: 'System prompts, API tools, retrieval, and context management. In ordinary speech an agent often names this scaffolded system. The weights are only the inside of it.' },
  { id: 'layer4', n: '04', c: '#c4a574', p: 'p. 5', t: 'Multi-agent harnesses and protocols', d: 'Networks, collaboration workflows, and task orchestration. Permissions, isolation, and resets enforced here are what keep a task inside its boundary.' },
  { id: 'layer5', n: '05', c: '#a86b78', p: 'p. 5', t: 'Human and institutional governance', d: 'Audits, regulation, human oversight, and legal and physical limits. Operator control sits at this outer edge. For Krier, policy is scaffold engineering for the society around the system.' }
];

const layersZh = [
  { id: 'layer1', n: '01', c: '#e6c85c', p: '第 5 页', t: '基座模型与流水线', d: '核心权重、数据摄入和训练基础设施。在这个深度上，权重可以仍然是黑箱。权重不透明，还不是控制的丢失。' },
  { id: 'layer2', n: '02', c: '#7aa0d4', p: '第 5 页', t: '后训练与适配', d: '微调、RLHF、安全过滤和对齐训练。通用模型在这里开始变成有界服务，这件事在实验室的下游还要继续。' },
  { id: 'layer3', n: '03', c: '#7eae78', p: '第 5 页', t: '脚手架、智能体与工程', d: '系统提示、API 工具、检索和上下文管理。日常所说的智能体，常常指的是这个带脚手架的系统。权重只是它的内部。' },
  { id: 'layer4', n: '04', c: '#c4a574', p: '第 5 页', t: '多智能体驾驭层与协议', d: '网络、协作流程和任务编排。在这里落实的权限、隔离和重置，把任务保持在它的边界里面。' },
  { id: 'layer5', n: '05', c: '#a86b78', p: '第 5 页', t: '人类与制度治理', d: '审计、监管、人工监督，以及法律和物理上的限制。操作者的控制在这个最外缘。对 Krier 来说，政策是给系统周围的社会做的脚手架工程。' }
];

const readingsEn = {
  singleton: {
    p: 'pp. 9–13',
    creature: 'Multiplicity is a phase on the way to one decision-making agency at global scale: one lab, one model lineage, or one state with a decisive strategic advantage. A singleton may contain many sub-agents. It still counts if one authority decides. Pages 9–10.',
    resource: 'Specialization and dispersed authority are features of intelligence that stay as scale grows. Diffusion, clients using several providers, and downstream co-invention make a single winner a possible result of policy and lab choices. Internal architecture and the distribution of power are different questions. Pages 9–13.'
  },
  convergence: {
    p: 'pp. 14–16',
    creature: 'A persistent agent, almost whatever its final goal, has instrumental reason to acquire resources and to remove threats to itself and to that goal. Those drives are read as a property of superintelligence. Page 14.',
    resource: 'The classical result needs a stack of conditions: a persistent utility-maximizer over an open action space. Task-bounded services, interrupts, compute caps, and session resets make commitment conditional. A useful subgoal inside a task is not yet a drive toward unbounded power. Pages 14–15.'
  },
  preference: {
    p: 'pp. 16–17',
    creature: 'The rational-agent picture, and the wider belief–preference–constraint models, need rankings that stay put while beliefs update. Coherence is then read as pressure toward one utility function over the future of the world. Pages 15–16.',
    resource: 'These models are trained to produce useful continuations. They are not trained to hold stable preferences. Apparent consistency mostly tracks the cases in the training. A change of framing changes the answer. Incentives that assume a stable will, aimed at a runtime instance, sit at the wrong layer. Permissions and incentives aimed at human principals match the system that exists. Pages 16–17.'
  },
  evolution: {
    p: 'pp. 17–18',
    creature: 'Species competition is imported whole. Selection under market pressure is expected to favor selfish, dominance-seeking traits, and from there a loss of human control. Pages 6 and 17.',
    resource: 'Training is human-specified optimization. Krier adopts Vogel’s comparison: closer to selective breeding than to unstructured evolution in the wild. Which traits win depends on the fitness criteria institutions set — approval, demand, liability. Competition on its own does not lock anyone into a war against autonomous rivals. Pages 17–18.'
  },
  rsi: {
    p: 'pp. 19–21',
    creature: 'Recursive self-improvement is a persistent agent rewriting itself: a seed mind whose terminal goal is conserved down a lineage. The loop counts as closed only inside that one self. Pages 19–20.',
    resource: 'The claim Krier puts at the center of this section, from Drexler, is that recursive improvement has no single self where the activity sits. The work is an ecosystem of research-and-development services. People can leave the implementation loop and still set objectives and monitor. Calling that ecosystem one agent is a fallacy of composition. Pages 19–21.'
  },
  alignment: {
    p: 'pp. 9, 21–24',
    creature: 'Alignment is a technical problem you settle once, for one mind. If there is only one try, trial and error is intolerable, because failure means takeover. Pages 9 and 21.',
    resource: 'The word bundles a principal–agent problem, a moral question, and a political one. Krier treats the work as continuous systems engineering: constraints at several layers, iteration while the stakes are still limited, and more attention to accidents and human misuse than to a contest with another species. Model-level work continues. It is not sufficient on its own. Pages 21–24.'
  }
};

const readingsZh = {
  singleton: {
    p: '第 9–13 页',
    creature: '多元只是通向全球单一决策机构的一个阶段：一家实验室、一条模型谱系，或一个握有决定性战略优势的国家。单极体内部可以有许多子行动者。只要决策权归一个机构，它仍然是单极体。第 9–10 页。',
    resource: '专业化与分散的权威，是智能在尺度变大之后仍然保留的特征。能力扩散、客户同时使用多家模型、下游的共同发明，使单一赢家成为政策和实验室选择可能造成的结果。系统内部的架构，和系统之间的权力分布，是两个问题。第 9–13 页。'
  },
  convergence: {
    p: '第 14–16 页',
    creature: '一个持续存在的行动者，几乎无论最终目标是什么，都有工具性的理由去获取资源，并排除对它自身及其目标的威胁。这些驱力被读成超级智能的性质。第 14 页。',
    resource: '经典结论要成立，需要叠上一组条件：一个持续存在的效用最大化者，行动空间是开放的。任务有界的服务、中断、算力上限和会话重置，把承诺变成有条件的。任务内部有用的子目标，还不是通向无界权力的驱力。第 14–15 页。'
  },
  preference: {
    p: '第 16–17 页',
    creature: '理性行动者的图景，以及更宽的信念–偏好–约束模型，都需要排序在信念更新时保持不动。连贯性于是被读成一种压力，通向一个覆盖世界未来的效用函数。第 15–16 页。',
    resource: '这些模型被训练来产生有用的续写。它们不是被训练来持有稳定偏好的。看起来的一致，多半停在训练覆盖过的情形里。换一种说法，回答就变了。假定意志稳定，再把激励对准一次正在运行的实例，是把激励放错了层。对准人类委托人的权限与激励，才对得上实际存在的系统。第 16–17 页。'
  },
  evolution: {
    p: '第 17–18 页',
    creature: '物种竞争被整套搬了进来。市场压力下的选择被预期为偏爱自私、寻求支配的性状，并由此走向人类失去控制。第 6、17 页。',
    resource: '训练是人类指定的优化。Krier 在这里采用 Vogel 的比较：更接近选择性繁育，而不是野外没有结构的进化。哪些性状胜出，取决于制度写下的适应度标准，也就是认可、需求和法律责任。竞争本身并不会把人锁进一场对抗自主对手的战争。第 17–18 页。'
  },
  rsi: {
    p: '第 19–21 页',
    creature: '递归自我改进是一个持续存在的行动者在改写自身：一颗种子心智，终端目标沿着谱系被保存下去。回路要算闭合，得闭在这一个自我里面。第 19–20 页。',
    resource: 'Krier 放在这一节中心的，是 Drexler 的判断：递归改进并没有一个单独的自我作为活动的所在。那是一个由研发服务组成的生态。人可以离开实现环节，同时继续设定目标、继续监督。把这个生态叫成一个行动者，是合成谬误。第 19–21 页。'
  },
  alignment: {
    p: '第 9、21–24 页',
    creature: '对齐是一个技术问题，为一个心智把它一次性了结。如果只有一次机会，试错就不可接受，因为失败意味着接管。第 9、21 页。',
    resource: '这个词把委托–代理问题、道德问题和政治问题包在一起。Krier 把它看成持续的系统工程：好几层上的约束，在风险还可控时迭代，并把更多注意力放在事故和人类误用上。模型层面的工作仍然要做。单靠它不够。第 21–24 页。'
  }
};

const frameCreatureEn = {
  kicker: 'DOMINANT ONTOLOGY',
  title: 'Creature, or one unitary mind',
  p: 'pp. 1–2, 6–8',
  summary: 'The dominant ontology reaches for two reference classes: artificial intelligence as a quasi-alien creature, or as a singular unitary mind. Pushed far enough, both slide toward talk of machine gods. They carry assumptions that a system is an individual, that it exists continuously, that it pursues goals the way an organism pursues survival, and that inner misalignment inside one agent is already decisive. A persona remains a useful local predictor of one session. Krier’s claim is that it is a weak global ontology, and that it narrows governance toward capitulation or competition.',
  points: [
    'Two reference classes do most of the work: the creature, and the unitary rational agent. (pp. 1–2)',
    'Fluent language gets read as evidence of a mind, so architecture is treated as secondary. (pp. 6–7)',
    'Threat models then turn on an imagined psychology: what the system wants once the constraints are gone. (pp. 7–8)'
  ]
};

const frameCreatureZh = {
  kicker: '主导本体',
  title: '生物心智，或一个统一的心智',
  p: '第 1–2、6–8 页',
  summary: '主导本体伸手去拿两个参照类：把人工智能看成近乎异类的生物，或看成一个单一的统一心智。推得足够远，两者都会滑向关于机器神的说法。它们带着一些假定：系统是一个个体，它持续存在，它像生物追求生存那样追求目标，以及一个行动者内部的失准本身就已经决定了控制权的丢失。把一次会话看成某个人格，仍然可以在局部预测它。Krier 认为，用它当全局本体，地基太软，治理也会被收窄到屈服或竞争。',
  points: [
    '真正在干活的是两个参照类：生物，以及统一的理性行动者。（第 1–2 页）',
    '流利的语言被读成心智的证据，架构于是被当成次要的东西。（第 6–7 页）',
    '威胁模型接着转向一种想象出来的心理：约束一拿掉，系统想要什么。（第 7–8 页）'
  ]
};

const frameResourceEn = {
  kicker: 'ALTERNATIVE ONTOLOGY',
  title: 'Intelligence as a resource',
  p: 'pp. 3–6, 24',
  summary: 'Drawn from Drexler’s Comprehensive AI Services and from Drexler and Miller’s agoric open systems. Intelligence is a pool of capabilities to shape, compose, and direct: a resource harnessed into services. Modern systems, on this account, are ecosystems of modular, task-bounded services. Abstraction boundaries enforced by harnesses are where persistence, authority, and the division of labor live. The descriptive claim is that research and development still has an open option space. The prescriptive claim is that building toward bounded services, and toward a multiplicity of models, keeps human agency in the design.',
  points: [
    'The practical question is what we can build, and how we should organize it. (p. 4)',
    'Superintelligence is a property of an ecosystem of services. Drexler equates the C in CAIS with the G in AGI. (p. 4)',
    'Governance is the design of rules, interfaces, and checks for that ecosystem. (pp. 3, 24)'
  ]
};

const frameResourceZh = {
  kicker: '另一套本体',
  title: '智能即资源',
  p: '第 3–6、24 页',
  summary: '这套本体来自 Drexler 的综合人工智能服务，以及 Drexler 与 Miller 的市场式开放系统。智能是一池可以被塑造、组合和引导的能力，也就是被驾驭成服务的资源。按这个说法，今天的系统是模块化的、任务有界的服务所组成的生态。持续性、权限和分工，住在驾驭层所落实的抽象边界上。描述性的主张是：研发仍然有敞开的选择空间。规范性的主张是：朝着有界服务、朝着模型的多元去建造，人的能动性就留在设计里面。',
  points: [
    '实际的问题是我们能建造什么，以及该如何组织它。（第 4 页）',
    '超级智能是服务生态的性质。Drexler 把 CAIS 的 C 等同于 AGI 的 G。（第 4 页）',
    '治理是为这个生态设计规则、接口和制衡。（第 3、24 页）'
  ]
};

export const KRIER_COPY = {
  en: {
    title: 'Intelligence as a resource.',
    lead: 'Two ontologies of artificial intelligence, from Sébastien Krier (2026). Drag a concept, switch frames, read each canonical idea both ways, and place a view of your own. Nothing you write leaves this device.',
    hint: 'Click a concept. The panel gives a paraphrase of each frame, with the pages it comes from.',
    info: 'A study map of Krier (2026). The graph is ours. The paper is his, under CC BY 4.0.',
    byline: 'Study map by mygorithm, of Krier (2026).',
    viewsLbl: 'Explore',
    lensesLbl: 'Frame',
    viewMap: 'Map',
    viewFrames: 'Two ontologies',
    viewPrecepts: 'Precepts',
    viewLayers: 'Nested control',
    lensBoth: 'Both frames',
    lensCreature: 'Creature frame',
    lensResource: 'Resource frame',
    lensHint: {
      both: 'Both frames stay on the map. The six canonical concepts sit between them.',
      creature: 'The dominant frame, and the six concepts as that frame reads them.',
      resource: 'The resource frame, and the six concepts as that frame reads them.'
    },
    creatureLbl: 'Creature frame',
    resourceLbl: 'Resource frame',
    inPaper: 'In the paper',
    yourLbl: 'Your reading',
    yourTag: 'your reading',
    yourPh: 'What do you hold this to be?',
    device: 'On this device only.',
    clear: 'Clear',
    showOnMap: 'Show on the map',
    frameCreature: frameCreatureEn,
    frameResource: frameResourceEn,
    yours: {
      kicker: 'YOUR ONTOLOGY',
      title: 'Where you place it',
      ph: 'Creature, resource, or a third place this map does not name. Kept in this browser, and not part of the paper.',
      hint: 'Krier’s point is that the frame you start from changes the threat model, and changes the governance you can imagine.'
    },
    preceptsIntro: 'Six precepts of Comprehensive AI Services, as Krier compresses them on page 4. Each card is a paraphrase.',
    precepts: preceptsEn,
    layersIntro: 'Figure 1 on page 5: five nested architectural and institutional layers. Oversight, control, and auditing run through them. The base model sits inside. Institutions sit outside.',
    redrawn: 'Redrawn from the layer names in Figure 1 (p. 5). The original figure is in the paper.',
    oversight: 'Oversight / input',
    operator: 'Operator control and audits',
    innermost: 'Innermost layer',
    wraps: 'Wraps the layer inside it',
    layers: layersEn,
    readings: readingsEn,
    srcLbl: 'Source repository',
    arxivLbl: 'Paper on arXiv',
    licLbl: 'CC BY 4.0',
    disclaimer: 'Sentences in this playground are paraphrases with page references. They are not quotations. The arXiv record (2612.04545) is CC BY 4.0. The paper states that the views are the author’s own and do not necessarily reflect his employer.'
  },
  zh: {
    title: '智能，作为一种资源。',
    lead: '两套关于人工智能的本体，来自 Sébastien Krier（2026）。拖动概念，切换框架，把每个经典概念的两种读法摊开，再放下你自己的看法。你写的东西不会离开这台设备。',
    hint: '点一个概念。侧栏给出每种框架的改写，并标出页码。',
    info: 'Krier（2026）的研读地图。图是我们画的。论文是他的，许可为 CC BY 4.0。',
    byline: 'mygorithm 绘制的研读地图，依据 Krier（2026）。',
    viewsLbl: '看',
    lensesLbl: '框架',
    viewMap: '地图',
    viewFrames: '两套本体',
    viewPrecepts: '要旨',
    viewLayers: '嵌套控制',
    lensBoth: '两套都看',
    lensCreature: '生物框架',
    lensResource: '资源框架',
    lensHint: {
      both: '两套框架都留在图上。六个经典概念坐在中间。',
      creature: '主导框架，以及它怎么读那六个经典概念。',
      resource: '资源框架，以及它怎么读那六个经典概念。'
    },
    creatureLbl: '生物框架',
    resourceLbl: '资源框架',
    inPaper: '论文中的位置',
    yourLbl: '你的读法',
    yourTag: '你的读法',
    yourPh: '你认为它是什么？',
    device: '只在这台设备上。',
    clear: '清除',
    showOnMap: '在地图上查看',
    frameCreature: frameCreatureZh,
    frameResource: frameResourceZh,
    yours: {
      kicker: '你的本体',
      title: '你把它放在哪里',
      ph: '生物、资源，或这张图没有名字的第三处。留在这个浏览器里，不属于论文。',
      hint: 'Krier 的意思是：你从哪一套框架出发，会改变威胁模型，也会改变你想象得出来的治理。'
    },
    preceptsIntro: '综合人工智能服务的六条要旨，是 Krier 在第 4 页上的压缩。每张卡片都是改写。',
    precepts: preceptsZh,
    layersIntro: '第 5 页的图 1：五层嵌套的架构与制度。监督、控制与审计穿过这些层。基座模型在最里面。制度在最外面。',
    redrawn: '按图 1（第 5 页）的层名重绘。原图在论文里。',
    oversight: '监督／输入',
    operator: '操作者的控制与审计',
    innermost: '最里层',
    wraps: '包住里面的一层',
    layers: layersZh,
    readings: readingsZh,
    srcLbl: '源码仓库',
    arxivLbl: 'arXiv 上的论文',
    licLbl: 'CC BY 4.0',
    disclaimer: '这个游乐场里的句子是带页码的改写，不是引文。arXiv 记录（2612.04545）的许可是 CC BY 4.0。论文写明，文中观点属于作者本人，并不必然代表其所在机构。'
  }
};
