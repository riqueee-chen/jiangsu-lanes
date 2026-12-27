"use strict";
/* One set of source plates for the printed index, mapped nodes and book chapters. */
const $=(selector, el=document)=>el.querySelector(selector);
const $$=(selector, el=document)=>Array.from(el.querySelectorAll(selector));
const two=n=>String(n).padStart(2,'0');
const icon=n=>`<svg class="icon" aria-hidden="true"><use href="#${n}"/></svg>`;
const {nodes,plates,photos}=ATLAS;
const nodeById=Object.fromEntries(nodes.map(n=>[n.i,n]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const chapter=[
 {lane:'共学巷',en:'Learning Lane',author:'姚亦能',slug:'gongxue',theme:'校园与社区',range:'长宁路一带至镇宁路',blurb:'校门挨着弄口。放学后，家长靠墙等候，孩子和过路的老人都能从中间直行。',pano:7,section:8,short:30,detail:'镇宁路 465 弄',cross:'建筑入口退到檐下，树列旁留出等候区。骑车和步行的人从树列另一侧经过。',featured:['04','08'],lead:'08',list:[7,8,30,9,10,11,12]},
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
function photoButton(id) {
 const [w,h]=photos[id],t=photoName(id);
 return `<button type="button" class="photo-open" data-photo="${id}" aria-label="放大${t}"><img loading="lazy" decoding="async" width="${w}" height="${h}" alt="${t}" src="${fileImage(id)}" srcset="${fileImage(id,true)} 960w, ${fileImage(id)} ${w}w" sizes="(max-width: 760px) 96vw, 65vw"><span>${icon('expand')}</span></button>`;
}
function plateButton(id,label){
 const c=typeof id==='number'?plateKey(id):id;
 return `<button class="plain text-btn" data-plate="${c}">${icon('lens')}${label||plates[c].t}</button>`;
}
function panel(id,caption=true){
 const c=plateKey(id),q=plates[c];
 return `<figure class="drawing-plate">
   <button class="plate-image" data-plate="${c}" aria-label="放大${q.t}"><img loading="lazy" decoding="async" src="drawings/${c}.webp" width="${q.w}" height="${q.h}" alt="${q.t}"><i>${icon('expand')}</i></button>
   <figcaption>${caption?`<span>${q.t}</span>`:''}<div data-ruler="${c}"></div></figcaption>
  </figure>`;
}
function streetFigure(n) {
 const key=plateKey(n),q=plates[key];
 const pins=q.pins.map(({i,x,y})=>{
    const h=427/960,t=((y-.5)*q.h/q.w/h+.5)*100;
    const title=i+' '+nodeById[i].t;
    return `<a class="street-pin" data-lane="${nodeById[i].l}" href="#node-${i}" aria-label="查看${title}" title="${title}" style="left:${x*100}%;top:${t}%"><span>${i}</span></a>`;
 }).join('');
 return `<figure class="drawing-plate">
   <div class="street-viewport">
    <button class="plate-image" data-plate="${key}" type="button" aria-label="放大${q.t}">
     <img loading="lazy" decoding="async" width="${q.w}" height="${q.h}" alt="${q.t}" src="drawings/${key}-wide.webp" srcset="drawings/${key}-sm.webp 675w, drawings/${key}-wide.webp 1680w, drawings/${key}.webp ${q.w}w" sizes="(min-width: 1800px) 1710px, 95vw">
     <i>${icon('expand')}</i>
    </button>${pins}
   </div>
   <figcaption><span>${q.t}</span><div data-ruler="${key}"></div></figcaption>
 </figure>`;
}
/* The bar measures against the full uncropped image. At high magnification a shorter round distance keeps all marks visible. */
function ruler(el,width,id,limit=117){
 if(!el||!width)return;
 const p=plates[id], per=width/p.m, raw=limit/per;
 const base=Math.pow(10,Math.floor(Math.log10(raw)));
 const m=Number(([10,5,4,2,1].find(n=>n*base<=raw+.00001)*base).toPrecision(5));
 const n=+(m*per).toFixed(4);
 // Hide only the midpoint numeral when the two labels would nearly touch.
 const sparse=n<Math.max(46,8*(String(m/2).length+String(m).length)+27);
 el.innerHTML=`<span class="measure" data-metres="${m}" aria-label="${p.axis} 比例尺 ${m} 米">${p.axis?`<small>${p.axis}</small>`:''}<span class="scale-rule" style="width:${n}px"><span>0</span><span${sparse?' hidden':''}>${m/2}</span><span>${m} m</span></span></span>`;
}
function drawRulers(){
 const map=$('#location-map');
 ruler($('#master-ruler'),map.clientWidth,'d06',125);
 $$('[data-ruler]').forEach(el=>{
  const width=el.closest('figure').querySelector('img').getBoundingClientRect().width;
  ruler(el,width,el.dataset.ruler,Math.min(width*.26,117));
 });
}
const mast=$('#mast'),toggle=$('#menu-toggle'),directory=$('#directory');
$('#directory-lanes').innerHTML=chapter.map((c,j)=>`<div class="menu-lane" data-lane="${j}">
 <a class="menu-chapter" href="#${c.slug}">${c.lane}<span>${c.author}</span></a>
 <div>${c.featured.map(id=>`<a href="#node-${id}">${nodeById[id].t}</a>`).join('')}</div>
</div>`).join('');
function closeMenu(){if(directory.open)directory.close()}
toggle.onclick=()=>{
 if(directory.open){closeMenu();return;}
 player.pause();intro.pause();
 toggle.setAttribute('aria-expanded','true');
 document.documentElement.classList.add('menu-open');
 directory.showModal();
};
$('#close-menu').onclick=closeMenu;
directory.addEventListener('click',e=>{if(!e.target.closest('a,button'))closeMenu()});
directory.addEventListener('close',()=>{
 document.documentElement.classList.remove('menu-open');
 toggle.setAttribute('aria-expanded','false');
});
let scene=0,selected='08',lane=0,planTab=0,activeFilm=0,filter=0,autoNext=false;
const areaLinks=['home','plan','lanes','cinema','sheets'];
const intro=$('#overture'),introToggle=$('#intro-control');
let firstPlay=false,coverInView=false,openingSequence=true;
function curtain(enabled){
 intro.classList.toggle('running',enabled);introToggle.hidden=!enabled;
}
function introState(playing){
 introToggle.setAttribute('aria-label',playing?'暂停封面动画':'继续播放封面动画');
 $('use',introToggle).setAttribute('href',playing?'#pause':'#play');
}
function canPreview(){
 return coverInView&&!reduce.matches&&!navigator.connection?.saveData&&!directory.open&&!$('#viewer').open&&!document.hidden;
}
function playCover(){
 const m=movie.find(v=>v.lead===chapter[scene].lead);
 if(!m||!canPreview())return;
 const url='films/'+m.file+'.mp4';
 if(intro.getAttribute('src')!==url)intro.src=url;
 else intro.currentTime=0;
 intro.muted=true;
 intro.play().catch(err=>{if(err.name!=='AbortError')curtain(false)});
}
intro.addEventListener('playing',()=>{
 if(canPreview()&&hasFilm(chapter[scene].lead)){
  curtain(true);introState(true);
 }else intro.pause();
});
intro.addEventListener('pause',()=>introState(false));
intro.addEventListener('ended',()=>{
 curtain(false);
 if(scene===0&&openingSequence&&canPreview()){
  openingSequence=false;showCover(1);
 }
});
intro.addEventListener('error',()=>curtain(false));
introToggle.onclick=()=>{
 openingSequence=false;
 if(intro.paused)intro.play().catch(()=>curtain(false));else intro.pause();
};
function showCover(i){
 scene=(i+chapter.length)%chapter.length;
 const c=chapter[scene],id=c.lead;
 intro.pause();curtain(false);
 if(firstPlay)openingSequence=false;
 const img=$('#cover-photo');
 if(img.getAttribute('src')!==fileImage(id)){
   img.srcset=`${fileImage(id,true)} 960w, ${fileImage(id)} ${photos[id][0]}w`;
   img.src=fileImage(id); [img.width,img.height]=photos[id]; img.removeAttribute('style');
   img.alt=nodeById[id].t+'，'+features[id].copy;
   if(!reduce.matches)img.animate([{opacity:.52},{opacity:1}],{duration:440,easing:'ease-out'});
 }
 $('#cover-gallery').dataset.lane=scene;
 $('#cover-open').dataset.photo=id;
 $('#cover-open').setAttribute('aria-label','放大'+nodeById[id].t+'人视图');
 $('#cover-play').hidden=!hasFilm(id);
 if(hasFilm(id))$('#cover-play').href='#film-'+id;
 else $('#cover-play').removeAttribute('href');
 $('#scene-credit').innerHTML=`<a href="#node-${id}">${nodeById[id].t}${icon('page-open')}</a><a href="#${c.slug}">${c.lane}　${c.author}</a>`;
 $('#count').textContent=(scene+1)+' / '+chapter.length;
 if(firstPlay)playCover();
}
new IntersectionObserver(entries=>{
 const change=entries[entries.length-1];
 coverInView=change.intersectionRatio>.45;
 if(!coverInView){intro.pause();curtain(false);if(firstPlay)openingSequence=false;return}
 if(firstPlay||!canPreview())return;
 firstPlay=true;playCover();
},{threshold:[0,.45,.7]}).observe($('#home'));
document.addEventListener('visibilitychange',()=>{if(document.hidden){intro.pause();player.pause()}});
$('#cover-prev').onclick=()=>showCover(scene-1);
$('#cover-next').onclick=()=>showCover(scene+1);
document.addEventListener('keydown', e=>{
 if(!coverInView||directory.open||$('#viewer').open||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();showCover(scene+(e.key==='ArrowRight'?1:-1));}
});
let startPoint,swiped=false;
$('#cover-open').addEventListener('touchstart',e=>{startPoint=e.touches[0];swiped=false},{passive:true});
$('#cover-open').addEventListener('touchend',e=>{
 if(!startPoint)return;
 const dx=e.changedTouches[0].clientX-startPoint.clientX,dy=e.changedTouches[0].clientY-startPoint.clientY;
 if(Math.abs(dx)>42&&Math.abs(dy)<Math.abs(dx)*.68){swiped=true;showCover(scene+(dx<0?1:-1));setTimeout(()=>swiped=false,350)}
 startPoint=null;
},{passive:true});
showCover(0);
function markers(){
 return nodes.map(n=>`<button class="marker" type="button" data-lane="${n.l}" data-pin="${n.i}" style="left:${n.x*100}%;top:${n.y*100}%" title="${n.i} ${n.t}" aria-label="${n.i} ${n.t}" aria-pressed="${selected===n.i}"><span>${n.i}</span></button>`).join('');
}
$('.markers').innerHTML=markers();
$('.map-labels').innerHTML=[['江苏路',34,10],['愚园路',89,36],['共学巷',87,19],['睦邻巷',13,81],['创智巷',35,87],['游艺巷',56,8]].map(([t,x,y],i)=>`<span data-lane="${i-2}" style="left:${x}%;top:${y}%">${t}</span>`).join('');
$('#map-tabs').innerHTML=chapter.map((c,j)=>`<button data-lane="${j}" data-group="${j}" aria-pressed="false"><i></i>${c.lane}</button>`).join('');
function selectPin(id){
 const n=nodeById[id];if(!n)return;
 selected=id;const c=chapter[n.l], feature=features[id];
 $$('.marker').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.pin===id));b.classList.toggle('muted',+b.dataset.lane!==n.l)});
 $$('#map-tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',String(n.l===j)));
 const list=nodes.filter(v=>v.l===n.l);
 const key=$('#map-key');
 key.dataset.lane=n.l;
 if(key.dataset.group!==String(n.l)){
   key.dataset.group=n.l;
   key.innerHTML=list.map(v=>`<button data-key="${v.i}" aria-pressed="false"><span>${v.i}</span>${v.t}</button>`).join('');
 }
 $$('button',key).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===id)));
 const dest=`<span><b>${id}</b>${n.t}</span><a href="#${feature?'node-'+id:c.slug}">${feature?'查看节点':'查看'+c.lane}</a>`;
 $('#destination').dataset.lane=n.l;$('#destination').innerHTML=dest;
 $('#viewer-map-choice').dataset.lane=n.l;$('#viewer-map-choice').innerHTML=dest;
}
selectPin(selected);
$('#map-tabs').onclick=e=>{const b=e.target.closest('button');if(b)selectPin(chapter[+b.dataset.group].lead)};
$('#map-key').onclick=e=>{const b=e.target.closest('[data-key]');if(b)selectPin(b.dataset.key)};
$('.markers').onclick=e=>{const b=e.target.closest('[data-pin]');if(b)selectPin(b.dataset.pin)};
const contexts=[
 {title:'街道区位',ids:[1],caption:'江苏路街道的设计范围约 1.50 平方公里，27 个地块的净面积合计 134.16 公顷。江苏路和愚园路穿过街区。'},
 {title:'更新前后',ids:[2,3],caption:'黑色标出本次更新涉及的建筑。改造保留成片里弄，沿街增设研发场所、便民店铺和照护设施。'},
 {title:'沿街节点',ids:[4,5],caption:'市三女中的门房设借阅窗和展示窗。愚园路街角的花池顺着路缘转弯，行人可从花池之间走向路口。'},
 {title:'四巷横剖面',ids:[30,31,32,33],caption:'在同一比例下比较四处街道。图中尺寸为剖切处两侧建筑首层外墙的间距。'}
];
$('#context-nav').innerHTML=contexts.map((d,j)=>`<button data-context="${j}">${d.title}</button>`).join('');
function contextTab(i){
 planTab=i;const q=contexts[i];
 $$('#context-nav button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('#context').innerHTML=`<p>${q.caption}</p><div class="group-views" data-cols="${q.ids.length}">${q.ids.map(v=>panel(v)).join('')}</div>`;
 drawRulers();
}
$('#context-nav').onclick=e=>{const b=e.target.closest('button');if(b)contextTab(+b.dataset.context)};
contextTab(1);
$('#lane-pickers').innerHTML=chapter.map((c,j)=>`<a href="#${c.slug}" data-lane="${j}"><i></i><b>${c.lane}</b><span>${c.author}</span></a>`).join('');
function nodePart(id){
 const f=features[id],n=nodeById[id],c=chapter[n.l];
 return `<article id="node-${id}" class="node">
   <div class="node-img">${photoButton(id)}</div>
   <div class="node-info">
      <h4><span class="ink-num">${id}</span>${n.t}</h4>
      <span lang="en">${f.en}</span>
      <p>${f.copy}</p>
      <div class="node-tools">${f.plates.map(i=>plateButton(i,plates[plateKey(i)].t.replace(n.t,'').trim()||'平面')).join('')}
      ${f.extra?`<button class="plain text-btn" data-photo="${f.extra}">${icon('lens')}${photoName(f.extra)}</button>`:''}
      ${hasFilm(id)?`<a class="plain text-btn" href="#film-${id}">${icon('play')}空间短片</a>`:''}</div>
   </div>
 </article>`;
}
function streetTab(j){
 const c=chapter[lane];
 $$('#street-menu button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
 const dest=$('#street-content');
 dest.className=j===0?'panorama':'cross-view';
 if(j===0){
  dest.innerHTML=streetFigure(c.pano);
 }else{
  dest.innerHTML=`<div><h4>${c.detail}</h4><p>${c.cross}</p>${c.street?photoButton(c.street):''}${plateButton(c.short,'街道横剖面')}</div>${panel(c.section)}`;
 }
 drawRulers();
}
function showLane(i){
 lane=i;const c=chapter[i],core=$('#lane-body');
 $$('#lane-pickers a').forEach((a,j)=>a.setAttribute('aria-current',i===j?'true':'false'));
 core.dataset.lane=i;
 core.innerHTML=`<div class="lane-intro">
   <div><h3>${c.theme}</h3><span>${c.range}</span></div><p>${c.blurb}</p>
   <div class="lane-shortcuts">${c.featured.map(k=>`<a href="#node-${k}"><b>${k}</b>${nodeById[k].t}</a>`).join('')}</div>
   </div>
   <div id="street-menu" class="context-nav" aria-label="街道图"><button>街道斜轴测</button><button>街道剖轴测</button></div>
   <div id="street-content"></div>
   <div class="nodes">${c.featured.map(nodePart).join('')}</div>
   <div class="lane-end"><a href="#plan" class="plain">${icon('pin')}回到总图</a><a href="#${chapter[(lane+1)%4].slug}">下一巷　${chapter[(lane+1)%4].lane}</a></div>`;
 $$('#street-menu button').forEach((b,j)=>b.onclick=()=>streetTab(j));streetTab(0);
}
showLane(0);
const player=$('#film'),playlist=$('#playlist');
playlist.innerHTML=filmLanes.map((c,j)=>`<button data-film="${j}"><span>${two(j+1)}</span><span><strong>${nodeById[c.lead].t}</strong><small>${c.lane} · ${movie[j].label}</small></span>${icon('play')}</button>`).join('');
function playFilm(){
 intro.pause();
 $('#play-status').hidden=true;
 if(player.getAttribute('src')!==player.dataset.media)player.src=player.dataset.media;
 player.controls=true;
 if(player.ended)player.currentTime=0;
 const req=player.play();
 if(req)req.catch(err=>{if(err.name==='AbortError')return;$('.monitor-start').hidden=false; if(err.name!=='NotAllowedError')filmError()});
}
function filmError(){
 $('#play-status').hidden=false;$('#play-status').innerHTML=`<a href="films/${movie[activeFilm].file}.mp4">直接打开 MP4 短片</a>`;
}
function setFilm(j,play=false){
 const m=movie[j],c=filmLanes[j];activeFilm=j;
 const path='films/'+m.file;
 $('#screen-back').style.backgroundImage=`url("${path}.webp")`;
 if(player.dataset.media!==path+'.mp4'){
  player.pause();player.poster=path+'.webp';player.dataset.media=path+'.mp4';player.controls=false;
  if(player.hasAttribute('src')){player.removeAttribute('src');player.load()}
  $('.monitor-start').hidden=false;$('#play-status').hidden=true;
 }
 player.setAttribute('aria-label',nodeById[c.lead].t+'，'+m.line);
 $('#film-text').innerHTML=`<a href="#node-${c.lead}">${c.lead}　${nodeById[c.lead].t}</a><span>${m.line}</span>`;
 $$('button',playlist).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
 if(play)playFilm();
}
$('.monitor-start').onclick=playFilm;
player.addEventListener('play',()=>{intro.pause();$('.monitor-start').hidden=true});
player.addEventListener('error',()=>{if(player.hasAttribute('src'))filmError()});
player.addEventListener('ended',()=>{
 $('.monitor-start').hidden=false;
 if(autoNext&&$('#cinema').getBoundingClientRect().bottom>0&&$('#cinema').getBoundingClientRect().top<innerHeight){const j=(activeFilm+1)%movie.length;filmAddress(j);setFilm(j,true)}
});
$('#sequence').onclick=()=>{
 autoNext=!autoNext;
 $('#sequence').setAttribute('aria-pressed',String(autoNext));
 $('#sequence').textContent=autoNext?'停止连播':'连续播放';
 if(autoNext&&player.paused)playFilm();
};
function filmAddress(j){
  const hash='#film-'+filmLanes[j].lead;
  if(location.hash===hash)return;
  try{history.replaceState(null,'',hash)}catch{location.replace(hash)}
}
$$('button',playlist).forEach((b,j)=>b.onclick=()=>{filmAddress(j);setFilm(j,true)});
setFilm(0);
new IntersectionObserver(entries=>{for(const e of entries)if(!e.isIntersecting&&!player.paused&&!document.fullscreenElement)player.pause()},{threshold:0}).observe(player);
const categories=['街区与街道',...chapter.map(c=>c.lane),'全部图纸'];
const lists=[[1,2,3,4,5,6],...chapter.map(c=>c.list),Object.keys(plates).map(k=>+k.slice(1))];
$('#sheet-filter').innerHTML=categories.map((name,i)=>`<button data-list="${i}">${name}<sup>${lists[i].length}</sup></button>`).join('');
function listPlates(i){
 filter=i;
 $$('#sheet-filter button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('#sheet-list').innerHTML=lists[i].map(k=>{
    const key=plateKey(k),p=plates[key];
    return `<button class="sheet" data-plate="${key}"><div><img loading="lazy" decoding="async" src="drawings/${key}-sm.webp" alt="" width="${p.w}" height="${p.h}">${icon('expand')}</div><span><small>${two(k)}</small>${p.t}</span></button>`;
 }).join('');
}
$('#sheet-filter').onclick=e=>{const b=e.target.closest('button');if(b)listPlates(+b.dataset.list)};
listPlates(0);
$('#authors').innerHTML=chapter.map((c,j)=>`<a data-lane="${j}" href="#${c.slug}"><span>${c.lane}</span>${c.author}</a>`).join('');
function route(fromClick=false){
 const dest=location.hash.slice(1)||'home';
 let target=dest;
 const i=chapter.findIndex(c=>c.slug===dest);
 if(i>=0){showLane(i);selectPin(chapter[i].lead);target='lanes';}
 else if(dest.startsWith('node-')&&features[dest.slice(5)]){
   const id=dest.slice(5);
   if(lane!==nodeById[id].l)showLane(nodeById[id].l);
   selectPin(id);
 }else if(dest.startsWith('film-')){
   const j=filmLanes.findIndex(c=>c.lead===dest.slice(5));
   if(j<0){location.replace(features[dest.slice(5)]?'#node-'+dest.slice(5):'#cinema');return;}
   target='cinema';setFilm(j,fromClick);
 }else if(!areaLinks.includes(dest))return;
 const elem=document.getElementById(target);
 if(elem){
  if(fromClick){
    elem.setAttribute('tabindex','-1');
    elem.focus({preventScroll:true});
  }
  const action=fromClick&&!reduce.matches&&target!=='cinema'&&Math.abs(elem.getBoundingClientRect().top)<2.3*innerHeight?'smooth':'instant';
  elem.scrollIntoView({behavior:action,block:'start'});
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.defaultPrevented)return;
 e.preventDefault();closeMenu();if($('#viewer').open)$('#viewer').close('navigate');
 if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
 route(true);
});
window.addEventListener('hashchange',()=>{closeMenu();if($('#viewer').open)$('#viewer').close('navigate');route()});
if(location.hash)requestAnimationFrame(()=>route(false));
let frame=0;
function scrollSpy(){
 frame=0;let current='';
 const head=mast.getBoundingClientRect().height/2;
 const screen=$('#cinema').getBoundingClientRect();
 mast.classList.toggle('over-image',$('#home').getBoundingClientRect().bottom>head||(screen.top<head&&screen.bottom>head));
 for(const id of areaLinks){if($('#'+id).getBoundingClientRect().top<innerHeight*.33)current=id}
 $$('#menu a').forEach(a=>{if(a.hash==='#'+current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(scrollSpy)},{passive:true});
addEventListener('resize',()=>{drawRulers();scrollSpy()});
addEventListener('pageshow',()=>{scrollSpy();drawRulers()});
scrollSpy();

