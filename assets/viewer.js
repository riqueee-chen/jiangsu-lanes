"use strict";
(()=>{
 const dlg=$('#viewer'),canvas=$('#canvas'),art=$('#art'),image=$('#art-img'),pinLayer=$('#art-pins'),status=$('#load-state');
 const pointers=new Map();
 const talk=window.talkReader;
 let current='',order=[],baseX=1,baseY=1,zoom=1,tx=0,ty=0,start=null,maxZoom=8,moved=false,pointerAt=0,lastTouch=0,invoker=null,token=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const stepSize=1.42;
 const defaultHint=$('.gesture-hint',dlg).textContent;
 const locationBar=$('.district-actions',dlg),snap=$('[data-action="focus-site"]',locationBar);
 function centerOnSite(){
   const a=districtPlan.items[districtId(current)];if(!a)return;
   if(zoom>1.001){fit(true);return}
   zoom=Math.min(6,maxZoom);
   tx=(.5-a.x/districtPlan.w)*baseX*zoom;ty=(.5-a.y/districtPlan.h)*baseY*zoom;put();
 }
 function put(){
   const width=baseX*zoom,height=baseY*zoom;
   const maxX=Math.max(0,(width-canvas.clientWidth)/2),maxY=Math.max(0,(height-canvas.clientHeight)/2);
   tx=clamp(tx,-maxX,maxX);ty=clamp(ty,-maxY,maxY);
   if(plates[current]?.former){
     const ink=Math.min(2.7,1.25+.32*Math.log2(zoom));
     art.style.setProperty('--view-ink',ink+'px');
     art.style.setProperty('--view-dash',5.4*ink+'px '+2.9*ink+'px');
     art.style.width=width+'px';art.style.height=height+'px';
   }
   art.style.transform=`translate3d(${tx}px,${ty}px,0) translate(-50%,-50%) scale(${plates[current]?.former?1:zoom})`;
   pinLayer.style.setProperty('--reverse',Math.min(1,28/Math.min(28,baseX*.0335)/zoom));
   canvas.classList.toggle('draggable',zoom>1.001);
   if(districtId(current)){
     snap.textContent=zoom>1.001?'完整街区':'定位细部';
     art.style.setProperty('--red-keyline',Math.min(2.1,Math.max(0,(3.5-zoom)*.75))+'px');
   }
   $('.zoom-value').textContent=Math.round(zoom*100)+'%';
   $('[data-action="in"]').disabled=zoom>=maxZoom-.001;
   $('[data-action="out"]').disabled=zoom<1.001;
   if(current==='d06')placePins(pinLayer,width,Math.min(28,width*.0335));
   if(plates[current]?.m)ruler($('#viewer-ruler'),width,current,Math.min(170,canvas.clientWidth*(current==='d06'?.29:.44)));
 }
 function fit(reset=true){
   if(!dlg.open)return;
   const plate=plates[current],pair=districtId(current)?[districtPlan.w,districtPlan.h]:photos[current]||[1750,1307];
   const width=plate?.w||pair[0],height=plate?.h||pair[1];
   const margin=innerWidth<650?4:18;
   const scale=Math.min((canvas.clientWidth-margin*2)/width,(canvas.clientHeight-margin*2)/height);
   if(!(scale>0))return;
   baseX=width*scale;baseY=height*scale;
   maxZoom=Math.min(18,Math.max(5,3/scale));
   art.style.width=baseX+'px';art.style.height=baseY+'px';
   if(reset){zoom=1;tx=0;ty=0}
   if(current==='d06')pinLayer.style.setProperty('--marker',Math.min(baseX*.0335,28)+'px');
   put();
 }
 function zoomAt(q,x=0,y=0){
   q=clamp(q,1,maxZoom);
   const ratio=q/zoom;
   tx=x-(x-tx)*ratio;ty=y-(y-ty)*ratio;zoom=q;put();
 }
 function show(id){
   pointers.clear();start=null;canvas.classList.remove('moving');
   current=id;const serial=++token;
   const p=plates[id];const isMap=id==='d06';
   const key=districtId(id),a=nodeById[key];
   dlg.classList.toggle('reading-district',!!key);
   locationBar.hidden=!key;
   $('.gesture-hint',dlg).textContent=key?'← →　切换节点　　 L　返回':defaultHint;
   $$('.district-ink',art).forEach(el=>el.remove());
   $$('.former-drawing',art).forEach(el=>el.remove());
   $$('#reader-extras .former-key').forEach(el=>el.remove());
   if(p?.former){
     art.insertAdjacentHTML('beforeend',formerDrawing(id));
     $('#reader-extras').insertAdjacentHTML('beforeend',formerKey(id));
   }
   if(key){
     art.insertAdjacentHTML('beforeend',districtInk(key));
     $('#district-jump').innerHTML=talk?`<button data-go="${a.p}">查看节点 ↗</button>`:`<a href="#node-${key}">查看节点 ↗</a>`;
   }
   $('#viewer-name').textContent=key?chapter[a.l].lane+'　'+a.t:p?.t||photoName(id);
   $('#viewer-index').textContent=key?mark(key):p?'图纸 '+sheetNumber(id):nodeById[id]?mark(id):'';
   $('#viewer-index').hidden=!$('#viewer-index').textContent;
   $('#viewer-order').textContent=two(order.indexOf(id)+1)+' / '+two(order.length);
   $$('.pager button').forEach(b=>b.disabled=order.length<2);
   $('#reader-extras').hidden=!p||!p.m;
   $('#viewer-map-choice').hidden=!isMap;
   dlg.classList.toggle('reading-plate',!!p);
   dlg.classList.toggle('reading-map',isMap);
   delete pinLayer.dataset.mix;
   pinLayer.innerHTML=isMap?markers():'';
   pinLayer.hidden=!isMap;
   $$('.print-index',art).forEach(el=>el.remove());
   if(p?.nativeKey)for(const a of p.pins){
     const m=document.createElement('span');m.className='print-index';
     m.setAttribute('aria-hidden','true');m.style.left=a.px*100+'%';m.style.top=a.py*100+'%';m.textContent=mark(a.i);art.appendChild(m);
   }
   if(isMap)selectPin(selected);
   image.alt=p?.former?drawingName(id):$('#viewer-name').textContent+(key?'，江苏路街道图底。深红为'+districtPlan.items[key].kind:'');
   status.textContent='';status.hidden=false;
   art.style.visibility='hidden';
   if(p)$('#viewer-ruler').innerHTML='';
   const payload=key?districtFile:p?plateSrc(id):fileImage(id);
   const timer=setTimeout(()=>{if(serial===token&&!image.complete)status.textContent='正在载入原图…'},350);
   const done=()=>{
     if(serial!==token)return;
     clearTimeout(timer);status.hidden=true;art.style.visibility='visible';fit(false);
   };
   image.onload=done;
   image.onerror=()=>{clearTimeout(timer);if(serial===token){status.hidden=false;status.textContent='图纸没有载入，请关闭后重新打开。'}};
   image.src=payload;
   fit();if(image.complete&&image.naturalWidth>0)done();
 }
 function open(id,items,trigger){
   if(dlg.open)return;
   invoker=trigger;order=items;
   if(talk)talk.prepare();else{player.pause();intro.pause();closeMenu();}dlg.returnValue='';document.documentElement.classList.add('modal-open');
   dlg.showModal();
   show(id);
 }
 function moveBy(step){if(order.length<2)return;show(order[(order.indexOf(current)+step+order.length)%order.length]);}
 function action(name){
   if(name==='focus-site')centerOnSite();
   if(name==='close')dlg.close();
   if(name==='in')zoomAt(zoom*stepSize);
   if(name==='out')zoomAt(zoom/stepSize);
   if(name==='fit')fit(true);
   if(name==='prev')moveBy(-1);
   if(name==='next')moveBy(1);
 }
 document.addEventListener('click',e=>{
   if(e.defaultPrevented)return;
   const loc=e.target.closest('[data-district]');
   if(loc){open(districtKey(loc.dataset.district),nodes.map(a=>districtKey(a.i)),loc);return}
   const p=e.target.closest('[data-plate]'),ph=e.target.closest('[data-photo]');
   if(p){
     const key=p.dataset.plate;
     const items=talk?talk.group(key):p.closest('#sheet-list')?lists[filter].map(plateKey):p.closest('.node')?features[p.closest('.node').id.slice(5)].plates.map(plateKey):p.closest('#lane-body')?chapter[lane].list.map(plateKey):p.closest('#context')?contexts[planTab].ids.map(plateKey):['d06','d01','d02','d03','d04','d05'];
     open(key,items,p);
   }else if(ph){
     if(ph.id==='cover-open'&&swiped)return;
     const key=ph.dataset.photo;
     open(key,talk?talk.group(key):key==='roadmap'?['roadmap']:ph.id==='cover-open'?chapter.map(c=>c.lead):gallery,ph);
   }
 });
 dlg.addEventListener('close',()=>{
   document.documentElement.classList.remove('modal-open');pointers.clear();start=null;
   token++;art.style.visibility='hidden';image.removeAttribute('src');image.onload=null;image.onerror=null;
   if(dlg.returnValue!=='navigate'&&invoker?.isConnected){invoker.focus({preventScroll:true});if(talk)talk.resume()}
 });
 dlg.addEventListener('click',e=>{
   const b=e.target.closest('[data-action]');if(b)action(b.dataset.action);
   const pin=e.target.closest('[data-pin]');
   if(pin&&(!moved||e.detail===0)){selectPin(pin.dataset.pin)}
 });
 dlg.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   const k=e.key;
   // Safari reserves Escape for leaving fullscreen. Z closes just the drawing.
   if(k.toLowerCase()==='z'||(districtId(current)&&k.toLowerCase()==='l')){
    e.preventDefault();e.stopPropagation();
    if(!e.repeat)dlg.close();
    return;
   }
   if(talk&&!districtId(current)&&zoom>1.001&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();tx+=k==='ArrowLeft'?90:-90;put();return}
   const name={'+':'in','=':'in','-':'out','0':'fit','ArrowLeft':'prev','ArrowRight':'next'}[k];
   if(name){e.preventDefault();if(e.shiftKey&&k.startsWith('Arrow')){tx+=k==='ArrowLeft'?85:-85;put()}else action(name)}
   if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();ty+=k==='ArrowUp'?85:-85;put();}
 });
 const relative=(x,y)=>{const r=canvas.getBoundingClientRect();return [x-r.left-r.width/2,y-r.top-r.height/2]};
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();if(e.deltaY===0)return;
   const dy=clamp(e.deltaY*(e.deltaMode===1?14:1),-160,160);
   zoomAt(zoom*Math.exp(-dy*(e.ctrlKey?.009:.0026)),...relative(e.clientX,e.clientY));
 },{passive:false});
 function gesture(){
   const a=Array.from(pointers.values());
   if(!a.length)return null;
   const first=a[0],second=a[1]||first;
   const [x,y]=relative((first.x+second.x)/2,(first.y+second.y)/2);
   return {x,y,d:Math.max(1,Math.hypot(first.x-second.x,first.y-second.y)),tx,ty,zoom};
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   if(!pointers.size){moved=false;pointerAt=performance.now()}
   (e.target.closest('[data-pin]')||canvas).setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});start=gesture();
   if(pointers.size>1)moved=true;
 });
 canvas.addEventListener('pointermove',e=>{
   if(!start||!pointers.has(e.pointerId))return;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const pos=gesture();
   const dx=pos.x-start.x,dy=pos.y-start.y;
   if(!moved&&Math.hypot(dx,dy)<4)return;
   moved=true;canvas.classList.add('moving');
   zoom=clamp(start.zoom*(pointers.size>1?pos.d/start.d:1),1,maxZoom);
   tx=pos.x-(start.x-start.tx)*(zoom/start.zoom);
   ty=pos.y-(start.y-start.ty)*(zoom/start.zoom);
   put();
 });
 function stop(e){
   if(!pointers.has(e.pointerId))return;
   if(e.type==='pointerup'&&start&&pointers.size===1&&e.pointerType==='touch'){
     const [x,y]=relative(e.clientX,e.clientY);
     if(!moved&&!e.target.closest('[data-pin]')){
       const t=Date.now();if(t-lastTouch<280){zoomAt(zoom<=1.01?2.4:1,x,y);lastTouch=0}else lastTouch=t;
     }else if(zoom===1&&start.zoom===1&&Math.abs(x-start.x)>75&&Math.abs(y-start.y)<55&&performance.now()-pointerAt<650&&order.length>1){
       moveBy(x<start.x?1:-1);
     }
   }
   pointers.delete(e.pointerId);start=gesture();
   if(!start)canvas.classList.remove('moving');
 }
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,stop));
 canvas.addEventListener('dblclick',e=>{
   if(!e.target.closest('[data-pin]')&&e.sourceCapabilities?.firesTouchEvents!==true)zoomAt(zoom>1.001?1:2.45,...relative(e.clientX,e.clientY));
 });
 new ResizeObserver(()=>{if(dlg.open)fit(false)}).observe(canvas);
})();
