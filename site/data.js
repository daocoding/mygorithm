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
  {k:'02 · CLASSES',kz:'02 · 类',t:'Things come in kinds.',tz:'事物各有其类。',
   b:["Maya is a person. Engineer is a role. The run is a habit; curiosity, a value; Ship v2, a goal.","Sorting entities into classes is the first act of ontology — and, quietly, of self-knowledge."],
   bz:['玛雅是人。工程师是角色。晨跑是习惯；好奇是价值观；发布 v2 是目标。','把实体归入类别，是本体论的第一个动作——也悄悄是自我认知的第一个动作。']},
  {k:'03 · PROPERTIES',kz:'03 · 属性',t:'Every thing carries facts.',tz:'每样事物都带着事实。',
   b:["The run: 5 km, mornings, four times a week. Ship v2: due October, at risk.","Properties pin entities down — concrete enough to reason about, honest enough to argue with."],
   bz:['晨跑：5 公里，清晨，每周四次。发布 v2：十月截止，有风险。','属性把实体钉牢——具体到可以推理，诚实到可以争论。']},
  {k:'04 · RELATIONSHIPS',kz:'04 · 关系',t:'Meaning lives between things.',tz:'意义，住在事物之间。',
   b:["Maya embodies Engineer. The run sustains it. Curiosity guides it. Ship v2 advances it.","Relationships are typed and directional — verbs, not vibes. This is where a pile of facts becomes a map."],
   bz:['玛雅担任工程师。晨跑滋养着它。它遵循好奇。发布 v2 推进它。','关系有类型、有方向——是动词，不是氛围。一堆事实，就在这里变成一张地图。']},
  {k:'05 · CLASSES VS INSTANCES',kz:'05 · 类与实例',t:'The map and the territory.',tz:'地图与疆域。',
   b:["Role is the general shape; Engineer is one of its kind; Maya's engineering practice is hers alone.","Ontology keeps the universal and the particular apart — so your map can borrow structure without borrowing a life."],
   bz:['「角色」是普遍的形状；工程师是其中一种；而玛雅的工程实践只属于她自己。','本体论把普遍与特殊分开——你的地图可以借来结构，而不必借来别人的人生。']},
  {k:'06 · WHY NOW',kz:'06 · 为何是现在',t:'Every AI keeps a model of you.',tz:'每个 AI 都留着一个你的模型。',
   b:["Feeds model your attention. Recommenders model your taste. Employers model your output. None of them show you the schema.","Fluency in ontology lets you audit their models — and author your own. The authored one is your mygorithm."],
   bz:['信息流建模你的注意力，推荐系统建模你的品味，雇主建模你的产出——没有一个把模式给你看。','懂得本体，你就能审计它们的模型——并亲手书写你自己的。那个亲手写下的，叫 mygorithm。']}
];

export const LESSONS = [
  {n:'01',t:'What is an ontology?',tz:'什么是本体？',d:'Entities, classes, properties, relationships — the whole idea in six short steps.',dz:'实体、类、属性、关系——整个思想，六小步讲完。',open:true},
  {n:'02',t:'Verbs, not vibes',tz:'动词，不是氛围',d:'Relationship design: direction, cardinality, and naming that means something.',dz:'关系设计：方向、基数，以及有含义的命名。'},
  {n:'03',t:'The shape of a day',tz:'一天的形状',d:'Modeling time, attention, and routine as first-class citizens.',dz:'把时间、注意力与例行当作一等公民来建模。'},
  {n:'04',t:'Design your personal schema',tz:'设计你的个人模式',d:'From the seven starter classes to a schema that fits your life.',dz:'从七个起点类，到一套贴合你生活的模式。'},
  {n:'05',t:'The models others keep of you',tz:'别人留着的你的模型',d:'Reading feeds, scores, and profiles as ontologies — critically.',dz:'把信息流、评分与画像当作本体来批判性地读。'},
  {n:'06',t:'A mygorithm, maintained',tz:'一张持续维护的 mygorithm',d:'Reviews, revisions, and letting your map change as you do.',dz:'复盘、修订，让地图随你一起改变。'}
];

export const QUIZ = [
  {q:'In Maya’s map, “Morning run sustains Engineer” is…', qz:'在玛雅的地图里，「晨跑滋养工程师」是……',
   opts:['An entity','A typed relationship','A property of Maya','A class'],
   optsZh:['一个实体','一条有类型的关系','玛雅的一个属性','一个类'], a:1,
   ok:'Right. It joins two entities with a directional verb — the load-bearing part of any ontology.',
   okZh:'对。它用一个有方向的动词连接两个实体——这是任何本体里承重的部分。',
   no:'Not quite — it connects two things, which makes it a relationship rather than a thing itself.',
   noZh:'不太对——它连接的是两样事物，所以它是关系，而不是事物本身。'},
  {q:'Maya and Engineer relate how?', qz:'玛雅和「工程师」是什么关系？',
   opts:['Maya is an instance of Person who embodies the role Engineer','They are synonyms','Engineer is one of Maya’s properties','Engineer is Maya’s class'],
   optsZh:['玛雅是「人」的一个实例，她担任「工程师」这个角色','它们是同义词','「工程师」是玛雅的一个属性','「工程师」是玛雅所属的类'], a:0,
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
  {id:'rolec',type:'role',label:'Role — a class',zh:'角色——一个类',r:15,cls:true,step:4}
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
