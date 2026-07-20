// mygorithm — static data, ported verbatim from design/Mygorithm.dc.html,
// plus dual-authored 中文 (zh labels, propsZh, *Zh fields). Graph verbs are
// stored canonically in English and translated at display time (i18n VERB_ZH),
// so stored maps and RDF stay language-stable.
// The six CATS entries are the official sample ontologies that ship with
// Microsoft's open-source Ontology Playground (MIT), reproduced for study —
// their schemas stay in the original English; only framing is translated.

export const T = {
  you:   { c: '#f5f5f7',            n: 'You',      s: 'Person' },
  role:  { c: 'oklch(0.74 0.13 245)', n: 'Roles',   s: 'Role' },
  value: { c: 'oklch(0.74 0.13 305)', n: 'Values',  s: 'Value' },
  habit: { c: 'oklch(0.73 0.11 185)', n: 'Habits',  s: 'Habit' },
  skill: { c: 'oklch(0.76 0.13 150)', n: 'Skills',  s: 'Skill' },
  person:{ c: 'oklch(0.78 0.12 350)', n: 'People',  s: 'Person' },
  goal:  { c: 'oklch(0.8 0.12 80)',   n: 'Goals',   s: 'Goal' },
  ent:   { c: '#9aa0b5',            n: 'Entities', s: 'Entity type' }
};

export const VERBS = ['relates to','sustains','serves','guided by','shares','protects'];

export const PAL = ['oklch(0.74 0.13 245)','oklch(0.74 0.13 305)','oklch(0.73 0.11 185)','oklch(0.76 0.13 150)','oklch(0.78 0.12 350)','oklch(0.8 0.12 80)'];

