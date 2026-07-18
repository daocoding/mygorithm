// mygorithm — static data, ported verbatim from design/Mygorithm.dc.html
// The six CATS entries are the official sample ontologies that ship with
// Microsoft's open-source Ontology Playground (MIT), reproduced for study.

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
  {id:'coffee',domain:'Retail',name:'Fourth Coffee',desc:'A coffee-shop chain: customers, orders, products, stores, suppliers, and the shipments between them.',
   n:[{id:'customer',label:'Customer',desc:'A person who purchases coffee products from our stores',props:{customerId:'string · ID',loyaltyTier:'enum · Bronze→Platinum',joinDate:'date',totalSpend:'decimal · USD'}},
      {id:'order',label:'Order',desc:'A customer purchase transaction at a store',props:{orderId:'string · ID',timestamp:'datetime',total:'decimal · USD',status:'enum · 5 states',paymentMethod:'enum'}},
      {id:'product',label:'Product',desc:'A coffee product or item available for sale',props:{productId:'string · ID',category:'enum · 6 kinds',price:'decimal · USD',origin:'string',isOrganic:'boolean'}},
      {id:'store',label:'Store',desc:'A physical coffee shop location',props:{storeId:'string · ID',city:'string',openDate:'date',capacity:'integer'}},
      {id:'supplier',label:'Supplier',desc:'A coffee bean or goods supplier partner',props:{supplierId:'string · ID',country:'string',certification:'enum · Fair Trade…',rating:'decimal · 1–5'}},
      {id:'shipment',label:'Shipment',desc:'A delivery of goods from supplier to store',props:{shipmentId:'string · ID',dispatchDate:'date',arrivalDate:'date',status:'enum · 3 states',weight:'decimal · kg'}}],
   e:[{from:'customer',to:'order',lbl:'places',card:'1 : N'},{from:'order',to:'product',lbl:'contains',card:'N : N'},{from:'order',to:'store',lbl:'processedAt',card:'N : 1'},{from:'product',to:'supplier',lbl:'sourcedFrom',card:'N : 1'},{from:'shipment',to:'supplier',lbl:'sentBy',card:'N : 1'},{from:'shipment',to:'store',lbl:'deliveredTo',card:'N : 1'},{from:'shipment',to:'product',lbl:'carries',card:'N : N'}]},
  {id:'ecommerce',domain:'E-Commerce',name:'E-Commerce Platform',desc:'Online retail: buyers, products, carts, orders, and reviews.',
   n:[{id:'buyer',label:'Buyer',desc:'Registered customer who makes purchases',props:{buyerId:'string · ID',email:'string',memberSince:'date',loyaltyTier:'string',totalSpent:'decimal · USD'}},
      {id:'product',label:'Product',desc:'Item available for purchase',props:{sku:'string · ID',name:'string',category:'string',price:'decimal · USD',stockQty:'integer'}},
      {id:'cart',label:'Shopping-Cart',desc:'Active shopping session',props:{cartId:'string · ID',createdAt:'datetime',itemCount:'integer',subtotal:'decimal · USD'}},
      {id:'order',label:'Order',desc:'Completed purchase transaction',props:{orderId:'string · ID',orderDate:'datetime',status:'string',total:'decimal · USD',shippingMethod:'string'}},
      {id:'review',label:'Review',desc:'Customer product review and rating',props:{reviewId:'string · ID',rating:'integer',title:'string',verified:'boolean'}}],
   e:[{from:'buyer',to:'cart',lbl:'has_cart',card:'1 : 1'},{from:'cart',to:'product',lbl:'contains',card:'N : N'},{from:'buyer',to:'order',lbl:'places',card:'1 : N'},{from:'order',to:'product',lbl:'includes',card:'N : N'},{from:'buyer',to:'review',lbl:'writes',card:'1 : N'},{from:'review',to:'product',lbl:'reviews',card:'N : 1'}]},
  {id:'healthcare',domain:'Healthcare',name:'Healthcare System',desc:'Patient care: providers, appointments, diagnoses, and prescriptions.',
   n:[{id:'patient',label:'Patient',desc:'Individual receiving medical care',props:{patientId:'string · ID',mrn:'string',dateOfBirth:'date',bloodType:'string',allergies:'string'}},
      {id:'provider',label:'Provider',desc:'Healthcare professional',props:{providerId:'string · ID',specialty:'string',licenseNumber:'string',department:'string'}},
      {id:'appointment',label:'Appointment',desc:'Scheduled patient visit',props:{appointmentId:'string · ID',scheduledTime:'datetime',duration:'integer · minutes',type:'string',status:'string'}},
      {id:'diagnosis',label:'Diagnosis',desc:'Medical condition identified',props:{diagnosisId:'string · ID',icdCode:'string',severity:'string',diagnosedDate:'date'}},
      {id:'prescription',label:'Prescription',desc:'Medication order',props:{rxNumber:'string · ID',medication:'string',dosage:'string',frequency:'string',refillsRemaining:'integer'}}],
   e:[{from:'patient',to:'appointment',lbl:'has_appointment',card:'1 : N'},{from:'provider',to:'appointment',lbl:'sees',card:'1 : N'},{from:'patient',to:'diagnosis',lbl:'diagnosed_with',card:'1 : N'},{from:'provider',to:'diagnosis',lbl:'diagnoses',card:'1 : N'},{from:'diagnosis',to:'prescription',lbl:'treated_by',card:'1 : N'},{from:'provider',to:'prescription',lbl:'prescribes',card:'1 : N'}]},
  {id:'finance',domain:'Finance',name:'Banking & Finance',desc:'Financial services: customers, accounts, transactions, loans, and investments.',
   n:[{id:'customer',label:'Customer',desc:'Bank account holder',props:{customerId:'string · ID',name:'string',creditScore:'integer',riskProfile:'string'}},
      {id:'account',label:'Account',desc:'Financial account',props:{accountNumber:'string · ID',type:'string',balance:'decimal · USD',interestRate:'decimal · %',openDate:'date'}},
      {id:'transaction',label:'Transaction',desc:'Financial transaction',props:{transactionId:'string · ID',amount:'decimal · USD',type:'string',timestamp:'datetime',merchant:'string'}},
      {id:'loan',label:'Loan',desc:'Credit product',props:{loanId:'string · ID',principal:'decimal · USD',apr:'decimal · %',term:'integer · months',status:'string'}},
      {id:'investment',label:'Investment',desc:'Investment holding',props:{holdingId:'string · ID',symbol:'string',shares:'decimal',purchasePrice:'decimal · USD',currentValue:'decimal · USD'}}],
   e:[{from:'customer',to:'account',lbl:'owns',card:'1 : N'},{from:'account',to:'transaction',lbl:'has_transaction',card:'1 : N'},{from:'customer',to:'loan',lbl:'has_loan',card:'1 : N'},{from:'account',to:'loan',lbl:'funds',card:'1 : N'},{from:'customer',to:'investment',lbl:'holds',card:'1 : N'},{from:'account',to:'investment',lbl:'linked_to',card:'1 : N'}]},
  {id:'manufacturing',domain:'Manufacturing',name:'Smart Manufacturing',desc:'A production line: machines, sensors, work orders, parts, and quality checks.',
   n:[{id:'machine',label:'Machine',desc:'Production equipment',props:{machineId:'string · ID',model:'string',location:'string',status:'string',lastMaintenance:'date'}},
      {id:'sensor',label:'Sensor',desc:'IoT monitoring device',props:{sensorId:'string · ID',type:'string',unit:'string',minThreshold:'decimal',maxThreshold:'decimal'}},
      {id:'workorder',label:'Work-Order',desc:'Production job',props:{workOrderId:'string · ID',product:'string',quantity:'integer',priority:'string',dueDate:'date'}},
      {id:'part',label:'Part',desc:'Component or material',props:{partNumber:'string · ID',name:'string',stockLevel:'integer',reorderPoint:'integer',unitCost:'decimal · USD'}},
      {id:'qualitycheck',label:'Quality-Check',desc:'Inspection result',props:{checkId:'string · ID',timestamp:'datetime',passed:'boolean',defectType:'string',inspector:'string'}}],
   e:[{from:'machine',to:'sensor',lbl:'monitored_by',card:'1 : N'},{from:'machine',to:'workorder',lbl:'executes',card:'1 : N'},{from:'workorder',to:'part',lbl:'uses',card:'N : N'},{from:'workorder',to:'qualitycheck',lbl:'inspected_by',card:'1 : N'},{from:'machine',to:'part',lbl:'requires',card:'N : N'}]},
  {id:'university',domain:'Education',name:'University System',desc:'An academic institution: students, professors, courses, departments, and enrollments.',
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

export const LSTEPS = [
  {k:'01 · ENTITIES',t:'Every map starts with things.',b:["Take one ordinary Tuesday and name what's real in it: Maya. Her engineering. A morning run. A stubborn curiosity. A project she wants to ship.","In ontology, each becomes an entity — a thing that exists, distinct enough to be pointed at and talked about."]},
  {k:'02 · CLASSES',t:'Things come in kinds.',b:["Maya is a person. Engineer is a role. The run is a habit; curiosity, a value; Ship v2, a goal.","Sorting entities into classes is the first act of ontology — and, quietly, of self-knowledge."]},
  {k:'03 · PROPERTIES',t:'Every thing carries facts.',b:["The run: 5 km, mornings, four times a week. Ship v2: due October, at risk.","Properties pin entities down — concrete enough to reason about, honest enough to argue with."]},
  {k:'04 · RELATIONSHIPS',t:'Meaning lives between things.',b:["Maya embodies Engineer. The run sustains it. Curiosity guides it. Ship v2 advances it.","Relationships are typed and directional — verbs, not vibes. This is where a pile of facts becomes a map."]},
  {k:'05 · CLASSES VS INSTANCES',t:'The map and the territory.',b:["Role is the general shape; Engineer is one of its kind; Maya's engineering practice is hers alone.","Ontology keeps the universal and the particular apart — so your map can borrow structure without borrowing a life."]},
  {k:'06 · WHY NOW',t:'Every AI keeps a model of you.',b:["Feeds model your attention. Recommenders model your taste. Employers model your output. None of them show you the schema.","Fluency in ontology lets you audit their models — and author your own. The authored one is your mygorithm."]}
];

export const LESSONS = [
  {n:'01',t:'What is an ontology?',d:'Entities, classes, properties, relationships — the whole idea in six short steps.',open:true},
  {n:'02',t:'Verbs, not vibes',d:'Relationship design: direction, cardinality, and naming that means something.'},
  {n:'03',t:'The shape of a day',d:'Modeling time, attention, and routine as first-class citizens.'},
  {n:'04',t:'Design your personal schema',d:'From the seven starter classes to a schema that fits your life.'},
  {n:'05',t:'The models others keep of you',d:'Reading feeds, scores, and profiles as ontologies — critically.'},
  {n:'06',t:'A mygorithm, maintained',d:'Reviews, revisions, and letting your map change as you do.'}
];

export const QUIZ = [
  {q:'In Maya’s map, “Morning run sustains Engineer” is…', opts:['An entity','A typed relationship','A property of Maya','A class'], a:1, ok:'Right. It joins two entities with a directional verb — the load-bearing part of any ontology.', no:'Not quite — it connects two things, which makes it a relationship rather than a thing itself.'},
  {q:'Maya and Engineer relate how?', opts:['Maya is an instance of Person who embodies the role Engineer','They are synonyms','Engineer is one of Maya’s properties','Engineer is Maya’s class'], a:0, ok:'Exactly. Maya is the particular; Engineer is a role she embodies — map and territory kept separate.', no:'Look again at step 05 — Maya is the particular; Engineer is a kind of role she embodies.'}
];

export const MAYA = { n:[
  {id:'maya',type:'you',label:'Maya',r:21,props:{kind:'person',age:'34',city:'Wellington'}},
  {id:'eng',type:'role',label:'Engineer',r:17,props:{since:'2014',context:'work','share of week':'34%'}},
  {id:'parent',type:'role',label:'Parent',r:17,props:{since:'2019',context:'home','share of week':'38%'}},
  {id:'runner',type:'role',label:'Runner',r:14,props:{since:'2021',context:'self'}},
  {id:'mentor',type:'role',label:'Mentor',r:13,props:{since:'2023',context:'community'}},
  {id:'cur',type:'value',label:'Curiosity',r:12,props:{kind:'value',test:'kept when inconvenient'}},
  {id:'craft',type:'value',label:'Craft',r:12,props:{kind:'value'}},
  {id:'pres',type:'value',label:'Presence',r:12,props:{kind:'value',note:'hardest to keep'}},
  {id:'run',type:'habit',label:'Morning run',r:11,props:{cadence:'4×/week',when:'06:30',streak:'11 weeks'}},
  {id:'deep',type:'habit',label:'Deep-work block',r:11,props:{cadence:'daily',when:'09–11'}},
  {id:'rev',type:'habit',label:'Sunday review',r:11,props:{cadence:'weekly',length:'40 min'}},
  {id:'sys',type:'skill',label:'Systems design',r:11,props:{level:'fluent'}},
  {id:'wri',type:'skill',label:'Writing',r:11,props:{level:'developing'}},
  {id:'proto',type:'skill',label:'Prototyping',r:11,props:{level:'fluent'}},
  {id:'alex',type:'person',label:'Alex',r:11,props:{is:'partner'}},
  {id:'sam',type:'person',label:'Sam',r:11,props:{is:'mentee',cadence:'fortnightly'}},
  {id:'team',type:'person',label:'The team',r:11,props:{is:'colleagues',size:'6'}},
  {id:'ship',type:'goal',label:'Ship v2',r:12,props:{due:'October',status:'at risk'}},
  {id:'mara',type:'goal',label:'Marathon PR',r:12,props:{target:'3:45',race:'May'}},
  {id:'ess',type:'goal',label:'12 essays',r:12,props:{progress:'4 of 12'}}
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
  {id:'maya',type:'you',label:'You',r:20},
  {id:'eng',type:'role',label:'Engineer',r:15},{id:'par',type:'role',label:'Parent',r:15},{id:'runr',type:'role',label:'Runner',r:13},
  {id:'cur',type:'value',label:'Curiosity',r:11},{id:'pres',type:'value',label:'Presence',r:11},
  {id:'run',type:'habit',label:'Morning run',r:10},{id:'deep',type:'habit',label:'Deep work',r:10},
  {id:'alex',type:'person',label:'Alex',r:10},{id:'ship',type:'goal',label:'Ship v2',r:11}
], e:[
  {from:'maya',to:'eng',lbl:'embodies',len:125},{from:'maya',to:'par',lbl:'embodies',len:125},{from:'maya',to:'runr',lbl:'embodies',len:125},
  {from:'eng',to:'cur',lbl:'guided by'},{from:'par',to:'pres',lbl:'guided by'},
  {from:'run',to:'runr',lbl:'sustains'},{from:'deep',to:'eng',lbl:'sustains'},
  {from:'alex',to:'par',lbl:'shares'},{from:'ship',to:'eng',lbl:'advances'}
]};

export const LES = { n:[
  {id:'maya',type:'you',label:'Maya',r:19},
  {id:'eng',type:'role',label:'Engineer',r:15},
  {id:'run',type:'habit',label:'Morning run',r:12},
  {id:'cur',type:'value',label:'Curiosity',r:12},
  {id:'ship',type:'goal',label:'Ship v2',r:12},
  {id:'rolec',type:'role',label:'Role — a class',r:15,cls:true,step:4}
], e:[
  {from:'maya',to:'eng',lbl:'embodies',step:3,len:130},
  {from:'run',to:'eng',lbl:'sustains',step:3},
  {from:'eng',to:'cur',lbl:'guided by',step:3},
  {from:'ship',to:'eng',lbl:'advances',step:3},
  {from:'eng',to:'rolec',lbl:'is a',step:4,da:'4 5',len:140}
]};

export const LESTAGS = [ {id:'run',t:'5 km · mornings · 4×/week'}, {id:'ship',t:'due October · at risk'}, {id:'maya',t:'b. 1992 · Wellington'} ];
