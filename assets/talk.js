"use strict";
/* Static, local-first projection. A page has one speaking point.
   Projector navigation never consumes events belonging to the image reader. */
const deck=SEQUENCE, count=deck.length,root=$('#frame'), indexPanel=$('#outline'), loupe=$('#viewer');
const findPage=test=>1+deck.findIndex(test);
const begins=chapter.map(c=>findPage(s=>s.kind==='chapter'&&s.lane===c.slug));
const masterPage=findPage(s=>s.kind==='master');
const entryFor=id=>nodeById[id]?.p||masterPage;
const detailFor=id=>findPage(s=>s.node===id&&s.kind==='detail');
const chapterOf=s=>chapter.findIndex(c=>s.lane===c.slug);
const groups=[
 {t:'小组设计',a:1,b:begins[0]-1,photo:'roadmap'},
 ...chapter.map((c,i)=>({t:c.lane,a:begins[i],b:(begins[i+1]||count-1)-1,photo:c.lead})),
 {t:'对照与署名',a:count-1,b:count,photo:'network'}
];
const belongs=n=>groups.findIndex(c=>n>=c.a&&n<=c.b);
const groupFor=i=>groups[belongs(i)];
const mainPage={home:1,talk:1,contents:2,context:3,plan:masterPage,lanes:begins[0],cinema:1,authors:count,compare:count-1};
chapter.forEach((c,j)=>{
 mainPage[c.slug]=begins[j];
 for(const [suffix,mode]of [['plan','plan'],['axo','pano'],['cut','cut']]){
  mainPage[c.slug+'-'+suffix]=findPage(s=>s.lane===c.slug&&(mode==='cut'?s.kind==='cut':s.mode===mode));
 }
});
for(const s of deck)if(s.topic)mainPage[s.topic]=s.p;
const colour=['#866312','#9b4637','#345f82','#3e5944'];
let page=0, selected='01', chosenGroup=-1, back=[], pendingTouch=null, mutedClickUntil=0, pageIndex=1;
let introKey=0, filmHold=false, playingBeforeDialog=false, inactive=0;
let panelMode=0, numberBuffer='', numberTimer=0, idleTimer=0, hintTimer=0;
const clipName=id=>movie.find(m=>m.lead===id);
const routePage=hash=>{
 const id=hash.replace(/^#/,'');
 if(id==='sheets'){location.replace('explore.html#sheets');return 1}
 const key=/^(node|detail)-([0-9]{2}|YK|GS)$/i.exec(id);
 if(key&&nodeById[key[2].toUpperCase()])return key[1].toLowerCase()==='detail'?detailFor(key[2].toUpperCase()):entryFor(key[2].toUpperCase());
 if(/^film-(08|12)$/.test(id))return entryFor(id.slice(-2));
 const old=/^p-(\d{2})$/.exec(id);
 if(old&&+old[1]>=6)return Number(old[1])+1;
 const num=/^(?:p-?|slide-?)?(\d{1,3})$/.exec(id);
 return num&&+num[1]>0&&+num[1]<=count?+num[1]:(Object.hasOwn(mainPage,id)?mainPage[id]:1);
};
function setURL(n){
 const frag=n===6?'#route':'#slide-'+two(n);
 if(location.hash===frag||(!location.hash&&n===1))return;
 try{history.replaceState(null,'',frag)}catch{location.hash=frag}
}
function nudge(t){const el=$('#hint');el.textContent=t;el.hidden=false;clearTimeout(hintTimer);hintTimer=setTimeout(()=>el.hidden=true,1800)}
function goButton(page,text,cls=''){return `<button class="${cls}" data-go="${page}">${text}</button>`}
function openPhoto(key,cls=''){
 const t=photoName(key), [w,h]=photos[key]||[1750,1307];
 return `<button class="photo zoomTarget ${cls}" aria-label="放大${t}" data-photo="${key}"><img alt="${t}" draggable="false" width="${w}" height="${h}" src="${fileImage(key)}">${icon('lens')}</button>`;
}
function kick(s){return `<div class="eyebrow">${s}</div>`}
function head(title,extra=''){return `<div class="heading"><h2>${title}</h2>${extra}</div>`}
function plate(id,label,extra=''){
 const q=plates[id],primary=id==='d06',street=!!q.pins;
 return `<figure class="plate ${extra}" data-picture="${id}">
  <div class="well"><div class="drawing">
    <button class="zoomTarget drawButton" data-plate="${id}" aria-label="放大${drawingName(id)}"><img class="drawing-img" draggable="false" src="${plateSrc(id)}" width="${q.w}" height="${q.h}" alt="${drawingName(id)}">${formerDrawing(id)}${icon('lens')}</button>
    ${extra==='exploded'?q.levels.map(([y,text])=>`<span class="axon-level" style="bottom:${100-y}%;--chars:${text.length}">${text}</span>`).join(''):''}
    ${primary?'<div id="master-pins">'+markers()+'</div>':street?q.pins.map(p=>pinButton(p,q)).join(''):''}
  </div></div>
  <figcaption><span>${label===undefined?q.t:label}${formerKey(id)}</span>${q.m?'<div data-ruler="'+id+'"></div>':''}</figcaption>
 </figure>`
}
function pinButton(pin,q){
 const a=nodeById[pin.i],t=mark(a.i)+' '+a.t;
 return `<button data-go="${entryFor(pin.i)}" class="street-pin${q.nativeKey?' native-mark':''}" data-lane="${a.l}" aria-label="查看${t}" title="${t}" style="left:${(pin.px??pin.x)*100}%;top:${(pin.py??pin.y)*100}%">${mark(pin.i)}</button>`
}
function markers(){
 return nodes.map(a=>`<button class="marker" data-lane="${a.l}" data-pin="${a.i}" style="left:${a.x*100}%;top:${a.y*100}%" aria-label="${mark(a.i)} ${a.t}" title="${a.t}" aria-pressed="${a.i===selected}">${mark(a.i)}</button>`).join('')
}
function selectPin(id){
 const a=nodeById[id];if(!a)return;
 selected=id;chosenGroup=a.l;
 const c=chapter[chosenGroup],feat=features[id];
 const links=[...nodes.filter(n=>n.l===a.l)].map(n=>`<button data-key="${n.i}" aria-pressed="${n.i===selected}"><b>${mark(n.i)}</b> ${n.t}</button>`).join('');
 const show='进入节点';
 const aside=$('#map-info');
 if(aside){
   const inside=aside.contains(document.activeElement),changed=aside.dataset.group!==String(chosenGroup);
   if(changed){
    aside.dataset.group=chosenGroup;
    aside.innerHTML=`<div class="map-key">${links}</div><div class="pick"></div>`;
    if(inside)$('[data-key="'+id+'"]',aside)?.focus({preventScroll:true});
   }
   $('.pick',aside).innerHTML=`<span><b>${mark(a.i)}</b>　${a.t}</span>${goButton(entryFor(id),show+' '+icon('page-open'),'action')}`;
   if(feat) $('.pick button',aside).setAttribute('aria-label','查看'+a.t);
   $$('[data-key]',aside).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===id)));
   $('#map-copy').dataset.lane=chosenGroup;
   $$('#map-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.maplane===chosenGroup)));
 }
 $$('[data-pin]').forEach(b=>{
   b.setAttribute('aria-pressed',String(b.dataset.pin===id));
   b.classList.toggle('quiet',chosenGroup>=0&&+b.dataset.lane!==chosenGroup)
 });
 if(loupe.open){
  const pick=$('#viewer-map-choice');
  pick.dataset.lane=chosenGroup;
  pick.innerHTML=goButton(entryFor(id),mark(a.i)+'　'+a.t+' '+icon('page-open'),'action');
 }
}
function fitDrawings(){
 for(const fig of $$('.plate',root)){
  const id=fig.dataset.picture, q=plates[id];
  const well=$('.well',fig),art=$('.drawing',fig);
  if(!well||!art||!q)continue;
  const ratio=fig.classList.contains('lane-strip')&&!q.plan?960/427:q.w/q.h;
  const width=Math.min(well.clientWidth,well.clientHeight*ratio);
  if(width<=0)continue;
  fig.style.setProperty('--actual-width',width+'px');art.style.width=width+'px';art.style.height=width/ratio+'px';
  art.style.setProperty('--pin',Math.min(38,Math.max(16,width*(id==='d25'||id==='d37'?.0188:.0227)))+'px');
  const bar=fig.querySelector('[data-ruler]');
  if(bar)ruler(bar,width,id,Math.min(Math.max(88,innerWidth*.089),width*.38,182));
  if(q.pins)layOutStreet(art,q,width,ratio);
  if(id==='d06'){
   art.style.setProperty('--marker',Math.min(32,width*.0334)+'px');
   placePins($('#master-pins'),width);
  }
 }
}
const fitter=new ResizeObserver(fitDrawings);
function cover(){
 return `<div class="cinema">
   <video id="opening" muted playsinline preload="auto" poster="films/ring.webp" aria-label="环亭园与映邻庭开场短片"></video>
   <div class="wash"></div>
   <div class="cover-head"><div>上海 · 长宁<span lang="en">Jiangsu Road, Shanghai</span></div><a href="explore.html" class="go-browse">自由浏览 ${icon('page-open')}</a></div>
   <div class="cover-copy"><h1>弄堂硅巷<br>旧里新生</h1>
    <p>江苏路街道城市更新设计</p></div>
   <div class="film-picker"><button id="opening-play" aria-label="播放开场短片">${icon('play')}</button>${movie.map((m,j)=>`<button data-reel="${j}"><small>${two(j+1)}</small>${nodeById[m.lead].t}</button>`).join('')}</div>
  </div>`;
}
function contents(){
 return `<div class="split contents-layout">
   <div class="title-map">${openPhoto('roadmap')}</div>
   <div class="chapters">
    ${kick('江苏路街道城市更新设计')}
    <h2>四条巷弄</h2>
    <div class="toc">
     <button data-go="3"><small>03</small><b>街区更新</b><span>小组设计</span>${icon('page-right')}</button>
     <button data-go="6"><small>06</small><b>技术路线</b><span>更新策略</span>${icon('page-right')}</button>
     ${chapter.map((c,j)=>`<button data-lane="${j}" data-go="${begins[j]}"><small>${two(begins[j])}</small><b>${c.lane}</b><span>${c.author}　${c.featured.length} 处</span>${icon('page-right')}</button>`).join('')}
     <button data-go="${count-1}"><small>${two(count-1)}</small><b>街巷对照</b><span>横剖面</span>${icon('page-right')}</button>
    </div>
   </div>
 </div>`
}
function strategySlide(){
 const p=plates.d145;
 const compact=[['存貌','heritage'],['兴业','work'],['通巷','walk'],['安居','care']];
 const buttons=compact.map(([label,id])=>goButton(mainPage[id],label+icon('page-open'))).join('');
 return `<div class="route-layout">
    <div class="route-paper" style="--ratio:${p.w/p.h}">
      <button type="button" class="route-base" data-plate="d145" aria-label="放大技术路线原图"><img src="${plateSrc('d145')}" width="${p.w}" height="${p.h}" alt="技术路线。弄口偶遇创业者，院中仍是老街坊。存貌、兴业、通巷、安居，串联两街四巷。" draggable="false"></button>
      <nav class="route-fields" aria-label="从技术路线跳转">${routeLinks()}</nav>
    </div>
    <div class="route-caption"><span>点击策略或街巷名称，查看对应设计。</span><button class="action" data-plate="d145">${icon('lens')} 放大原图</button></div>
    <nav class="route-compact" aria-label="设计章节">
     <div>${buttons}</div><div>${goButton(findPage(s=>s.kind==='context'),'江苏路')+goButton(findPage(s=>s.kind==='context'),'愚园路')+goButton(masterPage,'街区总平')}</div>
     <div>${chapter.map((c,i)=>goButton(begins[i],c.lane)).join('')}</div>
    </nav>
 </div>`;
}
function locationSlide(){
 return `<div class="split location-layout">
   <div class="copy">
    ${kick('上海市　长宁区')}<h2>江苏路街道</h2>
    <p>街道东邻静安区。学校、商铺与住宅相距不远，院墙却截断了街坊间的小路。</p>
    <dl><div><dt>设计范围</dt><dd>1.50 <small>km²</small></dd></div>
    <div><dt>27 个地块的净面积</dt><dd>134.16 <small>ha</small></dd></div></dl>
   </div>
   ${plate('d01','设计范围 · 深红虚线')}
 </div>`
}
function beforeAfter(){
 return `<div class="page-stack">
  ${head('街区更新前后',`<div class="switch">${['更新前','对照','更新后'].map((t,i)=>`<button data-diff="${i}" aria-pressed="${i===1}">${t}</button>`).join('')}</div>`)}
  <div class="changes">
   <div class="change-figure">
    ${plate('d02','黑色表示更新涉及的建筑','compare-figure')}
   </div>
   <div class="principles">
   ${[['存貌','保留里弄开间，接通总弄与支弄。'],['安居','改造老住宅，增设助餐点与照护设施。'],['兴业','旧楼增设研发空间，沿街保留便民店铺。'],['通巷','接通巷口步道，串联街角绿地。']].map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}
   </div>
  </div>
 </div>`;
}
function comparisonInit(){
 const art=$('.compare-figure .drawing'),base=$('.drawButton',art);
 base.setAttribute('aria-label','放大更新前后的街区图');
 art.insertAdjacentHTML('beforeend',`<img class="changed" alt="更新后的街区形态" src="${plateSrc('d03')}" draggable="false">
  <span class="change-key ck-before">更新前</span><span class="change-key ck-after">更新后</span>
  <div id="handle"><button role="slider" aria-label="拖动比较更新前后" aria-valuemin="0" aria-valuemax="100" aria-valuenow="48">${icon('split')}</button></div>`);
 const handle=$('#handle'),btn=$('button',handle);
 const set=(v,button=-1)=>{
   const n=Math.max(0,Math.min(100,v));art.style.setProperty('--pos',n+'%');
   btn.setAttribute('aria-valuenow',Math.round(n));btn.setAttribute('aria-valuetext','更新前占 '+Math.round(n)+'%');
   art.dataset.side=n===100?'before':n===0?'after':'both';
   base.dataset.plate=n===0?'d03':'d02';
   handle.hidden=n===100||n===0;
   $$('.switch button',root).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(button>=0?button:n===0?2:n===100?0:1))));
 };
 for(const b of $$('.switch button',root))b.onclick=()=>set([100,49,0][+b.dataset.diff],+b.dataset.diff);
 const drag=e=>{const r=art.getBoundingClientRect();set(Math.min(97,Math.max(3,(e.clientX-r.left)*100/r.width)))};
 handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);drag(e);e.preventDefault()};
 handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))drag(e)};
 btn.onkeydown=e=>{
  if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();root.focus({preventScroll:true});return}
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();const step=['ArrowLeft','ArrowDown'].includes(e.key)?-5:5;
  set(Math.min(97,Math.max(3,+btn.getAttribute('aria-valuenow')+step)));
 };
 base.addEventListener('click',e=>{if(e.detail&&art.dataset.side==='both')base.dataset.plate=e.clientX>handle.getBoundingClientRect().left+16?'d03':'d02'});
 set(comparisonPosition);
}
/* Diagrams from the group boards */
function residents(s){
 const units=['万人 / km²','%','%'];
 return `<div class="page-stack population">
  ${head('居住与通勤','<span class="sub">江苏路街道 · 13 个居民区</span>')}
  <div class="pop-grid">${s.plates.map((v,i)=>plate(v,plates[v].t+'　'+units[i])).join('')}</div>
  <div class="findings">
   <p><b>81%</b>在 552 份就业问卷中，超过八成受访者住在街道以外。</p>
   <p><b>9% 至 11%</b>南汪、华山和曹家堰的居民中，约每十人就有一名 12 岁以下的孩子。</p>
   <p><b>33%</b>在西浜，60 岁以上居民约占三分之一。沿路歇脚和就近助餐同样重要。</p>
  </div>
 </div>`;
}
function study(s){
 const kind=s.topic,main=s.plates[0],parts=s.plates.slice(1);
 const accent={heritage:'#984633',care:'#815945',work:'#345f82',walk:'#415a45',axes:'#755f80'}[kind];
 const info=kind==='work'?`<dl class="industry"><div><dt>科创空间</dt><dd>4.78 <i>→</i> 6.09</dd></div><div><dt>首层公共功能</dt><dd>12.47 <i>→</i> 17.65</dd></div><small>改造前后图示面积<br>单位为万平方米</small></dl>`:'';
 const option=kind==='walk'?'<div class="bridge-copy">弄口等候　街角小坐　骑楼檐下　工坊与剧场</div>':'';
 return `<div class="split studies study-${kind}" style="--tone:${accent}">
  <div class="study-copy">
   <div class="study-intro">${kick(s.tag)}<h2>${s.heading}</h2><p>${s.copy}</p></div>
   <div class="study-insets">${parts.map((id,i)=>plate(id,s.labels[i])).join('')}${info}</div>
   ${option}
  </div>
  ${plate(main,plates[main].t,'study-map')}
 </div>`;
}
function context(){
 return `<div class="page-stack">${head('校门前的等候区与街角花园')}
   <div class="duo streets">
    <div class="example"><h3>市三女中 <span>江苏路</span></h3>${plate('d04','门房首层平面')}<p>门房朝向街道开设借阅窗和展示窗，接送等候区设在窗前。</p></div>
    <div class="example"><h3>街角客堂间 <span>愚园路</span></h3>${plate('d05','街角斜轴测')}<p>花池顺着路缘转弯，行人从花池之间走向路口。</p></div>
   </div></div>`
}
function master(){
 return `<div class="split map-layout">
    <div class="copy" id="map-copy">
    ${kick('街区更新总平面')}<h2>四巷与 35 处设计</h2>
    <div id="map-tabs">${chapter.map((c,i)=>`<button data-lane="${i}" data-maplane="${i}">${c.lane}</button>`).join('')}</div>
    <div id="map-info"></div>
   </div>
   ${plate('d06','01 至 33 为总平编号，A、B 为两处补充设计')}
 </div>`
}

