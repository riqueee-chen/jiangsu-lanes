"use strict";
/* One set of source plates for the printed index, mapped nodes and book chapters. */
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
   <button class="plate-image" data-plate="${c}" aria-label="放大${drawingName(c)}"><img loading="lazy" decoding="async" src="${plateSrc(c)}" width="${q.w}" height="${q.h}" alt="${drawingName(c)}">${formerDrawing(c)}<i>${icon('expand')}</i></button>
   <figcaption>${caption?`<span>${q.t}</span>`:''}${formerKey(c)}<div data-ruler="${c}"></div></figcaption>
  </figure>`;
}
function streetFigure(n) {
 const key=plateKey(n),q=plates[key];
 const pins=q.pins.map(pin=>{
    const {i}=pin,x=pin.px??pin.x,y=pin.py??pin.y;
    const h=q.plan?q.h/q.w:427/960,t=((y-.5)*q.h/q.w/h+.5)*100;
    const title=mark(i)+' '+nodeById[i].t;
    return `<a class="street-pin${q.nativeKey?' native-mark':''}" data-lane="${nodeById[i].l}" href="#node-${i}" aria-label="查看${title}" title="${title}" style="left:${x*100}%;top:${t}%"><span>${mark(i)}</span></a>`;
 }).join('');
 return `<figure class="drawing-plate">
   <div class="street-viewport" style="aspect-ratio:${q.plan?q.w+`/`+q.h:`960/427`}">
    <button class="plate-image" data-plate="${key}" type="button" aria-label="放大${q.t}">
     <img loading="lazy" decoding="async" width="${q.w}" height="${q.h}" alt="${q.t}" src="${'drawings/'+key+'-wide.webp'+(q.wideRevision&&location.protocol!=='file:'?'?v='+q.wideRevision:'')}" srcset="${plateSrc(key,'thumbnail')} 675w, ${'drawings/'+key+'-wide.webp'+(q.wideRevision&&location.protocol!=='file:'?'?v='+q.wideRevision:'')} 1680w, ${plateSrc(key)} ${q.w}w" sizes="(min-width: 1800px) 1710px, 95vw">
     <i>${icon('expand')}</i>
    </button>${pins}
   </div>
   <figcaption><span>${q.t}</span><div data-ruler="${key}"></div></figcaption>
 </figure>`;
}
/* The bar measures against the full uncropped image. At high magnification a shorter round distance keeps all marks visible. */
function drawRulers(){
 const map=$('#location-map');
 const street=$('.street-viewport');
 if(street&&street.offsetWidth){
  const q=plates[$('.plate-image',street).dataset.plate];
  layOutStreet(street,q,street.offsetWidth,q.plan?q.w/q.h:960/427);
 }
 ruler($('#master-ruler'),map.clientWidth,'d06',125);
 $$('[data-ruler]').forEach(el=>{
  if(!plates[el.dataset.ruler]?.m)return;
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
const fromTalk=Number(new URLSearchParams(location.search).get('from'));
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
 return nodes.map(n=>`<button class="marker" type="button" data-lane="${n.l}" data-pin="${n.i}" style="left:${n.x*100}%;top:${n.y*100}%" title="${mark(n.i)} ${n.t}" aria-label="${mark(n.i)} ${n.t}" aria-pressed="${selected===n.i}"><span>${mark(n.i)}</span></button>`).join('');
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
   key.innerHTML=list.map(v=>`<button data-key="${v.i}" aria-pressed="false"><span>${mark(v.i)}</span>${v.t}</button>`).join('');
 }
 $$('button',key).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===id)));
 const dest=`<span><b>${mark(id)}</b>${n.t}</span><a href="#${feature?'node-'+id:c.slug}">${feature?'查看节点':'查看'+c.lane}</a>`;
 $('#destination').dataset.lane=n.l;$('#destination').innerHTML=dest;
 $('#viewer-map-choice').dataset.lane=n.l;$('#viewer-map-choice').innerHTML=dest;
}
selectPin(selected);
$('#map-tabs').onclick=e=>{const b=e.target.closest('button');if(b)selectPin(chapter[+b.dataset.group].lead)};
$('#map-key').onclick=e=>{const b=e.target.closest('[data-key]');if(b)selectPin(b.dataset.key)};
$('.markers').onclick=e=>{const b=e.target.closest('[data-pin]');if(b)selectPin(b.dataset.pin)};
const originalContexts=[
 {title:'街道区位',ids:[1],caption:'江苏路街道的设计范围约 1.50 平方公里，27 个地块的净面积合计 134.16 公顷。江苏路和愚园路穿过街区。'},
 {title:'更新前后',ids:[2,3],caption:'黑色标出本次更新涉及的建筑。改造保留成片里弄，沿街增设研发场所、便民店铺和照护设施。'},
 {title:'沿街节点',ids:[4,5],caption:'市三女中的门房设借阅窗和展示窗。愚园路街角的花池顺着路缘转弯，行人可从花池之间走向路口。'},
 {title:'四巷横剖面',ids:[30,31,32,33],caption:'在同一比例下比较四处街道。图中尺寸为剖切处两侧建筑首层外墙的间距。'}
];
const contexts=SEQUENCE.filter(s=>['location','people','before-after','route','study','context','compare'].includes(s.kind)).map(s=>{
 const old=originalContexts[['location','before-after','context','compare'].indexOf(s.kind)];
 if(old)return {...old,page:s.p};
 const caption=s.kind==='people'?s.notes.slice(1).join(''):s.copy;
 return {title:s.tag||s.title,ids:s.plates.map(i=>+i.slice(1)),caption,page:s.p}
});
$('#context-nav').innerHTML=contexts.map((d,j)=>`<button data-context="${j}">${d.title}</button>`).join('');
function contextTab(i){
 planTab=i;const q=contexts[i];
 $('#context').classList.toggle('show-route',q.ids.includes(145));
 $$('#context-nav button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('#context').innerHTML=`<p>${q.caption}</p><div class="group-views" data-cols="${q.ids.length}">${q.ids.map(v=>panel(v)).join('')}</div>`;
 drawRulers();
}
$('#context-nav').onclick=e=>{const b=e.target.closest('button');if(b)contextTab(+b.dataset.context)};
contextTab(0);
$('#lane-pickers').innerHTML=chapter.map((c,j)=>`<a href="#${c.slug}" data-lane="${j}"><i></i><b>${c.lane}</b><span>${c.author}</span></a>`).join('');
function nodePart(id){
 const f=features[id],n=nodeById[id],c=chapter[n.l];
 return `<article id="node-${id}" class="node">
   <div class="node-img${photos[id]?'':' node-drawing'}">${photos[id]?photoButton(id):panel(f.plates[1])}</div>
   <div class="node-info">
      ${districtInset(id,true)}
      <h4><span class="ink-num">${mark(id)}</span>${n.t}</h4>
      <span lang="en">${f.en}</span>
      <p>${f.copy}</p>
      <a class="node-talk" href="index.html#node-${id}">汇报第 ${n.p} 页 ↗</a>
      <div class="node-tools">${f.plates.map(i=>plateButton(i,i===f.exploded?'爆炸斜轴测':plates[plateKey(i)].t.replace(n.t,'').trim()||'平面')).join('')}
      ${f.extra?`<button class="plain text-btn" data-photo="${f.extra}">${icon('lens')}${photoName(f.extra)}</button>`:''}
      ${hasFilm(id)?`<a class="plain text-btn" href="#film-${id}">${icon('play')}空间短片</a>`:''}</div>
   </div>
 </article>`;
}
function streetTab(j){
 const c=chapter[lane];
 $$('#street-menu button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
 const dest=$('#street-content');
 const streetId=c.plan?[c.plan,c.pano][j]:[c.pano][j];
 dest.className=streetId?'panorama':'cross-view';
 if(streetId){
  dest.innerHTML=streetFigure(streetId);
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
   <div class="lane-shortcuts">${c.featured.map(k=>`<a href="#node-${k}"><b>${mark(k)}</b>${nodeById[k].t}</a>`).join('')}</div>
   </div>
   <div id="street-menu" class="context-nav" aria-label="街道图">${c.plan?'<button>街道平面</button>':''}<button>街道斜轴测</button><button>街道剖轴测</button></div>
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
const groupIds=[...new Set(SEQUENCE.filter(s=>!s.lane&&s.kind!=='compare').flatMap(s=>s.plates.map(k=>+k.slice(1))))];
const lists=[groupIds,...chapter.map(c=>c.list),drawingOrder().map(k=>+k.slice(1))];
$('#sheet-filter').innerHTML=categories.map((name,i)=>`<button data-list="${i}">${name}<sup>${lists[i].length}</sup></button>`).join('');
function listPlates(i){
 filter=i;
 $$('#sheet-filter button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('#sheet-list').innerHTML=lists[i].map(k=>{
    const key=plateKey(k),p=plates[key];
    return `<button class="sheet" data-plate="${key}"><div><img loading="lazy" decoding="async" src="${plateSrc(key,'thumbnail')}" alt="" width="${p.w}" height="${p.h}">${formerDrawing(key)}${icon('expand')}</div><span><small>${sheetNumber(key)}</small>${p.t}</span>${formerKey(key)}</button>`;
 }).join('');
}
$('#sheet-filter').onclick=e=>{const b=e.target.closest('button');if(b)listPlates(+b.dataset.list)};
listPlates(0);
$('#authors').innerHTML=chapter.map((c,j)=>`<a data-lane="${j}" href="#${c.slug}"><span>${c.lane}</span>${c.author}</a>`).join('');
function route(fromClick=false){
 const dest=location.hash.slice(1)||'home';
 let target=dest;
 const i=chapter.findIndex(c=>[c.slug,c.slug+'-plan',c.slug+'-axo',c.slug+'-cut'].includes(dest));
 if(dest==='route'){
   contextTab(contexts.findIndex(q=>q.title==='技术路线'));target='context-nav';
 }else if(dest==='context'){
   contextTab(Math.max(0,contexts.findIndex(q=>q.page===fromTalk)));target='context-nav';
 }else if(i>=0){
   showLane(i);
   const c=chapter[i];
   if(dest.endsWith('-cut'))streetTab(c.plan?2:1);
   else if(c.plan&&dest.endsWith('-axo'))streetTab(1);
   selectPin(c.lead);target=dest===c.slug?'lanes':'street-menu';
 }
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


if(Number.isInteger(fromTalk)&&fromTalk>=1&&fromTalk<=SEQUENCE.length){
 const jump=document.querySelector('#talk-open');jump.href='index.html#slide-'+two(fromTalk);
 jump.textContent='返回汇报';
}
