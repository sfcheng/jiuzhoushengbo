'use strict';
let heroGallery=null;
// The roster and turnaround use the same source images as the in-game faces.
function openHeroGallery(first=2,initialMode='model'){
 if(heroGallery)return;
 heldKeys.clear();drag=null;
 const page=document.createElement('dialog');
 page.id='heroGallery';
 page.setAttribute('aria-label','英雄图鉴');
 page.innerHTML=`
 <header><h2>英雄图鉴</h2>
  <div class="gallerySwitch"><button data-mode="model">立体模型</button><button data-mode="tripo">Tripo 试作</button><button data-mode="ride">骑乘</button><button data-mode="art">原画三视图</button></div>
  <button class="galleryBack">‹　返回</button></header>
 <div class="galleryRoom">
  <div class="galleryStage"><div class="galleryHalo"></div></div>
  <div class="galleryLegend" aria-live="polite"></div>
  <div class="galleryTools">
   <button class="ridePlay" hidden>暂停</button><button data-frame="horse" hidden>坐骑</button><button data-frame="face">面容</button><button data-frame="bust">半身</button><button data-frame="full">全身</button>
   <div><button aria-label="缩小" data-zoom="1.15">−</button><button aria-label="放大" data-zoom=".87">＋</button></div>
   <button data-frame="reset">复位</button>
  </div>
  <div class="galleryArt" hidden><div></div></div>
  <div role="status" class="galleryNotice"></div>
  <small class="galleryHint">拖动旋转　·　滚轮缩放　·　← → 切换英雄</small>
 </div>
 <nav aria-label="选择英雄">${names.map((name,i)=>`<button aria-label="${factions[i][0]} ${name}">
  <canvas width="384" height="384"></canvas><span>${name}</span></button>`).join('')}</nav>`;
 document.body.append(page);
 const find=s=>page.querySelector(s),stageBox=find('.galleryStage'),art=find('.galleryArt'),
  cards=[...page.querySelectorAll('nav button')],modes=page.querySelectorAll('[data-mode]'),
  scene=new T.Scene(),lens=new T.PerspectiveCamera(28,1,.02,18);
 let current=first,model,frame=0,grip=null,yaw,pitch,span,mode=initialMode,view;
 let horseClose=false,cycle=null,elapsed=0,lastTime=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function lamp(color,strength,x,y,z){
  const l=new T.DirectionalLight(color,strength);
  l.position.set(x,y,z);scene.add(l)
 }
 scene.add(new T.HemisphereLight('#fff6ee','#b4a596',1.58));
 lamp('#ffecd3',2.28,-3,4,5);
 lamp('#c2e1fa',.64,4,1,2);
 lamp('#ffe5ba',3.5,2,3,-4);
 function render(ms){
  frame=0;
  if(mode==='art'||!page.open)return;
  if(cycle&&playing){
   elapsed+=lastTime?Math.min(ms-lastTime,100)*.001:0;lastTime=ms;
   cycle.sample(elapsed*cycle.stride*1.8,Math.min(1,elapsed*3.5));
   model.position.z=0;refresh()
  }
  const w=stageBox.clientWidth,h=stageBox.clientHeight;
  if(!w||!h)return;
  if(view.domElement.clientWidth!==w||view.domElement.clientHeight!==h)view.setSize(w,h);
  lens.aspect=w/h;lens.updateProjectionMatrix();
  // Slide from eye level to the centre of the body as we pull back.
  const head=1.614-.16*clamp((span-.43)/.62,0,1);
  const full=clamp((span-1.05)/1.19,0,1);
  const crest=(current===4 ? .138 : current===5 ? .045 : 0)*clamp((span-.56)/.49,0,1);
  const focusY=cycle?2.31-.985*clamp((span-.65)/2.85,0,1):head+(crest+(mode==='tripo'?.05:0))*(1-full)-.435*full;
  stageBox.classList.toggle('whole',span>1.94);
  const d=span/(2*Math.tan(lens.fov*PI/360)*Math.min(1,lens.aspect/.86));
  const aim=vec(0,focusY,0);
  if(horseClose&&cycle){
   const {neck,torso}=model.rig;
   aim.set(0,.45,.49).applyQuaternion(neck.quaternion).add(neck.position)
       .applyQuaternion(torso.quaternion).add(torso.position)
  }
  lens.position.set(d*sin(yaw)*cos(pitch),d*sin(pitch),d*cos(yaw)*cos(pitch)).add(aim);
  lens.lookAt(aim);
  const cut=foregroundLimit.value;
  try{foregroundLimit.value=0;view.render(scene,lens)}
  finally{foregroundLimit.value=cut}
 }
 function refresh(){if(!frame&&page.open)frame=requestAnimationFrame(render)}
 function zoomBy(factor){span=clamp(span*factor,cycle?.68:.36,cycle?4.8:2.58);refresh()}
 function preset(name){
  horseClose=name==='horse';
  find('.galleryLegend').hidden=horseClose;
  if(name==='reset'){yaw=-.22;pitch=.045}
  span=name==='face'?.47:name==='full'?2.4:1.05;
  if(mode==='ride'){
   if(name==='reset'){yaw=-1.04;pitch=.09}
   span=name==='face'?1.13:name==='bust'?1.95:3.56;
   if(horseClose){yaw=-.95;pitch=.075;span=1.17}
  }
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
 const trial=find('[data-mode="tripo"]'),notice=find('.galleryNotice');
 const ride=find('[data-mode="ride"]'),playButton=find('.ridePlay');
 let lu=null,loading=false;
 function releaseHorse(){
  if(!cycle)return;
  lu.removeFromParent();lu.position.set(0,0,0);
  lu.traverse(o=>{
   if(o.isSkinnedMesh){o.skeleton.pose();o.morphTargetInfluences.fill(0)}
  });
  scene.remove(model);clean(model);model=null;cycle=null;lastTime=0
 }
 function mount(){
  const horse=mountedHero(2,lu,true);
  cycle=gallopCycle(horse,d=>vec(0,0,d),()=>0,()=>0,[0,100]);
  elapsed=0;lastTime=0;
  cycle.sample(0,0);
  return horse
 }
 function setPlaying(on){
  playing=on;lastTime=0;
  playButton.textContent=playing?'暂停':'奔跑';
  refresh()
 }
 playButton.onclick=()=>setPlaying(!playing);

 function prepareLu(){
  if(loading)return;
  loading=true;
  loadLuModel().then(root=>{
   if(!page.open){disposeLuModel(root);return}
   lu=root;
   if(mode==='tripo'||mode==='ride')select(current)
  }).catch(err=>{
   console.error('Lu Jinghong preview',err);
   if(page.open&&(mode==='tripo'||mode==='ride'))notice.textContent='试作模型加载失败，请切换至立体模型'
  }).finally(()=>loading=false)
 }
 function select(i){
  current=(i+names.length)%names.length;
  ride.hidden=trial.hidden=current!==2;
  if(trial.hidden&&(mode==='tripo'||mode==='ride')){mode='model';preset('reset')}
  if(mode!=='ride')releaseHorse();
  find('[data-frame="horse"]').hidden=playButton.hidden=mode!=='ride'||!lu;
  modes.forEach(m=>m.setAttribute('aria-pressed',m.dataset.mode===mode));
  notice.textContent='';
  cards.forEach((c,j)=>c.setAttribute('aria-pressed',j===current));
  const [sect,city]=factions[current];
  find('.galleryLegend').innerHTML=`<div>${badge(current)} ${sect}</div><h3>${names[current]}</h3><p>${city}</p>`;
  if(mode==='art'){setArt();return}
  if(cycle){refresh();return}
  const preview=mode==='tripo'||mode==='ride';
  if(model&&(preview?model!==lu:model===lu||model.userData.heroIndex!==current)){
   scene.remove(model);
   if(model!==lu)clean(model);
   model=null
  }
  if(preview&&!lu){
   notice.textContent='正在载入陆惊鸿试作模型…';
   prepareLu()
  }else if(!model){
   model=mode==='ride'?mount():preview?lu:traveler(current,true,-1,true);
   model.userData.heroIndex=current;
   scene.add(model)
  }
  refresh()
 }
 function switchMode(next){
  const reset=(mode==='ride')!==(next==='ride');
  if(next==='ride'&&mode!=='ride'&&model===lu){scene.remove(lu);model=null}
  mode=next;
  if(reset)preset('reset');
  page.classList.toggle('artMode',mode==='art');
  art.hidden=mode!=='art';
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
  releaseHorse();
  if(lu){scene.remove(lu);disposeLuModel(lu)}
  clean(scene);page.close();page.remove();heroGallery=null;
  if(['#heroes','#tripo','#ride','#steed'].includes(location.hash))history.replaceState(null,'',location.href.split('#')[0])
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
 page.focus();
 observer.observe(stageBox);
 // Share the existing unit preview context. The campaign canvas stays untouched.
 try{view=modelRenderer??=new T.WebGLRenderer({antialias:true,alpha:true})}
 catch{modes[0].disabled=trial.disabled=ride.disabled=true;mode='art'}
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
 setPlaying(playing);preset('reset');switchMode(mode);
 if(location.hash==='#steed'&&mode==='ride')preset('horse');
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