function laneCover(c,j){
 return `<div class="split chapter-layout">
   <div class="copy">
    ${kick(`<b>${two(j+1)}</b>　${c.author}`)}
    <h2>${c.lane}</h2><p class="lane-en" lang="en">${c.en}</p>
    <p class="idea">${c.blurb}</p>
    <div class="node-jumps">${c.featured.map(k=>goButton(entryFor(k),`<b>${mark(k)}</b>${nodeById[k].t}`)).join('')}</div>
   </div>
   ${plate(plateKey(c.short),c.theme+' · 街道横剖面')}
 </div>`
}
/* A single visual index for all four lanes */
function strip(s,c){
 const id=s.plates[0],q=plates[id];
 const extra=`<div class="switch">${[['plan','平面'],['pano','斜轴测']].map(([key,name])=>`<button data-go="${findPage(t=>t.kind==='street'&&t.lane===c.slug&&t.mode===key)}" aria-pressed="${s.mode===key}">${name}</button>`).join('')}</div>`;
 return `<div class="page-stack street-layout">
    ${head(q.t,extra)}
    ${plate(id,c.range+(q.north?'　·　← 北':''),'lane-strip')}
    <div class="strip-list">${q.pins.map(a=>goButton(entryFor(a.i),`<b>${mark(a.i)}</b>${nodeById[a.i].t}`)).join('')}</div>
  </div>`;
}
function cut(s,c){
 const photo=s.photos[0];
 return `<div class="split cut-layout ${photo?'with-photo':''}"><div class="copy">
   ${kick(c.lane+' 　街道剖轴测')}<h2>${c.detail}</h2><p>${c.cross}</p>${photo?openPhoto(photo):''}
   </div>${plate(s.plates[0],c.lane+'剖轴测')}</div>`
}
function scene(s,c){
 const id=s.node,f=features[id],vid=clipName(id),alternate=s.photos[1];
 const links=vid?`<button data-film="${vid.file}" class="action" aria-pressed="false">${icon('play')} 播放短片</button>`:alternate?`<button data-alt="${alternate}" class="action" aria-pressed="false">${icon('grid')} ${photoName(alternate)}</button>`:'';
 return `<div class="scene-page scene-${id}">
  <div class="hero">${openPhoto(id)}${vid?`<video id="clip" playsinline muted preload="none" hidden poster="films/${vid.file}.webp" src="films/${vid.file}.mp4" aria-label="${vid.label}"></video>`:''}</div>
  <div class="caption">${districtInset(id)}<h2><b>${mark(id)}</b>${nodeById[id].t}</h2><p>${f.copy}</p>
   <div class="scene-actions">${links}${goButton(s.p+1,'图纸 '+icon('page-right'),'action')}</div>
  </div></div>`;
}
function briefLabel(key,id){
 const t=plates[key].t.replace(nodeById[id].t,'').trim();
 return t.replace('与听水台铺地平面','铺地平面').replace('与听水台斜轴测','街道斜轴测').split('，')[0]||'平面';
}
function tabLabel(key,id){
 const t=briefLabel(key,id);
 if(/折线剖面/.test(t))return '折线剖面';
 if(/A–A/.test(t))return 'A–A 剖面';
 if(/B–B/.test(t))return 'B–B 剖面';
 if(/二层/.test(t))return '二层平面';
 if(/爆炸/.test(t))return t.includes('斜轴测')?'爆炸斜轴测':'爆炸轴测';
 if(/局部/.test(t))return '局部平面';
 return t;
}
// One full-height axon, with independent plan and section controls.
// A shared board keeps both sides of the lane in the axon at either stop.
const orthoChoices=new Map();
function orthoKeys(s){
 const axon=plateKey(features[s.node].exploded);
 const plan=s.plates.filter(k=>k===s.plates[0]||plates[k].role==='plan');
 return {plan,cut:s.plates.filter(k=>!plan.includes(k)&&k!==axon),axon};
}
function orthographic(s,part,keys){
 const active=orthoChoices.get(s.p)?.[part]||keys[0];
 const name=k=>briefLabel(k,s.node).replace('二层标准层平面','二层平面');
 const caption=keys.length===1?name(active):
  `<span class="ortho-tabs" role="group" aria-label="${part==='plan'?'平面':'剖面与立面'}">${keys.map(k=>`<button type="button" aria-pressed="${k===active}" data-ortho="${part}" data-choice="${k}">${name(k)}</button>`).join('')}</span>`;
 return plate(active,caption,'ortho-'+part);
}
function chooseOrtho(part,key){
 const s=deck[page-1],fig=$('.ortho-'+part,root);
 if(!fig||fig.dataset.picture===key)return;
 const keys=orthoKeys(s)[part];
 if(!keys?.includes(key))return;
 const refocus=fig.contains(document.activeElement);
 orthoChoices.set(page,{...orthoChoices.get(page),[part]:key});
 fitter.unobserve($('.well',fig));
 fig.outerHTML=orthographic(s,part,keys);
 fitter.observe($('.ortho-'+part+' .well',root));
 fitDrawings();
 if(refocus)$('[data-choice="'+key+'"]',root)?.focus({preventScroll:true});
}
function cycleOrtho(s,step){
 const {plan,cut}=orthoKeys(s);
 // Alternate only one view per step, even on the housing sheet with two plans.
 const states=plan.flatMap((v,j)=>(j%2?cut.slice().reverse():cut).map(w=>[v,w]));
 if(states.length<2)return;
 const i=states.findIndex(([a,b])=>a===$('.ortho-plan',root).dataset.picture&&b===$('.ortho-cut',root).dataset.picture);
 const [a,b]=states[(i+step+states.length)%states.length];
 chooseOrtho('plan',a);chooseOrtho('cut',b);
}
function explodedSheet(s){
 const id=s.node,{plan,cut,axon}=orthoKeys(s);
 const shared=plates[axon].shared;
 const caption=(shared?shared.join(' · ')+'　':'')+'爆炸斜轴测';
 return `<div class="page-stack detail-layout tech node-${id} axon-sheet">
  <div class="heading"><h2><b>${mark(id)}</b>${nodeById[id].t}</h2>${districtInset(id)}</div>
  ${orthographic(s,'plan',plan)}
  ${orthographic(s,'cut',cut)}
  ${plate(axon,caption,'exploded')}
 </div>`;
}
function detail(s,c){
 if(s.node==='19'){
  const [plan,model,oblique]=s.plates;
  return `<div class="page-stack detail-layout tech node-19 axon-sheet">
   <div class="heading"><h2><b>${mark(s.node)}</b>${nodeById[s.node].t}</h2>${districtInset(s.node)}</div>
   ${plate(plan,briefLabel(plan,s.node),'ortho-plan')}
   ${plate(model,briefLabel(model,s.node),'ortho-cut')}
   ${plate(oblique,plates[oblique].t,'pool-axon')}
  </div>`;
 }
 if(features[s.node].exploded)return explodedSheet(s);
 const id=s.node, name=nodeById[id].t;
 const controls=s.plates.length>2?`<div class="switch view-tabs" aria-label="右图">${s.plates.slice(1).map((k,i)=>`<button data-drawing="${k}" aria-pressed="${!i}">${tabLabel(k,id)}</button>`).join('')}</div>`:'';
 const pair=s.plates.slice(0,2).map(k=>plate(k,briefLabel(k,id)));
 return `<div class="page-stack detail-layout tech node-${id}">
  <div class="heading"><h2><b>${mark(id)}</b>${name}</h2>${controls}${districtInset(id)}</div>
  <div class="duo pair">${pair.join('')}</div>
  ${s.copy?`<p class="desc">${s.copy}</p>`:''}
 </div>`;
}
function pickDrawing(key){
 const s=deck[page-1],target=$('.pair .plate:last-child',root);
 if(!target||!s.plates.slice(1).includes(key))return;
 $$('.view-tabs button',root).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.drawing===key)));
 fitter.unobserve($('.well',target));
 target.outerHTML=plate(key,briefLabel(key,s.node));
 fitter.observe($('.pair .plate:last-child .well',root));
 balancePair();fitDrawings();
}
function balancePair(){
 const duo=$('.detail-layout .pair',root);
 if(!duo)return;
 const [a,b]=$$('.plate',duo).map(fig=>plates[fig.dataset.picture]);
 if(!a||!b)return;
 const l=a.w/a.h,r=b.w/b.h;
 const pct=Math.round(Math.max(34,Math.min(60,100*Math.sqrt(l)/(Math.sqrt(l)+Math.sqrt(r)))));
 duo.style.setProperty('--first',pct+'%');
 duo.dataset.layout=(l>1.95&&r>1.95)?'rows':r>3.25&&l<1.5?'wide':'pair';
}
function compare(s){
 const text=['家长靠墙等候，行人直穿弄口。','长椅沿墙布置，街角留出视线。','骑楼为行人遮雨，橱窗展示样品。','剧场面向工坊，巷中留出通道。'];
 return `<div class="page-stack">
   ${head('四条巷弄的横剖面','<span class="sub">剖切处两侧建筑首层的外墙间距</span>')}
   <div class="compare-grid">
   ${chapter.map((c,i)=>`<div class="compare-cell" data-lane="${i}">${plate(plateKey(c.short),'')}<div>
     ${goButton(begins[i],c.lane+icon('page-open'))}
     <div class="distance">${s.facadeGapsM[i].toFixed(2)} <small>m</small></div>
     <p>${text[i]}</p>
   </div></div>`).join('')}</div></div>`;
}
function credits(){
 return `<div class="split end-layout">
  <button class="credit-map" data-go="${masterPage}" aria-label="查看街区总平面"><img src="assets/network.webp" alt="巷道与更新节点拓扑图"></button>
  <div class="copy">
   <h2>弄堂硅巷　旧里新生</h2><p>江苏路街道城市更新设计</p>
   <div class="credit-people">${chapter.map((c,i)=>`<button data-go="${begins[i]}" data-lane="${i}"><b>${c.lane}</b>${c.author}</button>`).join('')}</div>
   <p>指导　张泽　孙彤宇　叶启明</p>
   <p>同济大学建筑与城市规划学院<br>2023 级城市设计专题</p>
   <small class="sources">人物　Teodor Javanaud Emdén / Skalgubbar、VizPeople<br>树木　Mikkel Eye / MEYE<br>模型与材质　Mint、Poly Haven、ambientCG</small>
   <div class="end-actions"><a class="action go-browse" href="explore.html">自由浏览 ${icon('page-open')}</a><a class="action" href="jiangsu-lanes.pdf?v=97f5faf016" target="_blank" rel="noopener">汇报 PDF ${icon('page-open')}</a></div>
  </div></div>`
}
function renderSlide(s,j,c){
 switch(s.kind){
  case 'cover':return cover();
  case 'contents':return contents();
  case 'location':return locationSlide();
  case 'people':return residents(s);
  case 'route':return strategySlide();
  case 'study':return study(s);
  case 'before-after':return beforeAfter();
  case 'context':return context();
  case 'master':return master();
  case 'chapter':return laneCover(c,j);
  case 'street':return strip(s,c);
  case 'cut':return cut(s,c);
  case 'photo':return scene(s,c);
  case 'detail':return detail(s,c);
  case 'compare':return compare(s);
  case 'credit':return credits()
 }
}
function updateWhere(){
 const c=chapter[chapterOf(deck[page-1])],g=groupFor(page);
 $('#where').textContent=c?c.lane+'　'+c.author:page===1?'江苏路街道':page===2?'汇报目录':page===count?'设计与指导':g.t;
 $('#where').style.color=c?colour[chapter.indexOf(c)]:'';
 $('#number').textContent=two(page);$('#page .faint').textContent=' / '+count;$('#prev').disabled=page<=1;$('#next').disabled=page>=count;
 const el=$('#to-origin');
 el.hidden=!back.length;
 if(!el.hidden)$('span',el).textContent='返回 '+two(back[back.length-1]);
 document.body.classList.toggle('has-back',!!back.length);
 const slide=deck[page-1];
 const mainAxon=slide.kind==='detail'&&features[slide.node].exploded;
 const cue=slide.node==='19'&&slide.kind==='detail'?'L　区位　　 T　人视　　 Z　放大斜轴测':mainAxon?('L　区位　　 '+(slide.plates.length>3?'[ ]　换图':'T　人视')+'　　 Z　放大爆炸图'):page===1?'← →　翻页　　 O　总览　　 F　全屏':slide.kind==='chapter'?'← →　逐页　　 ↑ ↓　跳过图纸页':slide.kind==='master'?'M　总平　　 B　返回':slide.kind==='route'?'Z　放大原图　　 B　返回':slide.node?(slide.kind==='detail'&&slide.plates.length>2?'L　区位　　 [ ]　换图　　 Z　放大':slide.node==='05'?'L　区位　　 ↑ ↓　切换节点　　 Z　放大':'L　区位　　 T　图纸与人视　　 Z　放大'):'';
 $('#focus-tools').innerHTML=cue?`<span class="key-tip">${cue}</span>`:'';
}
function overviewLink(){
 const s=deck[page-1];
 let hash=s.node?'node-'+s.node:s.lane?s.lane:page===masterPage?'plan':page===count?'sheets':page===1?'home':'context';
 if(page===2)hash='lanes';
 if(s.kind==='route')hash='route';
 if(s.kind==='cut')hash=s.lane+'-cut';
 if(s.kind==='street')hash=s.lane+(s.mode==='plan'?'-plan':'-axo');
 return 'explore.html?from='+two(page)+'#'+hash;
}
function refreshLinks(){$$('a.go-browse').forEach(el=>el.href=overviewLink())}
function updateMedia(){
 const video=$('#opening'),button=$('#opening-play');
 if(!video)return;
 const running=!video.paused&&!video.ended;
 button.innerHTML=icon(running?'pause':'play');
 button.setAttribute('aria-label',running?'暂停开场短片':video.ended?'重播开场短片':'播放开场短片');
 $$('[data-reel]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===introKey)));
}
function reel(i,play=true){
 const video=$('#opening');if(!video)return;
 introKey=i;const m=movie[i];
 video.poster='films/'+m.file+'.webp';video.src='films/'+m.file+'.mp4';
 video.muted=true;video.playsInline=true;
 video.onplay=video.onpause=updateMedia;
 video.onended=()=>{
  if(video.isConnected&&page===1&&!filmHold&&!document.hidden&&!indexPanel.open&&!loupe.open){
   reel((i+1)%movie.length);
  }else updateMedia();
 };
 video.onerror=()=>{video.removeAttribute('src');video.onerror=null;updateMedia()};
 if(play)video.play().catch(()=>updateMedia());updateMedia();
}
function toggleCover(){
 const video=$('#opening');if(!video)return;
 if(!video.paused){filmHold=true;video.pause();return}
 filmHold=false;if(video.ended||!video.getAttribute('src'))reel(0);else video.play().catch(()=>updateMedia())
}
function toggleFilm(force){
 const video=$('#clip'),button=$('[data-film]');
 if(!video)return;
 const label=(type)=>{button.innerHTML=icon(type?'pause':'play')+(type?' 暂停短片':' 播放短片');button.setAttribute('aria-pressed',String(type))};
 const stop=()=>{video.pause();video.hidden=true;$('.hero .photo').hidden=false;label(false)};
 if(force==='stop')return stop();
 if(!video.hidden&&!video.paused&&force!=='play'){video.pause();label(false);return}
 video.onpause=()=>label(false);video.onplay=()=>label(true);video.onended=stop;
 video.hidden=false;$('.hero .photo').hidden=true;
 video.play().catch(()=>{stop();nudge('此浏览器暂时无法播放短片')});
}
function alternatePhoto(b){
 const el=$('.hero .photo'),orig=deck[page-1].node;
 const alt=b.dataset.alt,key=el.dataset.photo===orig?alt:orig;
 el.outerHTML=openPhoto(key);b.setAttribute('aria-pressed',String(key===alt));b.innerHTML=icon('grid')+' '+(key===orig?photoName(alt):'建筑外观');
}
function suspend(){
 const m=$('video:not([hidden])',root);
 playingBeforeDialog=!!m&&!m.paused;if(m)m.pause();
}
function resume(){
 const m=$('video:not([hidden])',root);
 if(m&&playingBeforeDialog&&!document.hidden&&!loupe.open&&!indexPanel.open)m.play().catch(()=>{});
 playingBeforeDialog=false;
}
window.talkReader={
 prepare:suspend,
 resume,
 group(key){
  const s=deck[page-1],a=chapter[chapterOf(s)];
  if(s.node)return Array.from(new Set([...s.photos,...features[s.node].plates.map(plateKey),key]));
  if(!plates[key])return Array.from(new Set([...s.photos,key]));
  if(s.kind==='street'&&a.plan)return [plateKey(a.plan),plateKey(a.pano)];
  if(s.kind==='master')return ['d06'];
  if(s.kind==='cut')return [plateKey(a.section),plateKey(a.short)];
  return Array.from(new Set([...s.plates,key]));
 }
};

const drawingChoices=new Map(),alternateScenes=new Set();
let comparisonPosition=49;
function draw(n,{jump=false,fromIndex=false,replace=false}={}){
 n=Number(n);
 if(!Number.isInteger(n)||n<1||n>count)return;
 if(loupe.open)loupe.close('navigate');
 if(indexPanel.open)indexPanel.close('next');
 const last=page;
 if(n===page&&!replace){resume();return}
 if(page&&jump&&n===masterPage&&!fromIndex){
   back=[...back.slice(-4),page];
 }else if(page&&jump&&page!==2&&page!==1&&!fromIndex){
   if(back.at(-1)===n)back.pop();
   else if(Math.abs(n-page)>1||page===masterPage||deck[page-1].kind==='route')back=[...back.slice(-4),page];
 }else if(fromIndex||n===1||n===2)back=[];
 if(!jump&&n===back.at(-1))back.pop();
 fitter.disconnect();
 const oldSlide=deck[page-1];
 if(oldSlide?.kind==='detail'){
   const key=$('.view-tabs [aria-pressed="true"]',root)?.dataset.drawing;
   if(key)drawingChoices.set(page,key);
 }
 if(oldSlide?.kind==='photo'){
   if($('[data-alt][aria-pressed="true"]',root))alternateScenes.add(page);
   else alternateScenes.delete(page);
 }
 if(oldSlide?.kind==='before-after')comparisonPosition=Number($('#handle button',root)?.getAttribute('aria-valuenow')??49);
 const oldMovie=$('video',root);
 if(oldMovie){oldMovie.onended=oldMovie.onpause=oldMovie.onplay=oldMovie.onerror=null;oldMovie.pause();oldMovie.removeAttribute('src');oldMovie.load()}
 playingBeforeDialog=false;
 page=n;const s=deck[n-1],j=chapterOf(s),c=chapter[j];
 if(s.node)selected=s.node;
 else if(c&&nodeById[selected]?.l!==j)selected=c.featured[0];
 document.body.dataset.kind=s.kind;
 document.body.dataset.page=two(n);
 document.title=s.kind==='cover'?'弄堂硅巷，旧里新生 ｜ 江苏路街道城市更新设计':two(n)+'　'+s.title+' ｜ 弄堂硅巷';
 const focused=root.contains(document.activeElement);
 root.innerHTML=`<section class="slide ${s.kind} ${last>n?'reverse':''}" aria-roledescription="幻灯片" aria-label="${two(n)} / ${count}　${s.title}" data-lane="${j}">${renderSlide(s,j,c)}</section>`;
 if(focused||fromIndex)root.focus({preventScroll:true});
 if(s.kind==='master')selectPin(selected);
 if(s.kind==='detail'){
   if(drawingChoices.has(n))pickDrawing(drawingChoices.get(n));
   else balancePair();
 }
 if(s.kind==='photo'&&alternateScenes.has(n))alternatePhoto($('[data-alt]',root));
 if(s.kind==='before-after')comparisonInit();
 if(s.kind==='cover'){
   filmHold=reduce.matches||!!navigator.connection?.saveData;
   reel(0,!filmHold&&!document.hidden);
 }
 $$('.well',root).forEach(el=>fitter.observe(el));fitDrawings();
 updateWhere();refreshLinks();setURL(n);
 $('#spoken').textContent=n+' / '+count+'　'+s.title;
 clearTimeout(numberTimer);numberBuffer='';$('#hint').hidden=true;
 wake();
 const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,180));
 idle(()=>{if(page!==n||navigator.connection?.saveData)return;
   const next=deck[n];if(!next)return;
   const urls=[...next.plates.slice(0,next.kind==='detail'&&next.node!=='19'?2:5).map(plateSrc),...next.photos.slice(0,1).map(x=>fileImage(x))];
   if(next.node&&!s.node)urls.push(districtFile);
   if(next.kind==='detail'&&deck[n+1]?.kind==='photo')urls.push(fileImage(deck[n+1].photos[0]));
   for(const u of urls){const preload=new Image();preload.fetchPriority='low';preload.src=u}
 });
}
function backTo(){if(back.length)draw(back.pop());else if(page>1)draw(page-1)}
/* Six keyboard-addressable groups with paired drawing pages */
function describe(s){
 if(s.kind==='chapter')return s.title.split('　')[1];
 if(s.node)return nodeById[s.node].t;
 if(s.kind==='street')return s.mode==='plan'?'街道平面':'街道斜轴测';
 if(s.kind==='cut')return '街道剖轴测';
 if(s.kind==='study')return s.topic==='axes'?'两条街道':s.tag+' · '+({heritage:'里弄格局',care:'住宅改造',work:'沿街工坊',walk:'步行网络'})[s.topic];
 return ({cover:'封面与短片',contents:'汇报目录',location:'江苏路街道区位',people:'居民与就业者','before-after':'街区更新前后',context:'校门与街角',master:'街区总平面',compare:'四巷横剖面',credit:'设计与指导'})[s.kind]||s.title;
}
function makeIndex(){
 const row=(s,d=null)=>`<div class="outline-row">
    <button data-select="${s.p}" aria-label="第 ${s.p} 页 ${s.title}"><span>${two(s.p)}</span><span>${describe(s)}</span></button>
    ${d?`<button class="plan-page" data-select="${d.p}" aria-label="第 ${d.p} 页 ${nodeById[d.node].t} 图纸" title="${nodeById[d.node].t}图纸"><span>${two(d.p)}</span>${icon('grid')}</button>`:''}</div>`;
 $('#index-list').innerHTML=groups.slice(0,5).map((g,j)=>{
  const labels=deck.slice(g.a-1,g.b).filter(s=>!s.node||s.p===entryFor(s.node)).map(s=>{
    const after=deck[s.p];
    return row(s,s.node&&after?.node===s.node?after:null)
  }).join('');
  const tail=j===0?`<div class="tail-rows">${row(deck[count-2])}${row(deck[count-1])}</div>`:'';
  const src=fileImage(g.photo,true);
  return `<section data-lane="${j-1}" class="index-group"><button class="group-title" data-indexgoto="${g.a}" tabindex="-1"><img alt="" src="${src}" loading="lazy"><h3>${g.t}</h3></button><div class="index-rows">${labels}${tail}</div></section>`;
 }).join('');
}
function nextPoint(step){
 const stops=deck.filter(s=>!s.node||entryFor(s.node)===s.p);
 const hit=step>0?stops.find(s=>s.p>page):stops.slice().reverse().find(s=>s.p<page&&(!deck[page-1].node||s.node!==deck[page-1].node));
 draw(hit?.p||(step>0?count:1));
}
function pointAt(n,scroll=true){
 if(n<1||n>count)return;
 pageIndex=n;
 for(const b of $$('[data-select]',indexPanel)){
  const isCurrent=+b.dataset.select===page;
  if(isCurrent)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  b.tabIndex=+b.dataset.select===n?0:-1;
 }
 const item=$('[data-select="'+n+'"]',indexPanel);
 item.focus({preventScroll:true});
 if(scroll)item.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}