export const CATS = [
  {id:'coffee',domain:'Retail',domainZh:'零售',name:'Fourth Coffee',desc:'A coffee-shop chain: customers, orders, products, stores, suppliers, and the shipments between them.',descZh:'一家咖啡连锁：顾客、订单、商品、门店、供应商，以及其间的货运。',
   n:[{id:'customer',label:'Customer',desc:'A person who purchases coffee products from our stores',props:{customerId:'string · ID',loyaltyTier:'enum · Bronze→Platinum',joinDate:'date',totalSpend:'decimal · USD'}},
      {id:'order',label:'Order',desc:'A customer purchase transaction at a store',props:{orderId:'string · ID',timestamp:'datetime',total:'decimal · USD',status:'enum · 5 states',paymentMethod:'enum'}},
      {id:'product',label:'Product',desc:'A coffee product or item available for sale',props:{productId:'string · ID',category:'enum · 6 kinds',price:'decimal · USD',origin:'string',isOrganic:'boolean'}},
      {id:'store',label:'Store',desc:'A physical coffee shop location',props:{storeId:'string · ID',city:'string',openDate:'date',capacity:'integer'}},
      {id:'supplier',label:'Supplier',desc:'A coffee bean or goods supplier partner',props:{supplierId:'string · ID',country:'string',certification:'enum · Fair Trade…',rating:'decimal · 1–5'}},
      {id:'shipment',label:'Shipment',desc:'A delivery of goods from supplier to store',props:{shipmentId:'string · ID',dispatchDate:'date',arrivalDate:'date',status:'enum · 3 states',weight:'decimal · kg'}}],
   e:[{from:'customer',to:'order',lbl:'places',card:'1 : N'},{from:'order',to:'product',lbl:'contains',card:'N : N'},{from:'order',to:'store',lbl:'processedAt',card:'N : 1'},{from:'product',to:'supplier',lbl:'sourcedFrom',card:'N : 1'},{from:'shipment',to:'supplier',lbl:'sentBy',card:'N : 1'},{from:'shipment',to:'store',lbl:'deliveredTo',card:'N : 1'},{from:'shipment',to:'product',lbl:'carries',card:'N : N'}]},
  {id:'ecommerce',domain:'E-Commerce',domainZh:'电商',name:'E-Commerce Platform',desc:'Online retail: buyers, products, carts, orders, and reviews.',descZh:'线上零售：买家、商品、购物车、订单与评价。',
   n:[{id:'buyer',label:'Buyer',desc:'Registered customer who makes purchases',props:{buyerId:'string · ID',email:'string',memberSince:'date',loyaltyTier:'string',totalSpent:'decimal · USD'}},
      {id:'product',label:'Product',desc:'Item available for purchase',props:{sku:'string · ID',name:'string',category:'string',price:'decimal · USD',stockQty:'integer'}},
      {id:'cart',label:'Shopping-Cart',desc:'Active shopping session',props:{cartId:'string · ID',createdAt:'datetime',itemCount:'integer',subtotal:'decimal · USD'}},
      {id:'order',label:'Order',desc:'Completed purchase transaction',props:{orderId:'string · ID',orderDate:'datetime',status:'string',total:'decimal · USD',shippingMethod:'string'}},
      {id:'review',label:'Review',desc:'Customer product review and rating',props:{reviewId:'string · ID',rating:'integer',title:'string',verified:'boolean'}}],
   e:[{from:'buyer',to:'cart',lbl:'has_cart',card:'1 : 1'},{from:'cart',to:'product',lbl:'contains',card:'N : N'},{from:'buyer',to:'order',lbl:'places',card:'1 : N'},{from:'order',to:'product',lbl:'includes',card:'N : N'},{from:'buyer',to:'review',lbl:'writes',card:'1 : N'},{from:'review',to:'product',lbl:'reviews',card:'N : 1'}]},
  {id:'healthcare',domain:'Healthcare',domainZh:'医疗',name:'Healthcare System',desc:'Patient care: providers, appointments, diagnoses, and prescriptions.',descZh:'患者照护：医护、预约、诊断与处方。',
   n:[{id:'patient',label:'Patient',desc:'Individual receiving medical care',props:{patientId:'string · ID',mrn:'string',dateOfBirth:'date',bloodType:'string',allergies:'string'}},
      {id:'provider',label:'Provider',desc:'Healthcare professional',props:{providerId:'string · ID',specialty:'string',licenseNumber:'string',department:'string'}},
      {id:'appointment',label:'Appointment',desc:'Scheduled patient visit',props:{appointmentId:'string · ID',scheduledTime:'datetime',duration:'integer · minutes',type:'string',status:'string'}},
      {id:'diagnosis',label:'Diagnosis',desc:'Medical condition identified',props:{diagnosisId:'string · ID',icdCode:'string',severity:'string',diagnosedDate:'date'}},
      {id:'prescription',label:'Prescription',desc:'Medication order',props:{rxNumber:'string · ID',medication:'string',dosage:'string',frequency:'string',refillsRemaining:'integer'}}],
   e:[{from:'patient',to:'appointment',lbl:'has_appointment',card:'1 : N'},{from:'provider',to:'appointment',lbl:'sees',card:'1 : N'},{from:'patient',to:'diagnosis',lbl:'diagnosed_with',card:'1 : N'},{from:'provider',to:'diagnosis',lbl:'diagnoses',card:'1 : N'},{from:'diagnosis',to:'prescription',lbl:'treated_by',card:'1 : N'},{from:'provider',to:'prescription',lbl:'prescribes',card:'1 : N'}]},
  {id:'finance',domain:'Finance',domainZh:'金融',name:'Banking & Finance',desc:'Financial services: customers, accounts, transactions, loans, and investments.',descZh:'金融服务：客户、账户、交易、贷款与投资。',
   n:[{id:'customer',label:'Customer',desc:'Bank account holder',props:{customerId:'string · ID',name:'string',creditScore:'integer',riskProfile:'string'}},
      {id:'account',label:'Account',desc:'Financial account',props:{accountNumber:'string · ID',type:'string',balance:'decimal · USD',interestRate:'decimal · %',openDate:'date'}},
      {id:'transaction',label:'Transaction',desc:'Financial transaction',props:{transactionId:'string · ID',amount:'decimal · USD',type:'string',timestamp:'datetime',merchant:'string'}},
      {id:'loan',label:'Loan',desc:'Credit product',props:{loanId:'string · ID',principal:'decimal · USD',apr:'decimal · %',term:'integer · months',status:'string'}},
      {id:'investment',label:'Investment',desc:'Investment holding',props:{holdingId:'string · ID',symbol:'string',shares:'decimal',purchasePrice:'decimal · USD',currentValue:'decimal · USD'}}],
   e:[{from:'customer',to:'account',lbl:'owns',card:'1 : N'},{from:'account',to:'transaction',lbl:'has_transaction',card:'1 : N'},{from:'customer',to:'loan',lbl:'has_loan',card:'1 : N'},{from:'account',to:'loan',lbl:'funds',card:'1 : N'},{from:'customer',to:'investment',lbl:'holds',card:'1 : N'},{from:'account',to:'investment',lbl:'linked_to',card:'1 : N'}]},
  {id:'manufacturing',domain:'Manufacturing',domainZh:'制造',name:'Smart Manufacturing',desc:'A production line: machines, sensors, work orders, parts, and quality checks.',descZh:'一条产线：机器、传感器、工单、零件与质检。',
   n:[{id:'machine',label:'Machine',desc:'Production equipment',props:{machineId:'string · ID',model:'string',location:'string',status:'string',lastMaintenance:'date'}},
      {id:'sensor',label:'Sensor',desc:'IoT monitoring device',props:{sensorId:'string · ID',type:'string',unit:'string',minThreshold:'decimal',maxThreshold:'decimal'}},
      {id:'workorder',label:'Work-Order',desc:'Production job',props:{workOrderId:'string · ID',product:'string',quantity:'integer',priority:'string',dueDate:'date'}},
      {id:'part',label:'Part',desc:'Component or material',props:{partNumber:'string · ID',name:'string',stockLevel:'integer',reorderPoint:'integer',unitCost:'decimal · USD'}},
      {id:'qualitycheck',label:'Quality-Check',desc:'Inspection result',props:{checkId:'string · ID',timestamp:'datetime',passed:'boolean',defectType:'string',inspector:'string'}}],
   e:[{from:'machine',to:'sensor',lbl:'monitored_by',card:'1 : N'},{from:'machine',to:'workorder',lbl:'executes',card:'1 : N'},{from:'workorder',to:'part',lbl:'uses',card:'N : N'},{from:'workorder',to:'qualitycheck',lbl:'inspected_by',card:'1 : N'},{from:'machine',to:'part',lbl:'requires',card:'N : N'}]},
  {id:'university',domain:'Education',domainZh:'教育',name:'University System',desc:'An academic institution: students, professors, courses, departments, and enrollments.',descZh:'一所大学：学生、教授、课程、院系与选课。',
   n:[{id:'student',label:'Student',desc:'Enrolled learner',props:{studentId:'string · ID',major:'string',gpa:'decimal',enrollmentYear:'integer'}},
      {id:'professor',label:'Professor',desc:'Faculty member',props:{facultyId:'string · ID',department:'string',tenure:'boolean',researchArea:'string'}},
      {id:'course',label:'Course',desc:'Academic class',props:{courseCode:'string · ID',title:'string',credits:'integer',level:'string',maxEnrollment:'integer'}},
      {id:'department',label:'Department',desc:'Academic unit',props:{deptCode:'string · ID',name:'string',building:'string',budget:'decimal · USD'}},
      {id:'enrollment',label:'Enrollment',desc:'Course registration',props:{enrollmentId:'string · ID',semester:'string',grade:'string',status:'string'}}],
   e:[{from:'student',to:'enrollment',lbl:'enrolled_in',card:'1 : N'},{from:'enrollment',to:'course',lbl:'for_course',card:'N : 1'},{from:'professor',to:'course',lbl:'teaches',card:'1 : N'},{from:'professor',to:'department',lbl:'belongs_to',card:'N : 1'},{from:'course',to:'department',lbl:'offered_by',card:'N : 1'},{from:'student',to:'professor',lbl:'advised_by',card:'N : 1'}]}
];

export const SUG = {
  role:['Engineer','Designer','Writer','Founder','Manager','Researcher','Parent','Partner','Runner','Musician','Mentor','Student','Caregiver','Neighbor'],
  value:['Curiosity','Craft','Autonomy','Presence','Honesty','Growth','Service','Play','Security','Beauty','Courage','Calm'],
  habit:['Morning run','Deep-work block','Daily writing','Meditation','Weekly review','Reading hour','Family dinner','Gym','Long walk','Early night'],
  skill:['Writing','Systems thinking','Prototyping','Storytelling','Data analysis','Teaching','Negotiation','Facilitation','Design','Code'],
  person:['Partner','Best friend','Mentor','Mentee','The team','Mum','Dad','Sibling','Old friend','The kids'],
  goal:['Ship the project','Run a marathon','Write a book','Learn a language','Change careers','Build a company','Be more present','Read 24 books','Master a craft']
};

