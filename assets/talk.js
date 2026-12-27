"use strict";
/* Static, local-first projection. A page has one speaking point.
   Projector navigation never consumes events belonging to the image reader. */
const deck=SEQUENCE, count=deck.length,root=$('#frame'), indexPanel=$('#outline'), loupe=$('#viewer');
const findPage=test=>1+deck.findIndex(test);
const begins=chapter.map(c=>findPage(s=>s.kind==='chapter'&&s.lane===c.slug));
const entryFor=id=>findPage(s=>s.node===id)||({'15':17,'26':31,'27':31}[id])||begins[nodeById[id].l];
const chapterOf=s=>chapter.findIndex(c=>s.lane===c.slug);
const groups=[
 {t:'小组设计',a:1,b:6,photo:'roadmap'},
 ...chapter.map((c,i)=>({t:c.lane,a:begins[i],b:(begins[i+1]||count-1)-1,photo:c.lead})),
 {t:'对照与署名',a:count-1,b:count,photo:'network'}
];
const belongs=n=>groups.findIndex(c=>n>=c.a&&n<=c.b);
const groupFor=i=>groups[belongs(i)];
const mainPage={home:1,talk:1,contents:2,context:3,plan:6,lanes:7,cinema:1,gongxue:8,'gongxue-plan':8,'gongxue-axo':9,mulin:15,chuangzhi:22,youyi:29,authors:37};
const colour=['#866312','#9b4637','#345f82','#3e5944'];
let page=0, selected='04', chosenGroup=-1, back=[], pendingTouch=null, mutedClickUntil=0, pageIndex=1;
let introKey=0, lastCover=0, filmHold=false, playingBeforeDialog=false, inactive=0;
let panelMode=0, numberBuffer='', numberTimer=0, idleTimer=0, hintTimer=0;
const clipName=id=>movie.find(m=>m.lead===id);
const routePage=hash=>{
 const id=hash.replace(/^#/,'');
 if(id==='sheets'){location.replace('explore.html#sheets');return 1}
 if(/^node-\d\d$/.test(id)&&nodeById[id.slice(5)])return entryFor(id.slice(5));
 if(/^film-(08|12)$/.test(id))return entryFor(id.slice(-2));
 const num=/^(?:p-?|slide-?)?(\d{1,2})$/.exec(id);
 return num&&+num[1]>0&&+num[1]<=count?+num[1]:mainPage[id]||1;
};
function setURL(n){
 const frag='#p-'+two(n);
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
    <button class="zoomTarget drawButton" data-plate="${id}" aria-label="放大${q.t}"><img class="drawing-img" draggable="false" src="drawings/${id}.webp" width="${q.w}" height="${q.h}" alt="${q.t}">${icon('lens')}</button>
    ${primary?'<div id="master-pins">'+markers()+'</div>':street?q.pins.map(pinButton).join(''):''}
  </div></div>
  <figcaption><span>${label===undefined?q.t:label}</span><div data-ruler="${id}"></div></figcaption>
 </figure>`
}
function pinButton(pin){
 const a=nodeById[pin.i],t=a.i+' '+a.t;
 return `<button data-go="${entryFor(pin.i)}" class="street-pin" data-lane="${a.l}" aria-label="查看${t}" title="${t}" style="left:${pin.x*100}%;top:${pin.y*100}%">${pin.i}</button>`
}
function markers(){
 return nodes.map(a=>`<button class="marker" data-lane="${a.l}" data-pin="${a.i}" style="left:${a.x*100}%;top:${a.y*100}%" aria-label="${a.i} ${a.t}" title="${a.t}" aria-pressed="${a.i===selected}">${a.i}</button>`).join('')
}
function selectPin(id){
 const a=nodeById[id];if(!a)return;
 selected=id;chosenGroup=a.l;
 const c=chapter[chosenGroup],feat=features[id];
 const links=[...nodes.filter(n=>n.l===a.l)].map(n=>`<button data-key="${n.i}" aria-pressed="${n.i===selected}"><b>${n.i}</b> ${n.t}</button>`).join('');
 const show=feat?'进入节点': ['15','26','27'].includes(id)?'查看沿街剖轴测':'进入'+c.lane;
 const aside=$('#map-info');
 if(aside){
   const inside=aside.contains(document.activeElement),changed=aside.dataset.group!==String(chosenGroup);
   if(changed){
    aside.dataset.group=chosenGroup;
    aside.innerHTML=`<div class="map-key">${links}</div><div class="pick"></div>`;
    if(inside)$('[data-key="'+id+'"]',aside)?.focus({preventScroll:true});
   }
   $('.pick',aside).innerHTML=`<span><b>${a.i}</b>　${a.t}</span>${goButton(entryFor(id),show+' '+icon('page-open'),'action')}`;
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
  pick.innerHTML=goButton(entryFor(id),a.i+'　'+a.t+' '+icon('page-open'),'action');
 }
}
function fitDrawings(){
 for(const fig of $$('.plate',root)){
  const id=fig.dataset.picture, q=plates[id];
  const well=$('.well',fig),art=$('.drawing',fig);
  if(!well||!art||!q)continue;
  const ratio=fig.classList.contains('lane-strip')&&id!=='d34'?960/427:q.w/q.h;
  const width=Math.min(well.clientWidth,well.clientHeight*ratio);
  if(width<=0)continue;
  art.style.width=width+'px';art.style.height=width/ratio+'px';
  art.style.setProperty('--pin',Math.min(38,Math.max(21,width*.0228))+'px');
  const bar=fig.querySelector('[data-ruler]');
  if(bar)ruler(bar,width,id,Math.min(Math.max(88,innerWidth*.089),width*.38,182));
  if(q.pins)q.pins.forEach((pin,i)=>{const b=$$('.street-pin',art)[i];b.style.top=(.5+(pin.y-.5)*(q.h/q.w)*ratio)*100+'%'});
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
     ${chapter.map((c,j)=>`<button data-lane="${j}" data-go="${begins[j]}"><small>${two(begins[j])}</small><b>${c.lane}</b><span>${c.author}</span>${icon('page-right')}</button>`).join('')}
     <button data-go="36"><small>36</small><b>街巷对照</b><span>横剖面</span>${icon('page-right')}</button>
    </div>
   </div>
 </div>`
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
   ${[['存貌','保留里弄开间，接通总弄与支弄。'],['兴业','旧楼增设研发空间，沿街保留便民店铺。'],['通巷','接通巷口步道，串联街角绿地。'],['安居','改造老住宅，增设助餐点与照护设施。']].map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}
   </div>
  </div>
 </div>`;
}
function comparisonInit(){
 const art=$('.compare-figure .drawing'),base=$('.drawButton',art);
 base.setAttribute('aria-label','放大更新前后的街区图');
 art.insertAdjacentHTML('beforeend',`<img class="changed" alt="更新后的街区形态" src="drawings/d03.webp" draggable="false">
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
 set(49);
}
function context(){
 return `<div class="page-stack">${head('江苏路与愚园路')}
   <div class="duo streets">
    <div class="example"><h3>市三女中 <span>江苏路</span></h3>${plate('d04','门房首层平面')}<p>门房朝向街道开设借阅窗和展示窗，接送等候区设在窗前。</p></div>
    <div class="example"><h3>街角客堂间 <span>愚园路</span></h3>${plate('d05','街角斜轴测')}<p>花池顺着路缘转弯，行人从花池之间走向路口。</p></div>
   </div></div>`
}
function master(){
 return `<div class="split map-layout">
    <div class="copy" id="map-copy">
    ${kick('街区更新总平面')}<h2>四巷与 33 个节点</h2>
    <div id="map-tabs">${chapter.map((c,i)=>`<button data-lane="${i}" data-maplane="${i}">${c.lane}</button>`).join('')}</div>
    <div id="map-info"></div>
   </div>
   ${plate('d06','点击编号查看节点')}
 </div>`
}

function laneCover(c,j){
 return `<div class="split chapter-layout">
   <div class="copy">
    ${kick(`<b>${two(j+1)}</b>　${c.author}`)}
    <h2>${c.lane}</h2><p class="lane-en" lang="en">${c.en}</p>
    <p class="idea">${c.blurb}</p>
    <div class="node-jumps">${c.featured.map(k=>goButton(entryFor(k),`<b>${k}</b>${nodeById[k].t} ${icon('page-open')}`)).join('')}</div>
   </div>
   ${plate(plateKey(c.short),c.theme+' · 街道横剖面')}
 </div>`
}
function strip(s,c){
 const id=s.plates[0],q=plates[id];
 const extra=c.plan?`<div class="switch"><button data-go="8" aria-pressed="${id==='d34'}">平面</button><button data-go="9" aria-pressed="${id==='d07'}">斜轴测</button></div>`:'';
 return `<div class="page-stack street-layout">
    ${head(q.t,extra)}
    ${plate(id,c.range,'lane-strip')}
    <div class="strip-list">${q.pins.slice().sort((a,b)=>a.x-b.x).map(a=>goButton(entryFor(a.i),`<b>${a.i}</b>${nodeById[a.i].t} ${icon('page-open')}`)).join('')}</div>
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
  <div class="caption"><h2><b>${id}</b>${nodeById[id].t}</h2><p>${f.copy}</p>${links}</div></div>`;
}
function detail(s,c){
 const id=s.node, name=nodeById[id].t,extra=s.photos[0],tech=s.kind==='detail',one=s.plates.length===1;
 const label=tech?s.title.split('　')[1]:'景观平面';
 let pair;
 if(!tech)pair=[openPhoto(id),plate(s.plates[0])];
 else if(one)pair=[plate(s.plates[0]),openPhoto(extra)];
 else pair=s.plates.map(k=>plate(k));
 const desc=!tech?`<p class="desc">${features[id].copy}</p>`:'';
 const option=tech&&extra&&!one?`<button class="action" data-photo="${extra}">${icon('lens')} ${photoName(extra)}</button>`:'';
 return `<div class="page-stack detail-layout node-${id} ${tech?'tech':'with-plan'}">
  ${head(`<b>${id}</b>${name}`,option)}
  <div class="duo pair">${pair.join('')}</div>${desc}
 </div>`;
}
function compare(s){
 const text=['家长靠墙等候，行人直穿弄口。','外梯通向露台，邻居围桌而坐。','骑楼为行人遮雨，橱窗展示样品。','剧场面向工坊，巷中留出通道。'];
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
  <button class="credit-map" data-go="6" aria-label="查看街区总平面"><img src="assets/network.webp" alt="巷道与更新节点拓扑图"></button>
  <div class="copy">
   <h2>弄堂硅巷　旧里新生</h2><p>江苏路街道城市更新设计</p>
   <div class="people">${chapter.map((c,i)=>`<button data-go="${begins[i]}" data-lane="${i}"><b>${c.lane}</b>${c.author}</button>`).join('')}</div>
   <p>指导　张泽　孙彤宇　叶启明</p>
   <p>同济大学建筑与城市规划学院<br>2023 级城市设计专题</p>
   <small class="sources">人物　Teodor Javanaud Emdén / Skalgubbar、VizPeople<br>树木　Mikkel Eye / MEYE<br>模型与材质　Mint、Poly Haven、ambientCG</small>
   <div class="end-actions"><a class="action go-browse" href="explore.html">自由浏览 ${icon('page-open')}</a><a class="action" href="jiangsu-lanes.pdf" target="_blank" rel="noopener">放映稿 PDF ${icon('page-open')}</a></div>
  </div></div>`
}
function renderSlide(s,j,c){
 switch(s.kind){
  case 'cover':return cover();
  case 'contents':return contents();
  case 'location':return locationSlide();
  case 'before-after':return beforeAfter();
  case 'context':return context();
  case 'master':return master();
  case 'chapter':return laneCover(c,j);
  case 'street':return strip(s,c);
  case 'cut':return cut(s,c);
  case 'photo':return scene(s,c);
  case 'photo-plan':
  case 'detail':return detail(s,c);
  case 'compare':return compare(s);
  case 'credit':return credits()
 }
}
function updateWhere(){
 const c=chapter[chapterOf(deck[page-1])],g=groupFor(page);
 $('#where').textContent=c?c.lane+'　'+c.author:page===1?'江苏路街道':page===2?'汇报目录':page===count?'设计与指导':g.t;
 $('#where').style.color=c?colour[chapter.indexOf(c)]:'';
 $('#number').textContent=two(page);$('#prev').disabled=page<=1;$('#next').disabled=page>=count;
 const el=$('#to-origin');
 el.hidden=!back.length;
 if(!el.hidden)$('span',el).textContent='返回 '+two(back[back.length-1]);
 document.body.classList.toggle('has-back',!!back.length);
 $('#focus-tools').innerHTML=page===1?'<span class="key-tip">← →　翻页　　 O　总览　　 F　全屏</span>':'';
}
function overviewLink(){
 const s=deck[page-1];
 let hash=s.node?'node-'+s.node:s.lane?s.lane:page===6?'plan':page===count?'sheets':page===1?'home':'context';
 if(page===2)hash='lanes';
 if(s.kind==='cut')hash=s.lane+'-cut';
 if(s.kind==='street')hash=s.lane+(s.plates.includes('d34')?'-plan':'-axo');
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
 introKey=i;lastCover=i;const m=movie[i];
 video.poster='films/'+m.file+'.webp';video.src='films/'+m.file+'.mp4';
 video.muted=true;video.playsInline=true;
 video.onplay=video.onpause=updateMedia;
 video.onended=()=>{if(i===0&&!filmHold&&page===1&&document.visibilityState!=='hidden')reel(1);else updateMedia()};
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
  if(!plates[key])return Array.from(new Set([...s.photos,key]));
  if(s.kind==='street'&&a.plan)return ['d34','d07'];
  if(s.kind==='master')return ['d06'];
  if(s.kind==='cut')return [plateKey(a.section),plateKey(a.short)];
  return Array.from(new Set([...s.plates,key]));
 }
};

function draw(n,{jump=false,fromIndex=false,replace=false}={}){
 n=Number(n);
 if(!Number.isInteger(n)||n<1||n>count)return;
 if(loupe.open)loupe.close('navigate');
 if(indexPanel.open)indexPanel.close('next');
 const last=page;
 if(n===page&&!replace){resume();return}
 if(page&&jump&&page!==2&&page!==1&&!fromIndex){
   if(back.at(-1)===n)back.pop();
   else if(Math.abs(n-page)>1||page===6)back=[...back.slice(-4),page];
 }else if(fromIndex||n===1||n===2)back=[];
 if(!jump&&n===back.at(-1))back.pop();
 fitter.disconnect();
 const oldMovie=$('video',root);
 if(oldMovie){oldMovie.onended=oldMovie.onpause=oldMovie.onplay=oldMovie.onerror=null;oldMovie.pause();oldMovie.removeAttribute('src');oldMovie.load()}
 playingBeforeDialog=false;
 page=n;const s=deck[n-1],j=chapterOf(s),c=chapter[j];
 document.body.dataset.kind=s.kind;
 document.body.dataset.page=two(n);
 document.title=s.kind==='cover'?'弄堂硅巷，旧里新生 ｜ 江苏路街道城市更新设计':two(n)+'　'+s.title+' ｜ 弄堂硅巷';
 const focused=root.contains(document.activeElement);
 root.innerHTML=`<section class="slide ${s.kind} ${last>n?'reverse':''}" aria-roledescription="幻灯片" aria-label="${two(n)} / ${count}　${s.title}" data-lane="${j}">${renderSlide(s,j,c)}</section>`;
 if(focused||fromIndex)root.focus({preventScroll:true});
 if(s.kind==='master')selectPin(selected);
 if(s.kind==='before-after')comparisonInit();
 if(s.kind==='cover'){
   filmHold=false;reel(0,!reduce.matches&&!navigator.connection?.saveData&&!document.hidden);
 }
 $$('.well',root).forEach(el=>fitter.observe(el));fitDrawings();
 updateWhere();refreshLinks();setURL(n);
 $('#spoken').textContent=n+' / '+count+'　'+s.title;
 clearTimeout(numberTimer);numberBuffer='';$('#hint').hidden=true;
 wake();
 const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,180));
 idle(()=>{if(page!==n||navigator.connection?.saveData)return;
   const next=deck[n];if(!next)return;
   const urls=[...next.plates.map(x=>'drawings/'+x+'.webp'),...next.photos.slice(0,1).map(x=>fileImage(x))];
   for(const u of urls){const preload=new Image();preload.fetchPriority='low';preload.src=u}
 });
}
function backTo(){if(back.length)draw(back.pop());else if(page>1)draw(page-1)}
function describe(s){
 if(s.kind==='chapter')return s.title;
 if(s.kind==='photo'||s.kind==='photo-plan')return s.title.replace('　',' ');
 if(s.kind==='detail')return s.title.split('　')[0]+'图纸';
 return ({cover:'封面与短片',contents:'汇报目录',location:'江苏路街道区位','before-after':'街区更新前后',context:'江苏路与愚园路',master:'四巷与 33 个节点',compare:'四巷横剖面',credit:'设计与指导'})[s.kind]||s.title;
}
function makeIndex(){
 $('#index-list').innerHTML=groups.map((g,j)=>{
  const labels=deck.slice(g.a-1,g.b).map((s,k)=>{
    const n=g.a+k;
    return `<button data-select="${n}" aria-label="第 ${n} 页 ${s.title}"><span>${two(n)}</span><span>${describe(s)}</span></button>`
  }).join('');
  const src=g.photo==='network'?'assets/network.webp':fileImage(g.photo,true);
  return `<section data-lane="${j-1}" class="index-group"><button class="group-title" data-indexgoto="${g.a}" tabindex="-1"><img alt="" src="${src}" loading="lazy"><h3>${g.t}</h3></button><div>${labels}</div></section>`;
 }).join('');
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
 const map={ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1};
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
 const k=e.key.toLowerCase();
 if(/^[0-9]$/.test(k)){e.preventDefault();numberBuffer=(numberBuffer+k).slice(-2);nudge('转到第 '+numberBuffer+' 页　↵');clearTimeout(numberTimer);numberTimer=setTimeout(numericJump,1200);return}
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
   else draw(page+step);return
 }
 if(['o','f','b','home','end','m','v','+','=','z','?','/'].includes(k))e.preventDefault();else return;
 if(k==='o'||k==='?'||k==='/')overview();
 if(k==='b')backTo();
 if(k==='f')fullscreen();
 if(k==='home')draw(1,{fromIndex:true});
 if(k==='end')draw(count,{fromIndex:true});
 if(k==='m')draw(6,{jump:true});
 if(k==='v'){if(page===1)toggleCover();else if($('#clip'))toggleFilm()}
 if(['+','=','z'].includes(k)){const b=$('[data-plate],[data-photo]',root);if(b)b.click()}
}
document.addEventListener('keydown',onKey);
document.addEventListener('fullscreenchange',fullState);
document.addEventListener('webkitfullscreenchange',fullState);
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('video',root)?.pause()});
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