function overview(){
 if(indexPanel.open){indexPanel.close();return}
 if(!$('#index-list').childElementCount)makeIndex();
 suspend();indexPanel.returnValue='';indexPanel.showModal();pointAt(page);
}
indexPanel.addEventListener('close',()=>{if(indexPanel.returnValue!=='next')resume();wake()});
indexPanel.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;
 if(k.toLowerCase()==='o'){e.preventDefault();indexPanel.close();return}
 if(k==='Enter'&&!e.target.closest('[data-select]'))return;
 if(k.toLowerCase()==='t'){
   const id=deck[pageIndex-1].node;
   if(id){e.preventDefault();pointAt(pageIndex===entryFor(id)?detailFor(id):entryFor(id));}
   return;
 }
 if(e.shiftKey&&k.startsWith('Arrow')){
   const delta=['ArrowLeft','ArrowUp'].includes(k)?-1:1;
   e.preventDefault();pointAt(groups[belongs(pageIndex)+delta]?.a||(delta>0?count:1));return;
 }
 if(k==='ArrowUp'||k==='ArrowDown'){
   const sel=$('[data-select="'+pageIndex+'"]',indexPanel);
   const same=$$('.outline-row',sel.closest('.index-group'));
   const idx=same.indexOf(sel.closest('.outline-row'))+(k==='ArrowUp'?-1:1);
   const near=same[idx];
   if(near){
    const target=sel.classList.contains('plan-page')&&$('.plan-page',near)||$('button',near);
    e.preventDefault();pointAt(+target.dataset.select);return;
   }
   e.preventDefault();return;
 }
 const map={ArrowRight:1,ArrowLeft:-1};
 if(k in map){e.preventDefault();pointAt(Math.max(1,Math.min(count,pageIndex+map[k])));return}
 if(k==='Home'||k==='End'){e.preventDefault();pointAt(k==='Home'?1:count);return}
 if(k==='PageDown'||k==='PageUp'){
  e.preventDefault();const j=belongs(pageIndex)+ (k==='PageDown'?1:-1);
  if(groups[j])pointAt(groups[j].a);
 }
});
async function fullscreen(){
 if(document.body.classList.contains('focus-view')){
  document.body.classList.remove('focus-view');nudge('已恢复控制栏');fullState();return;
 }
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.webkitFullscreenElement)await document.webkitExitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'});
  else if(document.documentElement.webkitRequestFullscreen)await document.documentElement.webkitRequestFullscreen();
  else throw new Error('not available');
 }catch{
  document.body.classList.add('focus-view');
  nudge('控制栏将自动隐藏，按 F 恢复')
 }
 fullState();
}
function fullState(){
 const on=document.fullscreenElement||document.webkitFullscreenElement||document.body.classList.contains('focus-view');
 $('#full').innerHTML=icon(on?'reduce':'expand');
 const label=document.body.classList.contains('focus-view')?'恢复控制栏':on?'退出全屏':'全屏放映';
 $('#full').setAttribute('aria-label',label);
 $('#full').title=label+' (F)';
 document.body.classList.toggle('immersive',!!on);
 wake();requestAnimationFrame(fitDrawings);
}
function wake(){
 document.body.classList.remove('idle');clearTimeout(idleTimer);
 if(!document.body.classList.contains('immersive'))return;
 idleTimer=setTimeout(()=>{if(!indexPanel.open&&!loupe.open&&!$('#bar').matches(':hover,:focus-visible'))document.body.classList.add('idle')},2850);
}
function actionClick(e){
 if(performance.now()<mutedClickUntil&&e.detail){e.stopImmediatePropagation();e.preventDefault();return}
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(a.go){draw(a.go,{jump:true});return}
 if(a.select||a.indexgoto){draw(a.select||a.indexgoto,{fromIndex:true});return}
 if(a.pin&&!loupe.open){selectPin(a.pin);return}
 if(a.ortho){chooseOrtho(a.ortho,a.choice);return}
 if(a.drawing){pickDrawing(a.drawing);return}
 if(a.key){selectPin(a.key);return}
 if(a.maplane){selectPin(chapter[+a.maplane].featured[0]);return}
 if(a.film){toggleFilm();return}
 if(a.alt){alternatePhoto(b);return}
 if(a.reel){filmHold=false;reel(+a.reel);return}
 switch(b.id){
  case 'prev':draw(page-1);break;
  case 'next':draw(page+1);break;
  case 'all':case 'page':case 'where':overview();break;
  case 'hide-index':indexPanel.close();break;
  case 'opening-play':toggleCover();break;
  case 'full':fullscreen();break;
  case 'to-origin':backTo();break
 }
}
document.addEventListener('click',actionClick,true);
function numericJump(){
 const value=Number(numberBuffer);numberBuffer='';clearTimeout(numberTimer);$('#hint').hidden=true;
 if(value>=1&&value<=count)draw(value,{jump:true});else nudge('页码范围 01 至 '+count)
}
function onKey(e){
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.defaultPrevented||indexPanel.open||loupe.open)return;
 if(e.target.closest('input,textarea,select,[contenteditable=true]'))return;
 const k=({BracketLeft:'[',BracketRight:']'})[e.code]||
  ({'【':'[','】':']','［':'[','］':']','「':'[','」':']'})[e.key]||e.key.toLowerCase();
 if(/^[0-9]$/.test(k)){e.preventDefault();numberBuffer=(numberBuffer+k).slice(-3);nudge('转到第 '+numberBuffer+' 页　↵');clearTimeout(numberTimer);numberTimer=setTimeout(numericJump,numberBuffer==='10'?800:numberBuffer.length>=2?250:1400);return}
 if(k==='enter'&&numberBuffer){e.preventDefault();numericJump();return}
 if(numberBuffer&&k!=='escape'){clearTimeout(numberTimer);numberBuffer='';$('#hint').hidden=true}
 if(k==='escape'){
   if(numberBuffer){clearTimeout(numberTimer);numberBuffer='';$('#hint').hidden=true;return}
   if($('#clip:not([hidden])')){toggleFilm('stop');return}
   if(document.body.classList.contains('focus-view')){document.body.classList.remove('focus-view');fullState();return}
   if(back.length&&!document.fullscreenElement)backTo();
   return
 }
 if(k===' '&&e.target.closest('button:focus-visible,a:focus-visible')&&!e.target.closest('#bar'))return;
 if(e.repeat&&!['arrowleft','arrowright','arrowup','arrowdown'].includes(k))return;
 let step=0;
 if(['arrowright','arrowdown','pagedown',' '].includes(k))step=1;
 if(['arrowleft','arrowup','pageup'].includes(k)||(k===' '&&e.shiftKey))step=-1;
 if(step){
   e.preventDefault();if(e.repeat&&performance.now()-inactive<190)return;inactive=performance.now();
   if(e.shiftKey&&k.startsWith('arrow'))draw(groups[belongs(page)+step]?.a||(step===1?count:1));
   else if(k==='arrowup'||k==='arrowdown')nextPoint(step);
   else draw(page+step);return
 }
 if(['o','l','f','b','home','end','m','v','+','=','z','?','/','t','[',']'].includes(k))e.preventDefault();else return;
 if(k==='o'||k==='?'||k==='/')overview();
 if(k==='b')backTo();
 if(k==='f')fullscreen();
 if(k==='home')draw(1,{fromIndex:true});
 if(k==='end')draw(count,{fromIndex:true});
 if(k==='m'){
   if(page===masterPage&&back.length)backTo();else draw(masterPage,{jump:true});
 }
 if(k==='l'){$('[data-district]',root)?.click();return}
 if(k==='t'){
   const id=deck[page-1].node;
   if(id)draw(page===entryFor(id)?detailFor(id):entryFor(id));
 }
 if((k==='['||k===']')&&deck[page-1].kind==='detail'){
   if(features[deck[page-1].node].exploded){cycleOrtho(deck[page-1],k==='['?-1:1);return}
   const buttons=$$('.view-tabs button',root);
   if(buttons.length){
     const i=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
     pickDrawing(buttons[(i+(k==='['?-1:1)+buttons.length)%buttons.length].dataset.drawing);
   }
 }
 if(k==='v'){if(page===1)toggleCover();else if($('#clip'))toggleFilm()}
 if(['+','=','z'].includes(k)){const active=$('.view-tabs button[aria-pressed="true"]',root);
  const b=$('.exploded [data-plate],.pool-axon [data-plate]',root)||(active&&!active.matches(':first-child')?$('.pair .plate:last-child [data-plate]',root):$('[data-plate],[data-photo]',root));
  if(b)b.click()}
}
document.addEventListener('keydown',onKey);
document.addEventListener('fullscreenchange',fullState);
document.addEventListener('webkitfullscreenchange',fullState);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){$('video',root)?.pause();return}
 const video=$('#opening');
 if(page!==1||!video||filmHold||indexPanel.open||loupe.open||!video.getAttribute('src'))return;
 if(video.ended)reel((introKey+1)%movie.length);
 else if(video.paused)video.play().catch(()=>updateMedia());
});
document.addEventListener('pointermove',wake,{passive:true});
document.addEventListener('pointerdown',wake,{passive:true});
document.addEventListener('focusin',wake);
root.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||e.target.closest('#handle,video#clip')){pendingTouch=null;return}
 const t=e.touches[0]; pendingTouch=[t.clientX,t.clientY,performance.now()];
},{passive:true});
root.addEventListener('touchend',e=>{
 if(!pendingTouch||e.touches.length)return;
 const t=e.changedTouches[0],x=t.clientX-pendingTouch[0],y=t.clientY-pendingTouch[1],dt=performance.now()-pendingTouch[2];pendingTouch=null;
 if(dt>840||Math.max(Math.abs(x),Math.abs(y))<55||window.visualViewport?.scale>1.02)return;
 if(Math.abs(x)>1.55*Math.abs(y)||Math.abs(y)>1.55*Math.abs(x)){
  mutedClickUntil=performance.now()+340;draw(page+(Math.abs(x)>Math.abs(y)?(x<0?1:-1):(y<0?1:-1)))
 }
},{passive:true});
root.addEventListener('touchcancel',()=>pendingTouch=null,{passive:true});
window.addEventListener('resize',fitDrawings);
window.addEventListener('hashchange',()=>{const n=routePage(location.hash);if(n!==page)draw(n,{fromIndex:true})});
const originalHash=location.hash;
draw(routePage(originalHash));
if(/^#film-(08|12)$/.test(originalHash)&&$('#clip')&&!reduce.matches)toggleFilm('play');