export const SUG_ZH = {
  role:['工程师','设计师','写作者','创业者','管理者','研究者','家长','伴侣','跑者','乐手','导师','学生','照护者','邻居'],
  value:['好奇','匠心','自主','在场','诚实','成长','服务','玩心','安全感','美','勇气','平静'],
  habit:['晨跑','深度工作','每日写作','冥想','每周复盘','阅读时光','家庭晚餐','健身','长距离散步','早睡'],
  skill:['写作','系统思考','原型设计','讲故事','数据分析','教学','谈判','引导','设计','编程'],
  person:['伴侣','挚友','导师','学员','团队','妈妈','爸爸','手足','老友','孩子们'],
  goal:['发布这个项目','跑一场马拉松','写一本书','学一门语言','转换职业','创办一家公司','更多地在场','读完 24 本书','精进一门手艺']
};

export const LSTEPS = [
  {k:'01 · ENTITIES',kz:'01 · 实体',t:'Every map starts with things.',tz:'每张地图，都从事物开始。',
   b:["Take one ordinary Tuesday and name what's real in it: Maya. Her engineering. A morning run. A stubborn curiosity. A project she wants to ship.","In ontology, each becomes an entity — a thing that exists, distinct enough to be pointed at and talked about."],
   bz:['取一个平常的周二，把其中真实存在的东西一一点名：玛雅。她的工程工作。一次晨跑。一份固执的好奇。一个她想发布的项目。','在本体论里，每一样都成为一个实体——一个存在着的、能被指认与谈论的事物。']},
  {k:'02 · ENTITY TYPES',kz:'02 · 实体类型',t:'Things come in kinds.',tz:'事物各有其类。',
   b:["Maya is a person. Engineer is a role. The run is a habit; curiosity, a value; Ship v2, a goal.","Sorting entities into entity types is the first act of ontology — and, quietly, of self-knowledge."],
   bz:['玛雅是人。工程师是角色。晨跑是习惯；好奇是价值观；发布 v2 是目标。','把实体归入类别，是本体论的第一个动作——也悄悄是自我认知的第一个动作。']},
  {k:'03 · PROPERTIES',kz:'03 · 属性',t:'Every thing carries facts.',tz:'每样事物都带着事实。',
   b:["The run: 5 km, mornings, four times a week. Ship v2: due October, at risk.","Properties pin entities down — concrete enough to reason about, honest enough to argue with."],
   bz:['晨跑：5 公里，清晨，每周四次。发布 v2：十月截止，有风险。','属性把实体钉牢——具体到可以推理，诚实到可以争论。']},
  {k:'04 · RELATIONSHIPS',kz:'04 · 关系',t:'Meaning lives between things.',tz:'意义，住在事物之间。',
   b:["Maya embodies Engineer. The run sustains it. Curiosity guides it. Ship v2 advances it.","Relationships are typed and directional — verbs, not vibes. This is where a pile of facts becomes a map."],
   bz:['玛雅担任工程师。晨跑滋养着它。它遵循好奇。发布 v2 推进它。','关系有类型、有方向——是动词，不是氛围。一堆事实，就在这里变成一张地图。']},
  {k:'05 · ENTITY TYPES VS ENTITIES',kz:'05 · 实体类型与实体',t:'The map and the territory.',tz:'地图与疆域。',
   b:["Role is the general shape; Engineer is one of its kind; Maya's engineering practice is hers alone.","Ontology keeps the universal and the particular apart — so your map can borrow structure without borrowing a life. Elsewhere you'll hear entity types called classes, and entities called instances — same idea, older clothes."],
   bz:['「角色」是普遍的形状；工程师是其中一种；而玛雅的工程实践只属于她自己。','本体论把普遍与特殊分开——你的地图可以借来结构，而不必借来别人的人生。在别处，你会听到实体类型被叫作「类」、实体被叫作「实例」——同一个思想，换了件旧衣裳。']},
  {k:'06 · WHY NOW',kz:'06 · 为何是现在',t:'Every AI keeps a model of you.',tz:'每个 AI 都留着一个你的模型。',
   b:["Feeds model your attention. Recommenders model your taste. Employers model your output. None of them show you the schema.","Fluency in ontology lets you audit their models — and author your own. The authored one is your mygorithm."],
   bz:['信息流建模你的注意力，推荐系统建模你的品味，雇主建模你的产出——没有一个把模式给你看。','懂得本体，你就能审计它们的模型——并亲手书写你自己的。那个亲手写下的，叫 mygorithm。']}
];

export const LESSONS = [
  {n:'01',t:'What is an ontology?',tz:'什么是本体？',d:'Entities, entity types, properties, relationships — the whole idea in six short steps.',dz:'实体、实体类型、属性、关系——整个思想，六小步讲完。',open:true},
  {n:'02',t:'Verbs, not vibes',tz:'动词，不是氛围',d:'Relationship design: direction, cardinality, and naming that could be wrong.',dz:'关系设计：方向、基数，以及「可能被证伪」的命名。',open:true},
  {n:'03',t:'The shape of a day',tz:'一天的形状',d:'Time and attention as first-class things — and the gap they expose.',dz:'把时间与注意力当作一等事物——以及它们暴露的落差。',open:true},
  {n:'04',t:'The models others keep of you',tz:'别人留着的你的模型',d:'Feeds, scores and employers all run an ontology of you. Read theirs; author yours.',dz:'信息流、评分与雇主都在跑一个关于你的本体。读懂他们的，写下你的。',open:true}
];

// Deferred, deliberately: "Design your personal schema" is what the Builder
// already does interactively, and "A mygorithm, maintained" teaches a review
// ritual that needs map versioning before it can be honest.
export const LESSONS_LATER = [
  {t:'A mygorithm, maintained',tz:'一张持续维护的 mygorithm',
   note:'ships with map versioning',noteZh:'将与地图版本功能一同上线'}
];

