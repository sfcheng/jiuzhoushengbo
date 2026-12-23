'use strict';
let heroGallery=null;
// The roster and turnaround use the same source images as the in-game faces.
function openHeroGallery(first=2,initialMode='stand',slot=0){
 if(heroGallery)return;
 heldKeys.clear();drag=null;
 const page=document.createElement('dialog');
 page.id='heroGallery';
 page.setAttribute('aria-label','英雄图鉴');
 page.innerHTML=`
 <header><h2>英雄图鉴</h2>
  <div class="gallerySwitch"><button data-mode="stand">站姿</button><button data-mode="ride">骑乘</button><button data-mode="art">原画三视图</button></div>
  <button class="galleryBack">‹　返回</button></header>
 <div class="galleryRoom">
  <div class="galleryStage"><div class="galleryHalo"></div></div>
  <div class="lineup"></div><div class="galleryLegend" aria-live="polite"></div>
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
  const focusY=cycle?2.31-.985*clamp((span-.65)/2.85,0,1):head+(crest+.05)*(1-full)-.435*full;
  stageBox.classList.toggle('whole',span>1.94);
  const d=span/(2*Math.tan(lens.fov*PI/360)*Math.min(1,lens.aspect/.86));
  const aim=vec(0,focusY,0);
  if(horseClose&&cycle){
   const {neck,torso}=model.rig;
   const [y,z]=ridingRoster[current].focus;
   aim.set(0,y-1.42,z-.55).applyQuaternion(neck.quaternion).add(neck.position)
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
   if(horseClose){yaw=-.95;pitch=.075;span=current===1?1.62:1.28}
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
 const notice=find('.galleryNotice'),playButton=find('.ridePlay');
 let generation=0;
 function releaseModel(){
  generation++;
  if(model){scene.remove(model);clean(model);model=null}
  cycle=null;lastTime=0;elapsed=0;
  playButton.hidden=find('[data-frame="horse"]').hidden=true
 }
 function setPlaying(on){
  playing=on;lastTime=0;
  playButton.textContent=playing?'暂停':'奔跑';
  refresh()
 }
 playButton.onclick=()=>setPlaying(!playing);

 async function select(i){
  releaseModel();
  const request=generation;
  current=(i+names.length)%names.length;
  modes.forEach(m=>m.setAttribute('aria-pressed',m.dataset.mode===mode));
  cards.forEach((c,j)=>c.setAttribute('aria-pressed',j===current));
  const people=[names[current],...companions[current]];
  const list=find('.lineup');list.innerHTML=people.map((name,k)=>'<button aria-pressed="'+(k===slot)+'">'+name+'</button>').join('');
  list.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{slot=k;select(current)});
  list.hidden=mode==='art';modes[2].disabled=!!slot;
  const [sect,city]=factions[current],mounted=mode==='ride';
  const label=mounted?ridingRoster[current].name:city;
  find('.galleryLegend').innerHTML=`<div>${badge(current)} ${sect}</div><h3>${people[slot]}</h3><p>${label}</p>`;
  notice.textContent='';
  if(mode==='art'){setArt();return}
  if(horseClose)preset('horse');
  refresh();
  notice.textContent=mounted?'正在载入'+label+'…':'正在载入'+people[slot]+'…';
  const jobs=[loadRider(current,slot)];
  if(mounted)jobs.push(loadMount(current));
  const result=await Promise.allSettled(jobs);
  const failure=result.find(r=>r.status==='rejected');
  if(request!==generation||failure){
   for(const r of result)if(r.status==='fulfilled')disposeHeroModel(r.value);
   if(request===generation){
    console.error('Hero gallery',failure.reason);
    notice.textContent='模型加载失败，请重新选择英雄'
   }
   return
  }
  notice.textContent='';
  model=result[0].value;
  if(mounted){
   model=mountedHero(current,model,result[1].value);
   cycle=gallopCycle(model,d=>vec(0,0,d),()=>0,()=>0,[0,100]);
   cycle.sample(0,0);
   playButton.hidden=find('[data-frame="horse"]').hidden=false
  }
  scene.add(model);refresh()
 }
 function switchMode(next){
  if(mode!==next){mode=next;preset('reset')}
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
  releaseModel();
  clean(scene);page.close();page.remove();heroGallery=null;
  if(['#heroes','#tripo','#ride','#steed','#tripo-horse'].includes(location.hash))history.replaceState(null,'',location.href.split('#')[0])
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
 catch{modes[0].disabled=modes[1].disabled=true;mode='art'}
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
