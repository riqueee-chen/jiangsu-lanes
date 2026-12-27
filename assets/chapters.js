"use strict";
const $=(selector, el=document)=>el.querySelector(selector);
const $$=(selector, el=document)=>Array.from(el.querySelectorAll(selector));
const two=n=>String(n).padStart(2,'0');
const icon=n=>`<svg class="icon" aria-hidden="true"><use href="#${n}"/></svg>`;
const {nodes,plates,photos}=ATLAS;
const nodeById=Object.fromEntries(nodes.map(n=>[n.i,n]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const chapter=[
 {lane:'共学巷',en:'Learning Lane',author:'姚亦能',slug:'gongxue',theme:'校园与社区',range:'长宁路一带至镇宁路',blurb:'校门挨着弄口。放学后，家长靠墙等候，孩子和过路的老人都能从中间直行。',plan:34,pano:7,section:8,short:30,detail:'镇宁路 465 弄',cross:'建筑入口退到檐下，树列旁留出等候区。骑车和步行的人从树列另一侧经过。',featured:['04','08'],lead:'08',list:[34,7,8,30,9,10,11,12]},
 {lane:'睦邻巷',en:'Neighbourhood Lane',author:'舒展',slug:'mulin',theme:'邻里交往',range:'利西路一带至昭化东路',blurb:'托育中心、学校和邻里坊沿巷分布。家长在校门旁的长廊等候，邻居在树下歇脚。',pano:13,section:14,short:31,detail:'昭化东路街角',cross:'沿邻里坊的外梯走上二层露台，花架下有一张邻居共用的长桌。',featured:['11','12'],lead:'12',list:[13,14,31,15,16,17,18]},
 {lane:'创智巷',en:'Innovation Lane',author:'黄成飞',slug:'chuangzhi',theme:'研发与展示',range:'宣化路一带经愚园路至武夷路',blurb:'工作室把样品摆进沿街橱窗。看展的人靠内侧停留，檐下仍可通行。',pano:19,section:20,short:32,detail:'骑楼下的步道',cross:'上层向街道挑出约 3.5 米，檐下通行净高约 2.8 米。',featured:['24','16','19'],lead:'24',list:[19,20,32,21,22,23,24],street:'arcade'},
 {lane:'游艺巷',en:'Arts and Play Lane',author:'陈秋岳',slug:'youyi',theme:'文化与游憩',range:'武定西路至新海小区',blurb:'版画工坊对面，观众坐在台阶上等开场。继续向前，坐在书廊里就能看见滑板场。',pano:25,section:26,short:33,detail:'版画工坊与弄堂剧场',cross:'观众在剧场门前的台阶上等候，巷道中间留给街坊通行。',featured:['28','30'],lead:'28',list:[25,26,33,27,28,29],street:'theatre'}
];
const features={
 '04':{en:'Chess and Reading Hall',copy:'棋桌排在北厅窗边，阅览廊连接南北两厅。坐在廊下，抬头就能看见广场。',plates:[9,10]},
 '08':{en:'Ring Garden',copy:'弧形格栅绕着树池展开。两处开口让行人穿过亭子，走向巷口。',plates:[11,12]},
 '11':{en:'Childcare Centre',copy:'托育中心把入口退到街角的檐下。家长在这里接送孩子，转角仍留给行人。',plates:[15,16]},
 '12':{en:'Reflection Garden',copy:'镜池两侧的石带通向树下长椅。站在巷里，透过花窗也能看见庭中的树影。',plates:[17,18]},
 '16':{en:'Organ Steps',copy:'长座沿街角的红色折板前缘展开。踏步从两段长座之间通向折板前的平台。',plates:[23]},
 '19':{en:'Reading Gallery by the Reflecting Pool',copy:'书架和长桌分列庭院两侧。从廊前走下几级台阶，就到了树下的水池边。',plates:[24]},
 '24':{en:'Research Commons',copy:'从咖啡吧走向共创台，沿途是样机展台。沿街的折返楼梯连接各层工坊和工作室。',plates:[21,22],extra:'hall'},
 '28':{en:'The Reading Bridge and Two Squares',copy:'二层书桥连接食堂和办公楼。行人从树阵与水庭之间穿过，走向两侧广场。',plates:[27,28],extra:'walk'},
 '30':{en:'Reading Gallery and Skatepark',copy:'书廊朝向滑板场，沿廊布置高脚凳。翻书的间隙，抬头就能看见滑手。',plates:[29],extra:'skate'}
};
const movie=[
 {lead:'08',file:'ring',label:'穿过环亭',line:'人行视点沿弧形格栅移向树池。'},
 {lead:'12',file:'pool',label:'沿镜池前行',line:'沿着池边的石带，走向树下的长椅。'},
];
const filmLanes=movie.map(m=>chapter.find(c=>c.lead===m.lead));
const hasFilm=id=>movie.some(m=>m.lead===id);
const otherPhotos={arcade:'创智巷沿街骑楼',theatre:'版画工坊与弄堂剧场',hall:'共研社首层展廊',walk:'书桥下的步行通道',skate:'滑板场的弧形看台',roadmap:'江苏路街道文字路网'};
const gallery=chapter.flatMap(c=>[...(c.street?[c.street]:[]),...c.featured.flatMap(id=>[id,...(features[id].extra?[features[id].extra]:[])])]);
const photoName=id=>nodeById[id]?.t||otherPhotos[id];
const plateKey=n=>'d'+two(n);
const fileImage=(id,small=false)=>id==='roadmap'?'assets/roadmap.webp':`img/${id}${small?'-sm':''}.webp`;
function ruler(el,width,id,limit=117){
 if(!el||!width)return;
 const p=plates[id],per=width/p.m;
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