export const QUIZ = [
  {q:'In Maya’s map, “Morning run sustains Engineer” is…', qz:'在玛雅的地图里，「晨跑滋养工程师」是……',
   opts:['An entity','A typed relationship','A property of Maya','An entity type'],
   optsZh:['一个实体','一条有类型的关系','玛雅的一个属性','一种实体类型'], a:1,
   ok:'Right. It joins two entities with a directional verb — the load-bearing part of any ontology.',
   okZh:'对。它用一个有方向的动词连接两个实体——这是任何本体里承重的部分。',
   no:'Not quite — it connects two things, which makes it a relationship rather than a thing itself.',
   noZh:'不太对——它连接的是两样事物，所以它是关系，而不是事物本身。'},
  {q:'Maya and Engineer relate how?', qz:'玛雅和「工程师」是什么关系？',
   opts:['Maya is an entity of type Person who embodies the role Engineer','They are synonyms','Engineer is one of Maya’s properties','Engineer is Maya’s entity type'],
   optsZh:['玛雅是「人」类型的一个实体，她担任「工程师」这个角色','它们是同义词','「工程师」是玛雅的一个属性','「工程师」是玛雅的实体类型'], a:0,
   ok:'Exactly. Maya is the particular; Engineer is a role she embodies — map and territory kept separate.',
   okZh:'正是。玛雅是特殊的那一个；工程师是她担任的角色——地图与疆域，分得清清楚楚。',
   no:'Look again at step 05 — Maya is the particular; Engineer is a kind of role she embodies.',
   noZh:'回看第 05 步——玛雅是特殊的那一个；工程师是她所担任的一类角色。'}
];

export const MAYA = { n:[
  {id:'maya',type:'you',label:'Maya',zh:'玛雅',r:21,props:{kind:'person',age:'34',city:'Wellington'},propsZh:{'类别':'人','年龄':'34','城市':'惠灵顿'}},
  {id:'eng',type:'role',label:'Engineer',zh:'工程师',r:17,props:{since:'2014',context:'work','share of week':'34%'},propsZh:{'始于':'2014','场景':'工作','周占比':'34%'}},
  {id:'parent',type:'role',label:'Parent',zh:'家长',r:17,props:{since:'2019',context:'home','share of week':'38%'},propsZh:{'始于':'2019','场景':'家庭','周占比':'38%'}},
  {id:'runner',type:'role',label:'Runner',zh:'跑者',r:14,props:{since:'2021',context:'self'},propsZh:{'始于':'2021','场景':'自我'}},
  {id:'mentor',type:'role',label:'Mentor',zh:'导师',r:13,props:{since:'2023',context:'community'},propsZh:{'始于':'2023','场景':'社群'}},
  {id:'cur',type:'value',label:'Curiosity',zh:'好奇',r:12,props:{kind:'value',test:'kept when inconvenient'},propsZh:{'类别':'价值观','检验':'不方便时仍坚持'}},
  {id:'craft',type:'value',label:'Craft',zh:'匠心',r:12,props:{kind:'value'},propsZh:{'类别':'价值观'}},
  {id:'pres',type:'value',label:'Presence',zh:'在场',r:12,props:{kind:'value',note:'hardest to keep'},propsZh:{'类别':'价值观','备注':'最难守住的一个'}},
  {id:'run',type:'habit',label:'Morning run',zh:'晨跑',r:11,props:{cadence:'4×/week',when:'06:30',streak:'11 weeks'},propsZh:{'频率':'每周 4 次','时间':'06:30','连续':'11 周'}},
  {id:'deep',type:'habit',label:'Deep-work block',zh:'深度工作',r:11,props:{cadence:'daily',when:'09–11'},propsZh:{'频率':'每日','时间':'09–11'}},
  {id:'rev',type:'habit',label:'Sunday review',zh:'周日复盘',r:11,props:{cadence:'weekly',length:'40 min'},propsZh:{'频率':'每周','时长':'40 分钟'}},
  {id:'sys',type:'skill',label:'Systems design',zh:'系统设计',r:11,props:{level:'fluent'},propsZh:{'程度':'熟练'}},
  {id:'wri',type:'skill',label:'Writing',zh:'写作',r:11,props:{level:'developing'},propsZh:{'程度':'成长中'}},
  {id:'proto',type:'skill',label:'Prototyping',zh:'原型设计',r:11,props:{level:'fluent'},propsZh:{'程度':'熟练'}},
  {id:'alex',type:'person',label:'Alex',zh:'Alex',r:11,props:{is:'partner'},propsZh:{'关系':'伴侣'}},
  {id:'sam',type:'person',label:'Sam',zh:'Sam',r:11,props:{is:'mentee',cadence:'fortnightly'},propsZh:{'关系':'学员','频率':'每两周'}},
  {id:'team',type:'person',label:'The team',zh:'团队',r:11,props:{is:'colleagues',size:'6'},propsZh:{'关系':'同事','人数':'6'}},
  {id:'ship',type:'goal',label:'Ship v2',zh:'发布 v2',r:12,props:{due:'October',status:'at risk'},propsZh:{'截止':'十月','状态':'有风险'}},
  {id:'mara',type:'goal',label:'Marathon PR',zh:'马拉松 PB',r:12,props:{target:'3:45',race:'May'},propsZh:{'目标':'3:45','比赛':'五月'}},
  {id:'ess',type:'goal',label:'12 essays',zh:'十二篇随笔',r:12,props:{progress:'4 of 12'},propsZh:{'进度':'4 / 12'}}
], e:[
  {from:'maya',to:'eng',lbl:'embodies',len:135},{from:'maya',to:'parent',lbl:'embodies',len:135},{from:'maya',to:'runner',lbl:'embodies',len:135},{from:'maya',to:'mentor',lbl:'embodies',len:135},
  {from:'eng',to:'cur',lbl:'guided by'},{from:'eng',to:'craft',lbl:'guided by'},{from:'parent',to:'pres',lbl:'guided by'},{from:'mentor',to:'pres',lbl:'guided by'},
  {from:'run',to:'runner',lbl:'sustains'},{from:'deep',to:'eng',lbl:'sustains'},{from:'rev',to:'pres',lbl:'protects'},{from:'rev',to:'parent',lbl:'sustains'},
  {from:'sys',to:'ship',lbl:'serves'},{from:'proto',to:'ship',lbl:'serves'},{from:'wri',to:'ess',lbl:'serves'},
  {from:'alex',to:'parent',lbl:'shares'},{from:'sam',to:'mentor',lbl:'shares'},{from:'team',to:'eng',lbl:'shares'},
  {from:'ship',to:'eng',lbl:'advances'},{from:'mara',to:'runner',lbl:'advances'},{from:'ess',to:'mentor',lbl:'advances'},
  {from:'cur',to:'ess',lbl:'guides'}
]};

