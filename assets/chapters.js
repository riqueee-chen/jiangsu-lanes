"use strict";
const $=(selector, el=document)=>el.querySelector(selector);
const $$=(selector, el=document)=>Array.from(el.querySelectorAll(selector));
const two=n=>String(n).padStart(2,'0');
const icon=n=>`<svg class="icon" aria-hidden="true"><use href="#${n}"/></svg>`;
const {nodes,plates,photos}=ATLAS;
const nodeById=Object.fromEntries(nodes.map(n=>[n.i,n]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const chapter=[
 {
  "lane": "共学巷",
  "en": "Learning Lane",
  "author": "姚亦能",
  "slug": "gongxue",
  "theme": "校园与社区",
  "range": "长宁路一带至镇宁路",
  "blurb": "校门挨着弄口。放学后，家长靠墙等候，孩子和过路的老人都能从中间直行。",
  "plan": 34,
  "pano": 7,
  "section": 8,
  "short": 30,
  "detail": "镇宁路 465 弄",
  "cross": "建筑入口退到檐下，树列旁留出等候区。骑车和步行的人从树列另一侧经过。",
  "featured": [
   "01",
   "02",
   "03",
   "04",
   "05",
   "06",
   "YK",
   "07",
   "GS",
   "08",
   "09"
  ],
  "lead": "08",
  "list": [
   34,
   7,
   8,
   30,
   46,
   47,
   48,
   49,
   50,
   51,
   9,
   10,
   93,
   83,
   66,
   52,
   53,
   54,
   55,
   60,
   61,
   62,
   56,
   57,
   58,
   11,
   12,
   63,
   64,
   65
  ]
 },
 {
  "lane": "睦邻巷",
  "en": "Neighbourhood Lane",
  "author": "舒展",
  "slug": "mulin",
  "theme": "邻里交往",
  "range": "利西路一带至昭化东路",
  "blurb": "托育中心、学校和邻里坊沿巷分布。家长在校门旁的长廊等候，邻居在树下歇脚。",
  "pano": 13,
  "section": 14,
  "short": 31,
  "detail": "昭化东路街角",
  "cross": "街角新楼沿墙设有靠背长椅，方便老人和带孩子的家长歇脚。转角处留出视线。",
  "featured": [
   "10",
   "11",
   "12",
   "13",
   "14",
   "15"
  ],
  "lead": "12",
  "list": [
   35,
   13,
   14,
   31,
   67,
   68,
   69,
   70,
   15,
   16,
   94,
   95,
   18,
   17,
   96,
   71,
   72,
   74,
   73,
   75,
   76,
   77,
   78,
   79,
   80,
   81,
   82
  ],
  "plan": 35
 },
 {
  "lane": "创智巷",
  "en": "Innovation Lane",
  "author": "黄成飞",
  "slug": "chuangzhi",
  "theme": "研发与展示",
  "range": "宣化路一带经愚园路至武夷路",
  "blurb": "工作室把样品摆进沿街橱窗。看展的人靠内侧停留，檐下仍可通行。",
  "pano": 19,
  "section": 20,
  "short": 32,
  "detail": "骑楼下的步道",
  "cross": "上层向街道挑出约 3.5 米，檐下通行净高约 2.8 米。",
  "featured": [
   "16",
   "17",
   "18",
   "19",
   "20",
   "21",
   "22",
   "23",
   "24"
  ],
  "lead": "24",
  "list": [
   36,
   19,
   20,
   32,
   23,
   138,
   97,
   98,
   99,
   100,
   24,
   139,
   148,
   101,
   102,
   103,
   104,
   105,
   106,
   107,
   108,
   109,
   110,
   111,
   112,
   113,
   114,
   115,
   116,
   21,
   22,
   140,
   141
  ],
  "street": "arcade",
  "plan": 36
 },
 {
  "lane": "游艺巷",
  "en": "Arts and Play Lane",
  "author": "陈秋岳",
  "slug": "youyi",
  "theme": "文化与游憩",
  "range": "武定西路至新海小区",
  "blurb": "版画工坊对面，观众坐在台阶上等开场。继续向前，坐在书廊里就能看见滑板场。",
  "pano": 25,
  "section": 26,
  "short": 33,
  "detail": "版画工坊与弄堂剧场",
  "cross": "观众在剧场门前的台阶上等候，巷道中间留给街坊通行。",
  "featured": [
   "25",
   "26",
   "27",
   "28",
   "29",
   "30",
   "31",
   "32",
   "33"
  ],
  "lead": "28",
  "list": [
   37,
   25,
   26,
   33,
   117,
   118,
   119,
   120,
   121,
   122,
   146,
   123,
   124,
   27,
   28,
   142,
   125,
   126,
   127,
   128,
   29,
   144,
   143,
   129,
   130,
   147,
   131,
   132,
   133,
   135,
   134,
   136,
   137
  ],
  "street": "theatre",
  "plan": 37
 }
];
const features={
 "01": {
  "en": "Lawn Amphitheatre",
  "copy": "弧形看台顺着草坪边缘展开。看台前的扇形亭向草坪敞开。",
  "plates": [
   46,
   47
  ]
 },
 "02": {
  "en": "Adventure Playground",
  "copy": "滑梯和攀爬网共用一座高台，旁边的秋千和廊架沿三角形场地的边缘布置。",
  "plates": [
   48,
   49
  ]
 },
 "03": {
  "en": "Trellis Square",
  "copy": "花架和长凳沿广场一侧布置，北侧正对弈读堂的南厅。",
  "plates": [
   50,
   51
  ]
 },
 "04": {
  "en": "Chess and Reading Hall",
  "copy": "北厅的棋桌靠窗排开，南厅面向花荫台。阅览廊沿内院连接两厅。",
  "plates": [
   9,
   10,
   93
  ]
 },
 "05": {
  "en": "Triangle Tree Court",
  "copy": "听水台西侧，长凳沿巷边的树荫布置。中间的步道直通广场。",
  "plates": [
   83,
   66
  ]
 },
 "06": {
  "en": "Ripple Plaza",
  "copy": "水台从中心向外逐级降低，树下的长凳朝向水面。",
  "plates": [
   52,
   53
  ]
 },
 "YK": {
  "en": "Metro Plaza",
  "copy": "地铁口外，长凳穿插在树阵之间。隔着广场，能看见树下庭的低檐。",
  "plates": [
   54,
   55
  ]
 },
 "07": {
  "en": "Courtyard Café",
  "copy": "咖啡厅的低檐围着庭中大树折转。推拉扇一开，吧台就和外廊相连。",
  "plates": [
   60,
   61,
   62
  ]
 },
 "GS": {
  "en": "Spectator Gallery",
  "copy": "扇形铺装从球场一侧向外展开，树池之间的折线长凳正对球场。",
  "plates": [
   56,
   57,
   58
  ]
 },
 "08": {
  "en": "Ring Garden",
  "copy": "两段弧形格栅围着树池，行人可以从两处开口穿过环亭。",
  "plates": [
   11,
   12
  ]
 },
 "09": {
  "en": "Bridge Hall",
  "copy": "二层连桥接通南北两翼，桥下留出一条从街道走进环亭园的通道。",
  "plates": [
   63,
   64,
   65
  ]
 },
 "10": {
  "en": "Senior Care Courtyard",
  "copy": "首层沿街退进，长椅设在檐下。走进楼里，房间和走廊围着一座植树的内院。",
  "plates": [
   67,
   68,
   69,
   70
  ]
 },
 "11": {
  "en": "Childcare Centre",
  "copy": "托育中心的入口退到转角檐下，家长在这里接送孩子。穿过首层，后院的游戏环道绕树展开。",
  "plates": [
   15,
   16,
   94
  ]
 },
 "12": {
  "en": "Reflection Garden",
  "copy": "镜池两侧的石带通向树下长椅。隔着院墙的花窗，巷里也能看见庭中的树影。",
  "plates": [
   95,
   18,
   17,
   96
  ]
 },
 "13": {
  "en": "Office Courtyard",
  "copy": "楼间广场中央留出空地，回形石带两侧的树池旁设有长凳和围桌交谈的座位。",
  "plates": [
   71,
   72,
   74,
   73
  ]
 },
 "14": {
  "en": "School Arcade",
  "copy": "校门旁的等候廊紧挨门卫，长凳沿墙布置。二层活动室从屋顶的天窗采光。",
  "plates": [
   75,
   76,
   77,
   78
  ]
 },
 "15": {
  "en": "Community Centre",
  "copy": "共享大厅向后广场敞开，台阶沿门廊展开。沿广场一侧的外梯可以走上二层花园。",
  "plates": [
   79,
   80,
   81,
   82
  ]
 },
 "16": {
  "en": "Organ Steps",
  "copy": "街角的红色折板高低起伏，长座沿折板前缘排开。中间几级踏步通向台上。",
  "plates": [
   23,
   138
  ]
 },
 "17": {
  "en": "Prism Pavilion and Court",
  "copy": "红色折板从两端撑起亭顶，顶部留出一道三角形开口，行人可以从亭下穿过。",
  "plates": [
   97,
   98
  ]
 },
 "18": {
  "en": "Canopy Lawn",
  "copy": "细柱托起起伏的白色顶棚，檐下长椅朝向草坪。隔着草坪能望见老宅。",
  "plates": [
   99,
   100
  ]
 },
 "19": {
  "en": "Reading Gallery by the Reflecting Pool",
  "copy": "书架和长桌沿庭院相邻的两边布置。从廊前走下台阶，就到树下的镜池边。",
  "plates": [
   24,
   139,
   148
  ]
 },
 "20": {
  "en": "Exhibition Hall",
  "copy": "两间展廊夹着一条穿街步道，向南通到圆形路演场。沿广场的橙色宽阶可以走上二层。",
  "plates": [
   101,
   102,
   103,
   104
  ]
 },
 "21": {
  "en": "Three Folds Café",
  "copy": "吧台沿街延伸到外带窗，顾客可以停在折檐下取餐。另一侧的窗边座席朝向树院。",
  "plates": [
   105,
   106,
   107,
   108
  ]
 },
 "22": {
  "en": "Long Eaves Lane",
  "copy": "二层裙房连起七栋住宅。沿首层骑楼往前走，店铺和内院入口交替出现。",
  "plates": [
   109,
   110,
   111,
   112
  ]
 },
 "23": {
  "en": "Stacked Lanes",
  "copy": "三座连廊在三层串起四栋楼。地面的书吧、工坊和市集朝向庭院，行人从桥下穿行。",
  "plates": [
   113,
   114,
   115,
   116
  ]
 },
 "24": {
  "en": "Research Commons",
  "copy": "咖啡吧和共创台分处首层两端，样机展台沿通道排开。沿街长梯逐层折返，通向屋顶花园。",
  "plates": [
   21,
   22,
   140,
   141
  ],
  "extra": "hall"
 },
 "25": {
  "en": "Tea House",
  "copy": "从武定西路走进绿径，长廊绕过茶座通向院子。天光从折板屋顶的长窗落进茶室。",
  "plates": [
   117,
   118,
   119,
   120
  ],
  "exploded": 120
 },
 "26": {
  "en": "Print Workshop",
  "copy": "工坊的拱顶下排着印台，印好的作品挂到廊下，隔着弄堂正对剧场。",
  "plates": [
   121,
   122,
   146
  ],
  "exploded": 146
 },
 "27": {
  "en": "Lane Theatre",
  "copy": "剧场的坐阶面向对街的版画工坊。观众在台阶上等开场，弄堂中间仍能通行。",
  "plates": [
   123,
   124,
   146
  ],
  "exploded": 146
 },
 "28": {
  "en": "The Reading Bridge and Two Squares",
  "copy": "二层书桥连接食堂和办公楼。桥下的通道从树阵和水庭之间穿过，连起两座广场。",
  "plates": [
   27,
   28,
   142
  ],
  "extra": "walk",
  "exploded": 142
 },
 "29": {
  "en": "Chess Pavilion and Square",
  "copy": "木柱托起棋亭的桁架和金属屋面。坐在亭里，隔着广场可以看见乐村 50 号老宅。",
  "plates": [
   125,
   126,
   127,
   128
  ],
  "exploded": 128
 },
 "30": {
  "en": "Reading Gallery and Skatepark",
  "copy": "弧形看台沿滑板碗池一侧展开。坐在书廊里，抬头就能看见滑手。",
  "plates": [
   29,
   144,
   143
  ],
  "extra": "skate",
  "exploded": 143
 },
 "31": {
  "en": "Lane 749 Bakery",
  "copy": "面包房的取货窗开向弄口转角，屋顶天窗把光线引入挑空的工场。",
  "plates": [
   129,
   130,
   147
  ],
  "exploded": 147
 },
 "32": {
  "en": "Lane 749 Residency",
  "copy": "公寓与面包房隔弄相望，首层书厅向街道开放，屋顶留出种植池。",
  "plates": [
   131,
   132,
   147
  ],
  "exploded": 147
 },
 "33": {
  "en": "Xinhai Housing",
  "copy": "三座院子彼此相通，首层书廊向街坊开放。住户沿外廊回到各自家中。",
  "plates": [
   133,
   135,
   134,
   136,
   137
  ],
  "exploded": 137
 }
};
const movie=[
 {lead:'08',file:'ring',label:'穿过环亭',line:'人行视点沿弧形格栅移向树池。'},
 {lead:'12',file:'pool',label:'沿镜池前行',line:'沿着池边的石带，走向树下的长椅。'},
];
const filmLanes=movie.map(m=>chapter.find(c=>c.lead===m.lead));
const hasFilm=id=>movie.some(m=>m.lead===id);
const otherPhotos={arcade:'创智巷沿街骑楼',theatre:'版画工坊与弄堂剧场',hall:'共研社首层展廊',walk:'书桥下的步行通道',skate:'滑板场的弧形看台',roadmap:'江苏路街道文字路网'};
const mark=id=>nodeById[id]?.code||id;
const gallery=chapter.flatMap(c=>[...(c.street?[c.street]:[]),...c.featured.flatMap(id=>[id,...(features[id].extra?[features[id].extra]:[])])]).filter(id=>photos[id]);
const photoName=id=>nodeById[id]?.t||otherPhotos[id];
const plateKey=n=>'d'+two(n);
const fileImage=(id,small=false)=>id==='roadmap'?'assets/roadmap.webp':`img/${id}${small?'-sm':''}.webp`+(id==='08'&&location.protocol!=='file:'?'?v='+(small?'c7a2bd738d':'d0ebe4932a'):'');
function ruler(el,width,id,limit=117){
 if(!el||!width)return;
 const p=plates[id];
 if(!p||!p.m){el.textContent='';return;}
 const per=width/p.m;
 // Measure the actual label in this caption. Portrait and projector views
 // use different type sizes even if their narrower sides are identical.
 if(!el.firstElementChild)el.innerHTML='<span class="measure"></span>';
 const holder=el.firstElementChild;
 const size=parseFloat(getComputedStyle(holder).fontSize)||13;
 const target=Math.max(limit,Math.min(width*.68,size*9.25));
 const raw=target/per,base=10**Math.floor(Math.log10(raw));
 const m=Number(([10,5,4,2,1].find(n=>n*base<=raw+.00001)*base).toPrecision(5));
 const n=+(m*per).toFixed(4);
 if(holder.dataset.metres!==String(m)||holder.dataset.drawing!==id){
  holder.dataset.metres=m;
  holder.dataset.drawing=id;
  holder.setAttribute('aria-label',`${p.axis} 比例尺 ${m} 米`);
  holder.innerHTML=`${p.axis?`<small>${p.axis}</small>`:''}<span class="scale-rule"><span>0</span><span>${m/2}</span><span>${m} m</span></span>`;
 }
 const rule=holder.lastElementChild;
 rule.style.width=n+'px';
 rule.children[1].hidden=n<size*(3.95+String(m).length*1.26+String(m/2).length*.64);

}

/* With the full neighbourhood visible use the spaced print labels.
   As the map grows, let each centre return continuously to the site. */
function placePins(layer,width,diameter=Math.min(32,width*.0334)){
 const k=Math.max(0,Math.min(1,(.0335-diameter/width)/(.0335-.01285)));
 if(layer.dataset.mix===String(k))return;
 layer.dataset.mix=String(k);
 $$('[data-pin]',layer).forEach(b=>{
  const a=nodeById[b.dataset.pin];
  b.style.left=100*(a.x+k*(a.mx-a.x))+'%';
  b.style.top=100*(a.y+k*(a.my-a.y))+'%';
 });
}

const drawingOrder=()=>[...new Set(SEQUENCE.flatMap(s=>s.plates))];
const sheetNumber=key=>two(drawingOrder().indexOf(key)+1);

/* Retain the registered centres. If a projected label collides on a small
   screen, separate the two printed marks along the line between them. */
function layOutStreet(layer,chart,width,ratio){
 const marks=$$('.street-pin',layer);
 if(!width||!marks.length)return;
 const height=width/ratio;
 const diameter=marks[0].offsetWidth;
 const pts=chart.pins.map(p=>[(p.px??p.x)*width, height/2+((p.py??p.y)-.5)*chart.h/chart.w*width]);
 const sep=diameter+Math.min(2,diameter*.10);
 for(let n=0; n<14; n++){
  let changed=false;
  for(let i=0;i<pts.length;i++){
   for(let j=i+1;j<pts.length;j++){
    const a=pts[i],b=pts[j],dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy);
    if(!dist||dist>=sep-.01)continue;
    const t=(sep-dist)/dist/2;
    a[0]-=dx*t;a[1]-=dy*t;b[0]+=dx*t;b[1]+=dy*t;changed=true;
   }
  }
  if(!changed)break;
 }
 marks.forEach((b,i)=>{
  b.style.left=(pts[i][0]/width*100).toFixed(4)+'%';
  b.style.top=(pts[i][1]/height*100).toFixed(4)+'%';
 });
}
