'use strict';
let heroGallery=null;
// The roster and turnaround use the same source images as the in-game faces.
function openHeroGallery(first=2){
 if(heroGallery)return;
 heldKeys.clear();drag=null;
 const page=document.createElement('dialog');
 page.id='heroGallery';
 page.setAttribute('aria-label','英雄图鉴');
 page.innerHTML=`
 <header><h2>英雄图鉴</h2>
  <div class="gallerySwitch"><button data-mode="model">立体模型</button><button data-mode="art">原画三视图</button></div>
  <button class="galleryBack">‹　返回</button></header>
 <div class="galleryRoom">
  <div class="galleryStage"><div class="galleryHalo"></div></div>
  <div class="galleryLegend" aria-live="polite"></div>
  <div class="galleryTools">
   <button data-frame="face">面容</button><button data-frame="bust">半身</button><button data-frame="full">全身</button>
   <div><button aria-label="缩小" data-zoom="1.15">−</button><button aria-label="放大" data-zoom=".87">＋</button></div>
   <button data-frame="reset">复位</button>
  </div>
  <div class="galleryArt" hidden><div></div></div>
  <small class="galleryHint">拖动旋转　·　滚轮缩放　·　← → 切换英雄</small>
 </div>
 <nav aria-label="选择英雄">${names.map((name,i)=>`<button aria-label="${factions[i][0]} ${name}">
  <canvas width="384" height="384"></canvas><span>${name}</span></button>`).join('')}</nav>`;
 document.body.append(page);
 const find=s=>page.querySelector(s),stageBox=find('.galleryStage'),art=find('.galleryArt'),
  cards=[...page.querySelectorAll('nav button')],modes=page.querySelectorAll('[data-mode]'),
  scene=new T.Scene(),lens=new T.PerspectiveCamera(28,1,.02,18);
 let current=first,model,frame=0,grip=null,yaw,pitch,span,mode='model',view;
 function lamp(color,strength,x,y,z){
  const l=new T.DirectionalLight(color,strength);
  l.position.set(x,y,z);scene.add(l)
 }
 scene.add(new T.HemisphereLight('#fff6ee','#b4a596',1.58));
 lamp('#ffecd3',2.28,-3,4,5);
 lamp('#c2e1fa',.64,4,1,2);
 lamp('#ffe5ba',3.5,2,3,-4);
 function render(){
  frame=0;
  if(mode!=='model'||!page.open)return;
  const w=stageBox.clientWidth,h=stageBox.clientHeight;
  if(!w||!h)return;
  if(view.domElement.clientWidth!==w||view.domElement.clientHeight!==h)view.setSize(w,h);
  lens.aspect=w/h;lens.updateProjectionMatrix();
  // Slide from eye level to the centre of the body as we pull back.
  const head=1.614-.16*clamp((span-.43)/.62,0,1);
  const full=clamp((span-1.05)/1.19,0,1);
  const crest=(current===4 ? .138 : current===5 ? .045 : 0)*clamp((span-.56)/.49,0,1);
  const focusY=head+crest*(1-full)-.435*full;
  stageBox.classList.toggle('whole',span>1.94);
  const d=span/(2*Math.tan(lens.fov*PI/360)*Math.min(1,lens.aspect/.86));
  lens.position.set(d*sin(yaw)*cos(pitch),focusY+d*sin(pitch),d*cos(yaw)*cos(pitch));
  lens.lookAt(0,focusY,0);
  const cut=foregroundLimit.value;
  try{foregroundLimit.value=0;view.render(scene,lens)}
  finally{foregroundLimit.value=cut}
 }
 function refresh(){if(!frame&&page.open)frame=requestAnimationFrame(render)}
 function zoomBy(factor){span=clamp(span*factor,.36,2.58);refresh()}
 function preset(name){
  if(name==='reset'){yaw=-.22;pitch=.045}
  span=name==='face'?.47:name==='full'?2.4:1.05;
  refresh()
 }
 function setArt(){
  const strip=art.firstElementChild;
  strip.replaceChildren();
  const source=heroAtlases[current>>1].image;
  if(!source)return;
  const split=[491,511,490][current>>1],top=current%2?split:0,height=current%2?1024-split:split;
  for(let i=0;i<3;i++){
   const part=document.createElement('canvas');
   part.width=512;part.height=height;
   part.getContext('2d').drawImage(source,i*512,top,512,height,0,0,512,height);
   strip.append(part)
  }
  strip.style.setProperty('--ratio',1536/height);
  art.scrollTop=0
 }
 function select(i){
  current=(i+names.length)%names.length;
  cards.forEach((c,j)=>c.setAttribute('aria-pressed',j===current));
  const [sect,city]=factions[current];
  find('.galleryLegend').innerHTML=`<div>${badge(current)} ${sect}</div><h3>${names[current]}</h3><p>${city}</p>`;
  if(mode==='art'){setArt();return}
  if(model?.userData.heroIndex!==current){
   if(model){scene.remove(model);clean(model)}
   model=traveler(current,true,-1,true);
   model.userData.heroIndex=current;
   scene.add(model)
  }
  refresh()
 }
 function switchMode(next){
  mode=next;
  page.classList.toggle('artMode',mode==='art');
  art.hidden=mode!=='art';
  modes.forEach(m=>m.setAttribute('aria-pressed',m.dataset.mode===mode));
  select(current)
 }
 function close(){
  observer.disconnect();cancelAnimationFrame(frame);
  if(view){
   const canvas=view.domElement;
   canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=
    canvas.onlostpointercapture=canvas.ondblclick=canvas.onwheel=canvas.oncontextmenu=null;
   canvas.remove()
  }
  clean(scene);page.close();page.remove();heroGallery=null;
  if(location.hash==='#heroes')history.replaceState(null,'',location.href.split('#')[0])
 }
 const observer=new ResizeObserver(refresh);
 heroGallery={key(e){
  if(e.key==='Escape'){e.preventDefault();close()}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();select(current+(e.key==='ArrowLeft'?-1:1));
   if(cards.includes(document.activeElement))cards[current].focus()
  }
 }};
 find('.galleryBack').onclick=close;
 page.oncancel=e=>{e.preventDefault();close()};
 cards.forEach((card,i)=>card.onclick=()=>select(i));
 modes.forEach(m=>m.onclick=()=>switchMode(m.dataset.mode));
 page.querySelectorAll('[data-frame]').forEach(b=>b.onclick=()=>preset(b.dataset.frame));
 page.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoomBy(+b.dataset.zoom));
 page.showModal();
 observer.observe(stageBox);
 // Share the existing unit preview context. The campaign canvas stays untouched.
 try{view=modelRenderer??=new T.WebGLRenderer({antialias:true,alpha:true})}
 catch{modes[0].disabled=true;mode='art'}
 if(view){
  view.setPixelRatio(Math.min(devicePixelRatio*1.32,2));
  const canvas=view.domElement;
  stageBox.append(canvas);
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{grip=e;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
   if(grip?.pointerId!==e.pointerId)return;
   yaw-=(e.clientX-grip.clientX)*.01;
   pitch=clamp(pitch+(e.clientY-grip.clientY)*.005,-.42,.57);
   grip=e;refresh()
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>grip=null;
  canvas.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY>0?1.11:.9)};
  canvas.ondblclick=()=>preset('reset')
 }
 preset('reset');switchMode(mode);
 heroAtlases.forEach((atlas,index)=>{
  function paint(){
   if(!page.open)return;
   if(!atlas.image){requestAnimationFrame(paint);return}
   for(let i=index*2;i<index*2+2;i++){
    const [x,y]=faceStudy[i],ctx=cards[i].querySelector('canvas').getContext('2d');
    ctx.drawImage(atlas.image,x-205,y-161,410,410,0,0,384,384)
   }
   if(index===(current>>1)){if(mode==='art')setArt();else refresh()}
  }
  paint()
 })
}