export const HERO = { n:[
  {id:'maya',type:'you',label:'You',zh:'你',r:20},
  {id:'eng',type:'role',label:'Engineer',zh:'工程师',r:15},{id:'par',type:'role',label:'Parent',zh:'家长',r:15},{id:'runr',type:'role',label:'Runner',zh:'跑者',r:13},
  {id:'cur',type:'value',label:'Curiosity',zh:'好奇',r:11},{id:'pres',type:'value',label:'Presence',zh:'在场',r:11},
  {id:'run',type:'habit',label:'Morning run',zh:'晨跑',r:10},{id:'deep',type:'habit',label:'Deep work',zh:'深度工作',r:10},
  {id:'alex',type:'person',label:'Alex',zh:'Alex',r:10},{id:'ship',type:'goal',label:'Ship v2',zh:'发布 v2',r:11}
], e:[
  {from:'maya',to:'eng',lbl:'embodies',len:125},{from:'maya',to:'par',lbl:'embodies',len:125},{from:'maya',to:'runr',lbl:'embodies',len:125},
  {from:'eng',to:'cur',lbl:'guided by'},{from:'par',to:'pres',lbl:'guided by'},
  {from:'run',to:'runr',lbl:'sustains'},{from:'deep',to:'eng',lbl:'sustains'},
  {from:'alex',to:'par',lbl:'shares'},{from:'ship',to:'eng',lbl:'advances'}
]};

export const LES = { n:[
  {id:'maya',type:'you',label:'Maya',zh:'玛雅',r:19},
  {id:'eng',type:'role',label:'Engineer',zh:'工程师',r:15},
  {id:'run',type:'habit',label:'Morning run',zh:'晨跑',r:12},
  {id:'cur',type:'value',label:'Curiosity',zh:'好奇',r:12},
  {id:'ship',type:'goal',label:'Ship v2',zh:'发布 v2',r:12},
  {id:'rolec',type:'role',label:'Role — an entity type',zh:'角色——一种实体类型',r:15,cls:true,step:4}
], e:[
  {from:'maya',to:'eng',lbl:'embodies',step:3,len:130},
  {from:'run',to:'eng',lbl:'sustains',step:3},
  {from:'eng',to:'cur',lbl:'guided by',step:3},
  {from:'ship',to:'eng',lbl:'advances',step:3},
  {from:'eng',to:'rolec',lbl:'is a',step:4,da:'4 5',len:140}
]};

export const LESTAGS = [
  {id:'run',t:'5 km · mornings · 4×/week',tz:'5 公里 · 清晨 · 每周 4 次'},
  {id:'ship',t:'due October · at risk',tz:'截止十月 · 有风险'},
  {id:'maya',t:'b. 1992 · Wellington',tz:'1992 年生 · 惠灵顿'}
];

/* ───────────────── Lesson 02 — Verbs, not vibes ───────────────── */

export const L2_STEPS = [
  {k:'01 · DIRECTION',kz:'01 · 方向',t:'Every thread points.',tz:'每条线都有指向。',
   b:['Maya embodies Engineer. Engineer does not embody Maya. The arrow is half the meaning — reverse it and you have said something false.','Direction is the first thing people drop when they sketch themselves, and it is the first thing that makes a map answerable rather than decorative.'],
   bz:['玛雅担任工程师。工程师并不担任玛雅。箭头本身就是一半的含义——把它调转，你说的就是一句假话。','人们随手画自己时，第一个丢掉的就是方向；而它恰恰是让一张图「可被追问」而不只是好看的第一件事。']},
  {k:'02 · NAMING',kz:'02 · 命名',t:'A verb should be able to be wrong.',tz:'一个动词，应该有可能是错的。',
   b:['"Relates to" is not a relationship, it is a shrug. It cannot be checked, so it can never be wrong — and a claim that cannot be wrong tells you nothing.','"Morning run sustains Runner" is a real claim. Stop running for three weeks and watch whether the role survives. That is what a good verb buys you: a thread you can test.'],
   bz:['「关联」不是关系，是一次耸肩。它无法被检验，所以永远不会错——而一个不可能错的断言，什么也没告诉你。','「晨跑滋养跑者」是一个真实的断言。停跑三周，看看这个角色还在不在。好动词买来的正是这个：一条你可以检验的线。']},
  {k:'03 · CARDINALITY',kz:'03 · 基数',t:'How many, and can it be none?',tz:'有多少？可以是零吗？',
   b:['You embody many roles; each of those roles is embodied by exactly one you. That is one-to-many, and writing it down forces an honest question: how many roles can one week actually hold?','Cardinality is where a personal map stops flattering you. Four roles is a life. Nine is a warning.'],
   bz:['你担任许多角色；而每个角色都只由一个你来担任。这就是「一对多」。把它写下来，会逼出一个诚实的问题：一周究竟装得下几个角色？','基数，是个人地图不再恭维你的地方。四个角色是一种人生。九个则是一次警告。']},
  {k:'04 · THE LOOSE ONE',kz:'04 · 那个松的',t:'What connects to nothing is the finding.',tz:'什么都没连上的那个，才是发现。',
   b:['Here is Craft — named as a value, joined to nothing. Held in principle, steering no role, protected by no habit.','This is the most useful thing a map does. Not the threads you drew, but the one you could not.'],
   bz:['看这里：「匠心」——被命名为一种价值观，却没有连上任何东西。原则上持有，却不指引任何角色，也没有任何习惯在守护它。','这是一张图最有用的时刻。不是你画出的那些线，而是你画不出的那一条。']},
  {k:'05 · CLOSING IT',kz:'05 · 把它连上',t:'A thread is a commitment.',tz:'一条线，是一次承诺。',
   b:['Engineer guided by Craft. One edge, and now the value has somewhere to act and something to be judged against.','Notice the cost: you cannot add this thread honestly without changing how you work. That is the point. Threads you can add for free are the ones worth deleting.'],
   bz:['「工程师遵循匠心」。就这一条边，价值观从此有了落脚处，也有了被检验的对象。','注意它的代价：你无法诚实地添上这条线，除非你真的改变工作方式。这正是要点。那些不付代价就能添上的线，恰恰是该删掉的。']},
  {k:'06 · YOUR TURN',kz:'06 · 轮到你',t:'Name your own threads.',tz:'给你自己的线命名。',
   b:['On your map, Connect gives you six verbs: relates to, sustains, serves, guided by, shares, protects. Five of them make a claim. One is the shrug.','Use the shrug only when you genuinely do not know yet — and treat it as a question to come back to, not an answer.'],
   bz:['在你的地图上，「连接」给了你六个动词：关联、滋养、服务、遵循、同担、守护。其中五个都在做出断言，只有一个是耸肩。','只在你确实还不知道的时候用那个耸肩——并且把它当作一个待回答的问题，而不是一个答案。']}
];

