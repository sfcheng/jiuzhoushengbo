'use strict';
const charts=[],portraits={};
function paintRiver(c,map){
 c.beginPath();
 for(const side of [-1,1]){
  const edge=map.R+18;
  for(let j=-edge;j<=edge;j+=.25){
   const z=j*side;
   c.lineTo(channel(map.map,z)+side*channelWidth(map.map,z,map.district),z)
  }
 }
 c.closePath();c.fillStyle='#367c80';c.fill()
}
function regionWash(c,p,r,color){
 const wash=c.createRadialGradient(p.x,p.z,0,p.x,p.z,r);
 wash.addColorStop(0,color+'ad');wash.addColorStop(.57,color+'66');wash.addColorStop(1,color+'00');
 c.fillStyle=wash;c.fillRect(p.x-r,p.z-r,r*2,r*2)
}
function chart(i){
 if(charts[i])return charts[i];
 const map=geography(i),r=seed(831+i),paper=document.createElement('canvas');
 paper.width=paper.height=280;
 const c=paper.getContext('2d'),unit=120/(map.R+4);
 c.translate(140,140);c.scale(unit,unit);
 c.fillStyle=['#3e6351','#325642','#aa774a','#60794d','#745837','#594d42','#3c6057','#427773','#879fa6','#6f7041','#448a8a','#677782'][i];
 c.fillRect(-140/unit,-140/unit,280/unit,280/unit);
 for(let j=0;j<610;j++){
  let x=(r()-.5)*2.4*map.R,z=(r()-.5)*2.4*map.R,w=(.56+r()*3.2)*map.R/27;
  c.fillStyle=j%2?'#deb56131':'#0f3d393c';c.beginPath();
  c.moveTo(x-w,z+w);c.lineTo(x,z-w);c.lineTo(x+w,z+w);c.fill()
 }
 for(const n of map.cities)regionWash(c,map.pts[n],map.district,'#edc680');
 paintRiver(c,map);
 c.lineWidth=.36;c.strokeStyle='#fae7ad';
 for(let link of map.links){
  c.beginPath();for(let n of link)c.lineTo(map.pts[n].x,map.pts[n].z+(map.cities.includes(n)?forecourt:0));c.stroke()
 }
 for(let n of map.cities){
  let p=map.pts[n];c.beginPath();c.arc(p.x,p.z,1.84,0,tau);c.fillStyle='#892d1d';c.fill();c.stroke()
 }
 return charts[i]=paper.toDataURL()
}
function miniatures(){
 let cards=Array.from(document.querySelectorAll('[data-model]'));if(!cards.length)return;
 cards=cards.filter(im=>{const cached=portraits[im.dataset.model];if(!cached)return true;im.src=cached;return false});
 if(!cards.length)return;
 try{
 if(!renderer)init3();
 const w=renderer.domElement.width,h=renderer.domElement.height,min=Math.min(190,w,h);
 let preview=new T.Scene(),lens=new T.PerspectiveCamera(29,1,.05,20);
 const prior=foregroundLimit.value;foregroundLimit.value=0;
 preview.background=new T.Color('#314d49');
 preview.add(new T.HemisphereLight('#fff6ee','#c3c6c8',1.8));
 let sun=new T.DirectionalLight('#fff2d0',2.8);sun.position.set(-3,6,5);preview.add(sun);
 lens.position.set(.9,1.7,4.3);lens.lookAt(0,.812,0);
 let ratio=renderer.getPixelRatio();renderer.setScissorTest(true);
 renderer.setScissor(0,0,min/ratio,min/ratio);
 renderer.setViewport(0,0,min/ratio,min/ratio);
 for(let im of cards){
  let tag=im.dataset.model;
  if(!portraits[tag]){
   let [f,k]=tag.split('-').map(Number);
   const key=wildKey(f,k);
   if(key&&!wildAsset(key).source){
    wildAsset(key).ready.then(source=>{if(source&&im.isConnected)miniatures()});
    continue
   }
   const existing=!key&&BT&&chars[BT.us.find(u=>u.f===f&&u.k===k)?.id],model=existing?existing.clone():troop(f,k);
   model.position.set(0,0,0);model.scale.setScalar(1);model.rotation.y=-.57;
   preview.add(model);
   const beast=(existing||model).rig.beast;
   const [Y,Z,D]=key==='wolf'?[.96,.55,1.49]:key==='ape'?[1.52,.03,1.48]:!beast?[1.53,.033,1.55]:f===3&&k===6?[1.08,0,2.56]:f===4&&k>=4?[1.241,.392,2.25]:f===3&&(k===1||k===3)?[.45,.327,1.626]:[.827,.481,1.833];
   if(rankBinds[key]){
    const [y,z,d]=rankCameras[key]?.slice(2)||[1.64,.04,1.87];
    lens.position.set(-.54*z,y+.09*d,d+.84*z);lens.lookAt(-.54*z,y,.84*z)
   }else{
    lens.position.set(-.554*Z,Y+.125*D,D+Z*.83);lens.lookAt(-.554*Z,Y,Z*.83)
   }
   renderer.render(preview,lens);let c=document.createElement('canvas');c.width=c.height=min;
   c.getContext('2d').drawImage(renderer.domElement,0,h-min,min,min,0,0,min,min);
   portraits[tag]=c.toDataURL();preview.remove(model);if(!existing)clean(model)
  }
  im.src=portraits[tag]
 }
 foregroundLimit.value=prior;
 }finally{if(renderer){renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);redraw=true}}
}
const modelTag=(f,k)=>'<img class="model" alt="" data-model="'+f+'-'+k+'">';
let modelRenderer;
function viewRank(f,k){
 gameAudio.browse(k);
 const [name,range,trait]=units(f,k);
 const prev=(k+6)%7,next=(k+1)%7;
 heldKeys.clear();
 modal='rank';over.hidden=false;
 over.innerHTML=`<main class="rankView" tabindex="-1" aria-label="${name} · 三维兵谱">
  <div id="rankStage" class="rankStage"></div>
  <button class="rankBack" title="返回兵谱 (Esc)" aria-label="返回六派兵谱">‹<span>　六派兵谱</span></button>
  ${gameAudio.button()}
  <button class="rankExit round" aria-label="关闭预览" title="关闭预览" onclick="shut()">×</button>
  <div class="rankLegend">
   <div>${badge(f)}${factions[f][0]}　·　${grades[k]}阶</div>
   <h1>${name}</h1><b>${range==='远'?'远程':range==='近'?'近战':range}</b><p>${trait}</p>
  </div>
  <nav class="rankNav" aria-label="切换兵种">
   <button title="${units(f,prev)[0]} (←)" aria-label="上一名">‹</button>
   <span>0${k+1} <i>/</i> 07</span>
   <button title="${units(f,next)[0]} (→)" aria-label="下一名">›</button>
  </nav>
  <div class="rankTools" role="group" aria-label="查看细节">
   <button data-frame="full" title="双击画面复位">全身</button>
   <button data-frame="near">近景</button>
   <button data-form aria-pressed="false" title="循环演示出招，再按一次停止">演武</button>
   <button data-spin aria-pressed="false">环绕</button>
   <div><button data-scale="1.2" aria-label="缩小">−</button><button data-scale="0.83333" aria-label="放大">＋</button></div>
  </div>
  <small class="rankHint">拖动旋转　·　右键平移　·　滚轮缩放　·　双击复位</small>
 </main>`;
 const page=over.firstElementChild,host=get('rankStage'),scene=new T.Scene(),lens=new T.PerspectiveCamera(31,1,.015,24);
 page.focus({preventScroll:true});
 const back=()=>{bestiary(f);over.querySelector(`[data-model="${f}-${k}"]`)?.closest('.entry')?.scrollIntoView({block:'nearest'})};
 page.querySelector('.rankBack').onclick=back;
 const [previous,following]=page.querySelectorAll('.rankNav button');
 previous.onclick=()=>viewRank(f,prev);
 following.onclick=()=>viewRank(f,next);
 page.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Tab'){
   const buttons=page.querySelectorAll('button'),first=buttons[0],last=buttons[buttons.length-1];
   if(e.shiftKey&&(e.target===first||e.target===page)){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
   return
  }
  const action={Escape:back,ArrowLeft:previous.onclick,ArrowRight:following.onclick}[e.key];
  if(action){e.preventDefault();e.stopPropagation();action()}
 };
 const view=modelRenderer??=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=view.domElement;
 host.appendChild(canvas);
 view.shadowMap.enabled=true;view.shadowMap.type=T.PCFSoftShadowMap;
 let model=troop(f,k),lamp=new T.DirectionalLight('#ffdfaf',3.24),rim=new T.DirectionalLight('#aadeff',2.32);
 lamp.position.set(-2,4,4);lamp.castShadow=true;lamp.shadow.mapSize.setScalar(1024);lamp.shadow.normalBias=.006;
 Object.assign(lamp.shadow.camera,{left:-1.65,right:1.65,top:1.65,bottom:-1.65,far:10});
 rim.position.set(1,2,-3);
 scene.add(model,lamp,rim,new T.HemisphereLight('#fffbef','#d3bda4',1.66));
 const b=new Batch();
 b.cyl(0,-.109,0,1.035,1.04,.179,'#1b292b',80);b.cyl(0,-.012,0,1.005,1.021,.024,'#827055',80);
 b.cyl(0,-.001,0,.975,.975,.003,'#30433d',80);
 for(let i=0;i<64;i++){
  let a=i*tau/64;b.box(sin(a)*.926,.002,cos(a)*.926,.016,.005,i%4?.045:.089,'#b8a06e',a)
 }
 scene.add(b.mesh());
 const id=model.rig.unit;
 const [center,base,head=1.68,front=.04,portrait=1.76]=rankCameras[id]||[1.03,4.47];
 const focus=vec(),pointers=new Map(),spin=page.querySelector('[data-spin]');
 let yaw,pitch,distance,full,auto=false,last=0,w=0,h=0;
 function orbit(on){
  auto=on;spin.setAttribute('aria-pressed',String(on))
 }
 function frame(near=false){
  orbit(false);
  yaw=near?-.34:id==='rank04'?-.14:id==='rank05'?-.2:-.59;pitch=near?.045:.105;
  const animal=id==='wolf'?[.96,.55,1.65]:id==='ape'?[1.52,.03,1.49]:null;
  const [y,z,d]=animal||[head,front,portrait];
  focus.set(0,near?y:center,near?z:0);
  distance=near?d*.69/Math.min(1,w/h*1.6):full;
  position()
 }
 function position(){
  lens.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance).add(focus);
  lens.lookAt(focus);lens.updateMatrixWorld();
  page.classList.toggle('inspecting',distance<full*.79)
 }
 function size(){
  const oldAspect=w/h;
  w=host.clientWidth;h=host.clientHeight;
  const ratio=Math.min(devicePixelRatio*1.32,2,Math.sqrt(8000000/(w*h)));
  view.setPixelRatio(ratio);view.setSize(w,h);
  lens.aspect=w/h;
  if(id==='rank04'&&w/h>1.22)lens.setViewOffset(w,h,-w*.069,0,w,h);
  else lens.clearViewOffset();
  lens.updateProjectionMatrix();
  const fit=base/Math.min(1,w/h*(model.rig.beast?1:1.46));
  if(!full){full=fit;frame()}
  else{
   distance*=distance>=full*.79?fit/full:Math.min(1,oldAspect*1.6)/Math.min(1,w/h*1.6);
   full=fit;position()
  }
 }
 size();
 // Pan and zoom in the camera plane. When starting a zoom on a surface,
 // put the orbit centre at its depth without moving the camera.
 const scaleAt=d=>2*d*Math.tan(lens.fov*PI/360)/h;
 function offset(x,y,d){
  return vec(x,-y,0).multiplyScalar(scaleAt(d)).applyQuaternion(lens.quaternion)
 }
 function zoom(factor,x=w/2,y=h/2){
  orbit(false);
  if(factor<1&&distance>=full*.98){
   const ray=new T.Raycaster();
   ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},lens);
   const hit=ray.intersectObject(model,true)[0];
   if(hit){
    const depth=-lens.worldToLocal(hit.point).z;
    focus.addScaledVector(lens.getWorldDirection(vec()),depth-distance);
    distance=depth
   }
  }
  const nextDistance=clamp(distance*factor,.26,full*1.36);
  focus.add(offset(x-w/2,y-h/2,distance-nextDistance));
  if(factor>1&&nextDistance>full*.75)focus.lerp(vec(0,center,0),clamp((nextDistance/full-.75)*4,0,1));
  distance=nextDistance;position()
 }
 // Preview the combat pose on the same skeleton, independent of battle
 // state. Casters alternate between ranged release and close defence.
 const perform=page.querySelector('[data-form]');
 let drill=null;
 function clearDrill(){
  for(const blow of drill.blows||[drill]){
   if(blow.sparks){scene.remove(blow.sparks.o);clean(blow.sparks.o)}
  }
 }
 if(perform)perform.onclick=()=>{
  if(drill){
   gameAudio.stopPreview();clearDrill();strikePose(drill,1);drill=null;frame()
  }else{
   orbit(false);
   yaw=(model.rig.weaponArm?.s??-1)*1.13;pitch=.12;
   if(f===4)focus.set(0,center+.17,k===1?.64:.29);
   else focus.set(0,1.39,.59);
   distance=full*1.35;position();
   drill={m:model,hit:vec(0,0,1.55),hitHeight:f===1?kunlunHeight[k]:model.rig.pole?1.27:1.12,start:performance.now(),facing:0}
  }
  perform.setAttribute('aria-pressed',String(!!drill));
  perform.textContent=drill?'收势':'演武'
 };
 spin.onclick=()=>orbit(!auto);
 page.querySelectorAll('[data-frame]').forEach(b=>b.onclick=()=>frame(b.dataset.frame==='near'));
 page.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>zoom(+b.dataset.scale));
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  orbit(false);pointers.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)
 };
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  pointers.set(e.pointerId,e);
  const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;
  if(pointers.size===2){
   const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
   const gap=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
   focus.sub(offset(dx/2,dy/2,distance));
   zoom(gap(old)/gap(e),(e.clientX+other.clientX)/2,(e.clientY+other.clientY)/2)
  }else if(e.buttons&6||e.shiftKey)focus.sub(offset(dx,dy,distance));
  else{yaw-=dx*.008;pitch=clamp(pitch+dy*.006,-.42,1.39)}
  position()
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
 canvas.onwheel=e=>{
  e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?.04:.00165),-.3,.3)),e.offsetX,e.offsetY)
 };
 canvas.ondblclick=()=>frame();
 function display(ms){
  if(!host.isConnected){
   if(canvas.parentNode===host){
    canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=
     canvas.onlostpointercapture=canvas.onwheel=canvas.ondblclick=canvas.oncontextmenu=null;
    canvas.remove()
   }
   clean(scene);return
  }
  requestAnimationFrame(display);if(ms-last<30&&!pointers.size)return;
  if(host.clientWidth!==w||host.clientHeight!==h)size();
  if(auto){yaw+=Math.min(ms-last,70)*.00032;position()}
  last=ms;
  let cut=foregroundLimit.value;foregroundLimit.value=0;breeze.value=ms*.001;
  if(drill){
   const duration=f===1?kunlunDuration[k]:model.rig.strikeTime??(f===4?(k===0?880:1240):[1270,1230,1150,1390,1160,1270,1110][k]);
   const cycle=duration+(f===1?kunlunHold[k]:0)+490;
   const elapsed=Math.max(0,ms-drill.start),round=Math.floor(elapsed/cycle);
   if(drill.round!==round){
    clearDrill();
    // Each cast owns its flight endpoints, particles and release state.
    const {m,hit,hitHeight,start,facing}=drill;
    drill={m,hit,hitHeight,start,facing,round,preview:true,act:duration};
    drill.projectile=ranged(f,k)&&round%2===0;
    drill.sound=gameAudio.attack({f,k},drill.projectile);
    drill.thrust=f===2&&k===5||f===5&&k===1||f===1&&k===0;
    drill.hit.z=drill.projectile?2.23:1.55;
    if(m.rig.wardens)drill.blows=wardenBlows(drill);
    for(const blow of drill.blows||[drill])blow.sparks=addBlast(vec(),drill.hit.clone(),blow,scene)
   }
   const t=Math.min(1,kunlunClock(model,elapsed%cycle,duration)/duration);
   strikePose(drill,t);
   for(const blow of drill.blows||[drill]){
    const phase=drill.blows?wardenTime(t,blow.index):t;
    animateBlast(blow,phase);
    if(phase>0&&phase<1)gameAudio.combat(blow,phase)
   }
  }else idlePose(model,ms*.001);
  view.render(scene,lens);foregroundLimit.value=cut
 }
 requestAnimationFrame(display)
}