export const L2_QUIZ = [
  {q:'Which of these verbs could be proven wrong?', qz:'下面哪个动词，有可能被证伪？',
   opts:['relates to','is connected with','sustains','has something to do with'],
   optsZh:['关联','与……相连','滋养','和……有点关系'], a:2,
   ok:'Right. "Sustains" makes a testable claim — remove the habit and see whether the role survives. The others cannot fail, so they carry no information.',
   okZh:'对。「滋养」做出了一个可检验的断言——把这个习惯拿掉，看角色还在不在。其余几个永远不会失败，所以它们不携带任何信息。',
   no:'Look for the one that could fail. If a thread can never turn out to be false, it is not telling you anything.',
   noZh:'去找那个「可能失败」的。如果一条线永远不可能被证明是假的，它就什么也没告诉你。'},
  {q:'You embody four roles, and each of those roles is embodied by exactly one you. What is that?', qz:'你担任四个角色，而每个角色都只由一个你担任。这是什么？',
   opts:['one-to-one','one-to-many','many-to-many','no cardinality at all'],
   optsZh:['一对一','一对多','多对多','根本没有基数'], a:1,
   ok:'Exactly — one You, many Roles. Naming the cardinality is what turns "I wear a lot of hats" into a number you can argue with.',
   okZh:'正是——一个「你」，多个「角色」。把基数说出来，才把「我身兼数职」变成一个你可以与之争论的数字。',
   no:'Count each side: how many of you, how many roles? One of you, several roles — that shape has a name.',
   noZh:'数一数两边：有几个你，有几个角色？一个你，若干角色——这个形状是有名字的。'}
];

export const L2_GRAPH = { n:[
  {id:'maya',type:'you',label:'Maya',zh:'玛雅',r:19},
  {id:'eng',type:'role',label:'Engineer',zh:'工程师',r:15},
  {id:'par',type:'role',label:'Parent',zh:'家长',r:15},
  {id:'run',type:'habit',label:'Morning run',zh:'晨跑',r:12,step:1},
  {id:'alex',type:'person',label:'Alex',zh:'Alex',r:11,step:2},
  {id:'craft',type:'value',label:'Craft',zh:'匠心',r:12,step:3}
], e:[
  {from:'maya',to:'eng',lbl:'embodies',step:0,len:125},
  {from:'maya',to:'par',lbl:'embodies',step:0,len:125},
  {from:'run',to:'eng',lbl:'sustains',step:1},
  {from:'alex',to:'par',lbl:'shares',step:2},
  {from:'eng',to:'craft',lbl:'guided by',step:4,len:120}
]};

export const L2_TAGS = { step:2, items:[
  {id:'maya',t:'1 you',tz:'1 个你'},
  {id:'eng',t:'many roles',tz:'多个角色'}
]};

/* ───────────────── Lesson 03 — The shape of a day ───────────────── */

export const L3_STEPS = [
  {k:'01 · TIME IS A THING',kz:'01 · 时间是一样事物',t:'A week is 168 hours, and it does not negotiate.',tz:'一周有 168 小时，而且它不讲价。',
   b:['Most self-maps model what you care about and quietly skip what you spend. Attention is the one resource that cannot be topped up, so it belongs on the map as a first-class citizen.','Here are three roles. They look equal. They are not — and until the map says so, it is flattering you.'],
   bz:['大多数关于自我的地图，只画你在乎什么，却悄悄跳过你把时间花在哪。注意力是唯一无法充值的资源，所以它理应作为一等公民出现在图上。','这里有三个角色。它们看起来一样重。其实不然——而在地图说出这一点之前，它一直在恭维你。']},
  {k:'02 · CADENCE',kz:'02 · 频率',t:'A habit without a cadence is a wish.',tz:'没有频率的习惯，只是一个愿望。',
   b:['"Morning run" says almost nothing. "Morning run, 4× a week, 06:30" is a claim about your calendar that either holds or does not.','Cadence is what lets a habit actually sustain a role. Once a month sustains nothing.'],
   bz:['「晨跑」几乎什么也没说。「晨跑，每周 4 次，06:30」则是一个关于你日历的断言——它要么成立，要么不成立。','频率，才是让一个习惯真正滋养一个角色的东西。一个月一次，什么也滋养不了。']},
  {k:'03 · SHARES',kz:'03 · 份额',t:'Now weigh them.',tz:'现在，给它们称重。',
   b:['Give each role a share of the attention you are actually mapping. They normalize to 100, so this is a zero-sum sentence about your life — which is exactly why it is uncomfortable to write.','The node sizes follow the shares. Engineer just got bigger than Parent, and the map is no longer being polite.'],
   bz:['给每个角色分配一份你真正在映射的注意力。它们会归一化到 100，所以这是一句关于你人生的零和陈述——这也正是它写起来不舒服的原因。','节点大小会跟随份额变化。工程师刚刚变得比家长更大，地图不再客气了。']},
  {k:'04 · THE GAP',kz:'04 · 落差',t:'Where the week goes vs. what you said mattered.',tz:'一周的去向，对上你说过在乎的事。',
   b:['Presence is the value Maya named first. It guides Parent — the role holding the smaller share. Curiosity guides Engineer, which holds the larger one.','Nothing here is a verdict. It is a discrepancy, stated plainly: the thing she called most important is being funded second.'],
   bz:['「在场」是玛雅最先说出的价值观。它指引「家长」——那个份额更小的角色。而「好奇」指引「工程师」，那个份额更大的。','这里没有任何判决。它只是一个被平白说出的落差：她称之为最重要的那件事，得到的投入排在第二。']},
  {k:'05 · WHAT A GAP MEANS',kz:'05 · 落差意味着什么',t:'Two honest readings, and only you can choose.',tz:'两种诚实的读法，只有你能选。',
   b:['Either the value is aspirational — you admire it more than you hold it — or the week is genuinely misallocated and something has to give.','Both readings are respectable. What is not respectable is looking at the gap and calling it nothing. The map cannot make you choose; it can only stop you pretending there is no choice.'],
   bz:['要么这个价值观是「向往型」的——你欣赏它，多过你真的持有它；要么这一周确实分配错了，必须有东西要让位。','两种读法都体面。不体面的是看着这个落差，说它什么也不是。地图无法替你选择；它只能让你无法假装没有选择。']},
  {k:'06 · YOUR TURN',kz:'06 · 轮到你',t:'Slide honestly.',tz:'诚实地滑动。',
   b:['The build ends with these sliders, and they are the least fun part on purpose. Set them to the week you actually had, not the one you meant to have.','Then read your own attention card. The gap it names is the most useful sentence this whole site will say to you.'],
   bz:['整个织图流程以这些滑块收尾，而它们被刻意设计得不那么有趣。请按你真正过的那一周来设置，而不是你本打算过的那一周。','然后去读你自己的「注意力」卡片。它指出的那个落差，是整个网站会对你说的、最有用的一句话。']}
];

export const L3_QUIZ = [
  {q:'Your attention shares always add up to 100%. Why does that matter?', qz:'你的注意力份额总是加到 100%。这为什么重要？',
   opts:['It makes the chart look tidy','It forces the map to be zero-sum, so adding somewhere means taking from somewhere','It is required by RDF','It keeps the node sizes equal'],
   optsZh:['这样图表看起来整齐','它逼着地图变成零和的——在某处增加，就必须从别处拿走','这是 RDF 的要求','它让节点大小保持一致'], a:1,
   ok:'Right. Normalising is what turns "I should spend more time on this" into "…instead of what?" — the question that actually changes a week.',
   okZh:'对。归一化把「我应该在这件事上多花点时间」变成了「……那要从哪里挪？」——这才是真正能改变一周的问题。',
   no:'Think about what you have to do to raise one share. Where does that time come from?',
   noZh:'想一想，要把某一个份额调高，你必须做什么。那些时间从哪里来？'},
  {q:'Your most-named value guides the role with your smallest attention share. What has the map found?', qz:'你最常提起的价值观，指引着你注意力份额最小的那个角色。地图发现了什么？',
   opts:['A bug in the map','That the value is worthless','A discrepancy — either the value is aspirational or the week is misallocated','That you should delete the value'],
   optsZh:['地图出了 bug','这个价值观毫无价值','一个落差——要么这个价值观是向往型的，要么这一周分配错了','你应该删掉这个价值观'], a:2,
   ok:'Exactly. It is a discrepancy, not a verdict. The map names it; you decide which reading is true and what, if anything, moves.',
   okZh:'正是。它是一个落差，不是一个判决。地图把它说出来；由你来决定哪一种读法为真，以及要不要动、动什么。',
   no:'The map does not judge. Read step 05 again — there are two honest ways to read this, and both are yours to choose between.',
   noZh:'地图不做评判。回看第 05 步——这里有两种诚实的读法，选哪一种由你决定。'}
];

export const L3_GRAPH = { n:[
  {id:'maya',type:'you',label:'Maya',zh:'玛雅',r:19},
  {id:'eng',type:'role',label:'Engineer',zh:'工程师',r:14},
  {id:'par',type:'role',label:'Parent',zh:'家长',r:14},
  {id:'runr',type:'role',label:'Runner',zh:'跑者',r:12},
  {id:'run',type:'habit',label:'Morning run',zh:'晨跑',r:11,step:1},
  {id:'cur',type:'value',label:'Curiosity',zh:'好奇',r:12,step:3},
  {id:'pres',type:'value',label:'Presence',zh:'在场',r:12,step:3}
], e:[
  {from:'maya',to:'eng',lbl:'embodies',step:0,len:120},
  {from:'maya',to:'par',lbl:'embodies',step:0,len:120},
  {from:'maya',to:'runr',lbl:'embodies',step:0,len:120},
  {from:'run',to:'runr',lbl:'sustains',step:1},
  {from:'eng',to:'cur',lbl:'guided by',step:3},
  {from:'par',to:'pres',lbl:'guided by',step:3}
]};

// step 2 puts the attention shares on the roles; step 1 shows the cadence
export const L3_TAGS = { step:2, items:[
  {id:'eng',t:'48% of the week',tz:'占一周 48%'},
  {id:'par',t:'32%',tz:'32%'},
  {id:'runr',t:'20%',tz:'20%'}
]};
export const L3_TAGS_CADENCE = { step:1, items:[
  {id:'run',t:'4×/week · 06:30',tz:'每周 4 次 · 06:30'}
]};

/* ───────────────── Lesson 04 — The models others keep of you ───────────────── */

export const L4_STEPS = [
  {k:'01 · THEY ALL KEEP ONE',kz:'01 · 他们都留着一个',t:'You are already modelled.',tz:'你早已被建模。',
   b:['A feed keeps a model of your attention. A recommender keeps one of your taste. An employer keeps one of your output; an insurer, one of your risk.','None of them asked. None of them will show you the schema. That is not a conspiracy — it is just that their model is built for their questions, not yours.'],
   bz:['信息流留着一个关于你注意力的模型。推荐系统留着一个关于你品味的。雇主留着一个关于你产出的；保险公司留着一个关于你风险的。','没有人问过你。也没有人会把模式给你看。这并非阴谋——只是他们的模型是为他们的问题建的，不是为你的。']},
  {k:'02 · READ THEIR SCHEMA',kz:'02 · 读懂他们的模式',t:'What entity are you to them?',tz:'在他们眼里，你是哪一类实体？',
   b:['Not "Maya". You are a User, or a Viewer, or Headcount, or a Risk — an entity type with an id, a handful of stored properties, and one predicted next action.','Try it as an exercise on any product you use daily: name the entity type, guess four properties, and name the single metric it optimises. It takes two minutes and it is never comfortable.'],
   bz:['不是「玛雅」。你是一个 User，或者 Viewer，或者「人头数」，或者一个「风险」——一个带 id 的实体类型，几个被存下的属性，以及一个被预测的下一步动作。','拿你每天在用的任意一个产品做个练习：说出那个实体类型，猜四个属性，再说出它优化的那唯一一个指标。两分钟就够，而且从来都不舒服。']},
  {k:'03 · WHAT THEY STORE',kz:'03 · 他们存了什么',t:'Properties chosen for their questions.',tz:'为他们的问题而挑的属性。',
   b:['Watch time. Click-through. Churn risk. Every one of these is real, measurable, and about you — and not one of them is a thing you would say about yourself at a dinner table.','A schema is an argument about what matters. Theirs is a coherent argument. It is just not yours.'],
   bz:['观看时长。点击率。流失风险。每一个都真实、可测量、而且确实关于你——但没有任何一个，是你会在饭桌上用来描述自己的。','模式，是一场关于「什么重要」的论证。他们的论证是自洽的。只不过，那不是你的。']},
  {k:'04 · WHAT IS MISSING',kz:'04 · 缺了什么',t:'The parts that do not monetise.',tz:'那些无法变现的部分。',
   b:['Your values are not stored. The people you share roles with are not stored. What you are trying to become is not stored — it has no revenue attached to it.','Their map of you is not wrong. It is partial in a specific direction, and that direction is not yours.'],
   bz:['你的价值观没有被存下。与你同担角色的人没有被存下。你正在努力成为的样子，也没有被存下——它没有可挂钩的营收。','他们关于你的那张图并不错。它只是朝着一个特定方向不完整，而那个方向不是你的。']},
  {k:'05 · AUTHORSHIP',kz:'05 · 作者身份',t:'Inferred, or declared.',tz:'是被推断，还是被声明。',
   b:['Theirs is inferred from behaviour — it watches what you do and works backwards. Yours is declared: you say what your roles and values are, and the map holds you to it.','Both are real models. Only one of them answers to you, and only one of them you can be wrong in — which, as Lesson 02 argued, is what makes it worth anything.'],
   bz:['他们的模型是从行为中推断出来的——观察你做了什么，然后倒推。你的模型是声明出来的：你说出自己的角色与价值观，地图据此要求你。','两者都是真实的模型。但只有一个对你负责；也只有在这一个里，你有可能是错的——而正如第 02 课所论证的，这才是它值钱的原因。']},
  {k:'06 · YOUR TURN',kz:'06 · 轮到你',t:'Hand it over on your terms.',tz:'按你的条件，把它交出去。',
   b:['Export RDF and you have the same open format the playground speaks. Export a Coach Pack and any agent can coach you from your map — carrying your protocol: mirror first, ask do not tell, propose changes you apply yourself.','That is the whole difference. Not refusing to be modelled — that ship sailed — but arriving with your own model, written by you, and handing it over deliberately.'],
   bz:['导出 RDF，你就拿到了与这个游乐场同一种开放格式。导出「教练包」，任何一个智能体都能基于你的地图给你做教练——并且带着你的协议：先照镜子、问而不讲、只提议由你亲手应用的改动。','全部区别就在这里。不是拒绝被建模——那艘船早就开走了——而是带着你自己的、由你书写的模型出现，然后有意识地把它交出去。']}
];

export const L4_QUIZ = [
  {q:'What is the core difference between their model of you and yours?', qz:'他们关于你的模型，和你自己的模型，核心区别是什么？',
   opts:['Theirs is bigger','Theirs is inferred from behaviour; yours is declared and answers to you','Theirs is illegal','Yours is more accurate in every way'],
   optsZh:['他们的更大','他们的从行为推断而来；你的由你声明，并且对你负责','他们的是非法的','你的在每个方面都更准确'], a:1,
   ok:'Right. Not size and not accuracy — authorship. An inferred model serves whoever built it; a declared one can be argued with by the person it describes.',
   okZh:'对。不是大小，也不是准确度——是作者身份。被推断的模型服务于建造它的人；被声明的模型，则可以被它所描述的那个人反驳。',
   no:'Size is not it, and yours is not automatically more accurate. Ask instead: who wrote it, and who does it answer to?',
   noZh:'不是大小，你的也不会自动更准确。换个问题：是谁写的，它又对谁负责？'},
  {q:'Why does the Coach Pack ship a protocol alongside your map?', qz:'为什么「教练包」会连同你的地图一起，附上一份协议？',
   opts:['To make the file longer','So any agent coaches from your map on your terms, and proposes edits you apply yourself','To encrypt it','Because RDF requires it'],
   optsZh:['为了把文件撑长','让任何智能体都按你的条件、基于你的地图做教练，并且只提议由你亲手应用的改动','为了加密','因为 RDF 要求这样'], a:1,
   ok:'Exactly. Handing over data without terms is how you end up modelled again. The protocol is what keeps the pen in your hand.',
   okZh:'正是。不附条件地交出数据，正是你会再次被建模的方式。那份协议，才是让笔留在你手里的东西。',
   no:'Think about what happens when you hand a map to an agent with no instructions attached — whose terms does it operate on then?',
   noZh:'想一想：把地图交给一个智能体，却不附任何说明，那它会按谁的条件行事？'}
];

export const L4_GRAPH = { n:[
  {id:'maya',type:'you',label:'You',zh:'你',r:19},
  // their model — dashed, abstracted, named for their questions
  {id:'user',type:'role',label:'User #4821',zh:'User #4821',r:15,cls:true,step:1},
  {id:'watch',type:'ent',label:'watchTime',zh:'watchTime',r:11,cls:true,step:2},
  {id:'ctr',type:'ent',label:'churnRisk',zh:'churnRisk',r:11,cls:true,step:2},
  // yours — declared
  {id:'par',type:'role',label:'Parent',zh:'家长',r:14,step:3},
  {id:'pres',type:'value',label:'Presence',zh:'在场',r:12,step:3},
  {id:'alex',type:'person',label:'Alex',zh:'Alex',r:11,step:3}
], e:[
  {from:'user',to:'maya',lbl:'models',step:1,da:'4 5',len:140},
  {from:'user',to:'watch',lbl:'stores',step:2,da:'4 5'},
  {from:'user',to:'ctr',lbl:'optimises',step:2,da:'4 5'},
  {from:'maya',to:'par',lbl:'embodies',step:3,len:120},
  {from:'par',to:'pres',lbl:'guided by',step:3},
  {from:'alex',to:'par',lbl:'shares',step:3}
]};

export const L4_TAGS = { step:4, items:[
  {id:'user',t:'inferred from behaviour',tz:'由行为推断'},
  {id:'maya',t:'declared by you',tz:'由你声明'}
]};

/* ───────────────── the library the lesson screen reads ───────────────── */

export const LESSON_LIB = {
  '01': { steps: LSTEPS, quiz: QUIZ, graph: LES, tags: [{ step: 2, items: LESTAGS }],
          cta: 'build' },
  '02': { steps: L2_STEPS, quiz: L2_QUIZ, graph: L2_GRAPH, tags: [L2_TAGS], cta: 'connect' },
  '03': { steps: L3_STEPS, quiz: L3_QUIZ, graph: L3_GRAPH, tags: [L3_TAGS_CADENCE, L3_TAGS], cta: 'attention' },
  '04': { steps: L4_STEPS, quiz: L4_QUIZ, graph: L4_GRAPH, tags: [L4_TAGS], cta: 'export' }
};
