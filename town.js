'use strict';
let townView=null;
const cityCamera=new T.PerspectiveCamera(39,1,.061,220);
function city(tab=-1){
 if(townView){townTab(tab);return}
 if(busy||BT)return;
 const own=towns(me()),chosen=own.find(c=>c.n===me().n)||own[0];
 if(!chosen){panel('无城可守','无城期间无法招兵和建造。请尽快夺下任意一座城。','narrow');return}
 openTown(chosen,tab,false)
}
function townTour(id=2){
 if(!renderer)init3();
 startState(0,id,false);me().built.fill(true);
 openTown(G.cities[0],-1,true)
}
function openTown(c,tab,tour){
 viewport.style.cursor='';
 const old=townView;
 if(old){clean(old.scene);old.reflect?.dispose()}
 shut();heldKeys.clear();entrance=null;drag=null;screenEl.hidden=true;
 document.body.classList.remove('panorama');document.body.classList.add('inside');
 const id=c.origin,theme=hamlets[id],plan=cityPlans[id];
 const t=townView={id,theme,plan,c,tour,scene:new T.Scene(),tab,selected:-1,lots:[],boats:[],hover:null,cursor:null,night:old?.lightingChoice??(id===5),lightingChoice:old?.lightingChoice,people:[],dusk:{value:0},stars:[]};
 const prior=rand;rand=seed(918+id*153);
 stage=t.scene;cam=cityCamera;
 stage.background=new T.Color(theme.mist);stage.fog=new T.Fog(theme.mist,29,68);
 const sun=t.sun=new T.DirectionalLight(theme.sun,3.08);
 sun.castShadow=true;sun.position.set(-21,29,14);
 sun.shadow.mapSize.setScalar(Math.min(3072,renderer.capabilities.maxTextureSize));
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:18,bottom:-18,near:.1,far:82});
 sun.shadow.bias=-.00019;sun.shadow.normalBias=.015;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
 const hemi=t.hemi=new T.HemisphereLight('#e1f2ff','#afa290',1.69);
 t.sky=mountainSky();
 // Blend the distant horizon into this valley's fog, including below the skyline.
 const sky=t.sky.material;
 sky.uniforms.valleyTint={value:stage.fog.color};
 sky.fragmentShader='uniform vec3 valleyTint;\n'+sky.fragmentShader.replace(
  'gl_FragColor=vec4(color,1.);','gl_FragColor=vec4(mix(valleyTint,color,smoothstep(.0,.26,v.y)),1.);');
 stage.add(sun,hemi,t.sky);
 foregroundLimit.value=0;
 if(plan.river){streetSurface(t);riverVillage(t)}else realmScenery(t);
 plan.sites.forEach((_,i)=>putDistrict(i));
 townLife(t);townLight(t.night);townHome(true);
 rand=prior;
 if(tab>=0)townTab(tab);else cityHUD();
 updateCamera();redraw=true
}
function putDistrict(i,animate=false){
 const t=townView,old=t.lots[i];
 if(old){stage.remove(old);clean(old)}
 const done=i>=5||me().built[i];
 const lot=t.plan.river?lotBuilding(i,done,t.theme):realmBuilding(t,i,done);
 stage.add(lot);t.lots[i]=lot;
 if(animate){
  t.sun.shadow.needsUpdate=true;
  t.rise={lot,start:performance.now()};t.reflected=null;
  for(let j=0;j<18;j++){
   const v=vec(lot.position.x+Math.sin(j*2.4)*1.579,lot.position.y+.012,lot.position.z+Math.cos(j*2.4)*1.179);
   t.stars.push(v)
  }
 }
}
function townLife(t){
 if(t.plan.river)riverLife(t);else realmLife(t);
 const glow=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:.085,color:'#ffdd8d',transparent:true,depthWrite:false}));
 t.glow=glow;glow.visible=false;stage.add(glow)
}
function riverLife(t){
 // Animated inhabitants use the articulated travel rig. All feet stay on the local paving.
 for(let j=0;j<7;j++){
  const guard=j>=4,id=guard?me().id:[t.id,0,1,2][j],m=traveler(id);
  const pos=[[-6.791,4.78],[-3.386,1.031],[3.792,5.674],[4.019,2.418],[6.76,1.136],[6.431,6.171],[1.417,7.591]][j];
  const [x,z]=pos;
  put(m,x,townGround(x,z)+.045,z);m.scale.setScalar(guard?.382:.327);m.rotation.y=guard?-.257:rand()*tau;
  const path=j===1?[[-3.271,.98],[4.101,.98]]:j===2?[[3.931,6.579],[3.66,.538]]:null;
  t.people.push({m,path,phase:rand()*4})
 }
 const b=new Batch();
 for(let i=0;i<350;i++){
  let z=rand()*16-7,s=rand()<.5?1:-1,x=bends(z)+s*(breadth(z)-.18-.652*rand());
  if(Math.abs(z-1)<.75||Math.abs(z-6.8)<.7||Math.abs(z+4.018)<.82)continue;
  b.cyl(x,.027,z,.04+rand()*.107,.078,.012,choose(['#497958','#568044','#78964b']),9);
  if(i%6===0){
   b.cyl(x,.073,z,.007,.007,.125,'#46733b',6);
   for(let j=0;j<7;j++)b.rock(x+.041*cos(j),.143,z+.041*sin(j),.024,.061,.03,j%2?'#fff1dc':'#f9a9ac',0,j,-.58*cos(j))
  }
 }
 cityMesh(b);
}
function townLight(night){
 const t=townView;t.night=night;t.sky.visible=!night;if(t.fleet)t.fleet.visible=night||t.id===0;
 t.sun.intensity=night?.791:3.16;t.sun.color.set(night?'#adc2ff':t.theme.sun);
 t.hemi.intensity=night?.571:1.574;t.hemi.color.set(night?'#87aeff':'#d7eaff');
 stage.fog.color.set(night?(t.plan.dark||'#29334f'):t.theme.mist);stage.background.copy(stage.fog.color);
 t.reflected=null;t.dusk.value=night?1:0;if(t.water)t.water.uniforms.light.value=night?.263:1;
 if(!t.lamps){
  t.lamps=[];
  const points=t.plan.river?[[-6.979,4.708],[3.521,-4.102],[-6.029,.551],[6.284,1.06],[.629,7.56],[-8.932,-4.49]]:t.plan.sites;
  for(let [x,z,y=townGround(x,z),a=0,r=0] of points){
   const l=put(new T.PointLight(t.plan.lamp||'#ff8b3f',0,6,1.68),x+sin(a)*r,y+1.37,z+cos(a)*r);t.lamps.push(l)
  }
 }
 for(let l of t.lamps)l.intensity=night?(t.id===5?6.5:3.12):0;
 redraw=true
}
function townHome(immediate=false){
 const t=townView;
 const dest={...t.plan.camera};
 if(immediate){t.a=dest;t.to=null}else t.to=dest
}
function townFocus(i){
 const t=townView,[x,z,y,angle,r,h]=t.plan.sites[i];
 if(!t.plan.river){
  const tall=h>4.5;
  t.to={x,z,y:y+h*.5,yaw:angle+.18,pitch:tall?.32:.415,range:Math.max(8.8,r*3.6,h*2.31)};
  return
 }
 t.to={x,z,y:y+[1.1,1,.939,2.21,2.33,.832,.915][i],yaw:angle+.268,pitch:i===1?.432:.342,range:i===3?15.1:i===4?12.56:10.8}
}
function townLens(){
 const t=townView,a=t.a,aspect=innerWidth/innerHeight;
 const panel=document.body.classList.contains("panorama")?null:get("townSheet");
 let offset=panel&&innerWidth>750?panel.offsetWidth+20:0;
 const d=a.range*Math.max(1,1.524/Math.max(1.06,aspect-offset/innerHeight));
 const l=d*cos(a.pitch);
 // On narrow viewports the lens pulls back through the scenic mountains.
 // Keep the whole courtyard visible and clip the scenery on the camera side.
 cam.near=Math.max(.061,d-17);
 cam.aspect=aspect;cam.clearViewOffset();
 if(offset)cam.setViewOffset(innerWidth,innerHeight,offset*.5,0,innerWidth,innerHeight);
 cam.position.set(a.x+sin(a.yaw)*l,a.y+sin(a.pitch)*d,a.z+cos(a.yaw)*l);
 cam.lookAt(a.x,a.y,a.z);
 t.scene.fog.near=d*.864;t.scene.fog.far=d+37;
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function townDrag(dx,dy,orbit){
 const t=townView,a=t.a;t.to=null;
 if(orbit){
  a.yaw-=dx*.006;a.pitch=clamp(a.pitch+dy*.005,.126,1.414)
 }else{
  const u=-dx*a.range*.713/innerHeight,v=-dy*a.range*.713/innerHeight/Math.max(.46,sin(a.pitch));
  a.x=clamp(a.x+u*cos(a.yaw)+v*sin(a.yaw),-12.53,12.53);
  a.z=clamp(a.z+v*cos(a.yaw)-u*sin(a.yaw),-9.56,9.55)
 }
 redraw=true
}
function townFrame(ms,dt){
 const t=townView,time=ms*.001;
 if(heldKeys.size){
  const axis=(a,b)=>+heldKeys.has(a)-heldKeys.has(b);
  if(axis('KeyD','KeyA')||axis('KeyS','KeyW'))townDrag(-axis('KeyD','KeyA')*dt*320,-axis('KeyS','KeyW')*dt*230,false);
  if(axis('KeyQ','KeyE')||axis('ArrowUp','ArrowDown'))townDrag(axis('KeyQ','KeyE')*dt*230,axis('ArrowUp','ArrowDown')*dt*190,true)
 }
 if(t.to){
  let delta=0;
  for(let key in t.a){let v=t.to[key]-t.a[key];t.a[key]+=v*(stillFigures.matches?1:1-Math.exp(-dt*7.68));delta+=Math.abs(v)}
  if(delta<.002||stillFigures.matches){t.a=t.to;t.to=null}
 }
 if(t.rise){
  let {lot,start}=t.rise,p=clamp((ms-start)/757,0,1);
  lot.scale.y=.07+.93*(1-(1-p)**3);t.sun.shadow.needsUpdate=true;
  const g=t.glow;g.visible=p<1;g.material.opacity=1-p;
  g.geometry.setFromPoints(t.stars.map((v,j)=>vec(v.x+sin(j)*p,v.y+(.789+j%4)*p,v.z)));
  if(p===1){t.rise=null;t.stars=[];t.reflected=null}
 }
 breeze.value=time;
 if(!stillFigures.matches){
  if(t.wheel)t.wheel.rotation.z=time*.293;
  if(t.fleet)t.fleet.position.z=.075*sin(time*.671);
  for(const fn of t.motion||[])fn(time);
  t.boats.forEach((m,i)=>{m.position.y=.023+.028*sin(1.54*time+i);m.rotation.z=.052*sin(1.35*time+i)});
  for(let {m,path,phase} of t.people){
   if(!path){idlePose(m,time+phase);continue}
   const [x0,z0]=path[0],[x1,z1]=path.at(-1),p=(time*.064+phase)%2,r=p>1?2-p:p,x=x0*(1-r)+x1*r,z=z0*(1-r)+z1*r;
   const q=(x-bends(z))/(breadth(z)+.758),onBridge=z0===z1&&Math.abs(q)<1;
   if(path.point){
    m.position.set(...path.point(r));
    const ahead=path.point(r+.001);
    m.rotation.y=Math.atan2(ahead[0]-m.position.x,ahead[2]-m.position.z)
   }else{
    m.position.set(x,onBridge?.399+(1-q*q)*.532:townGround(x,z)+.062,z);
    m.rotation.y=Math.atan2(x1-x0,z1-z0)
   }
   if(p>1)m.rotation.y+=PI;
   let a=(time+phase)*6.992;
   for(let leg of m.rig.legs){
    let u=sin(a)*leg.s,swing=leg.s*cos(a);
    leg.thigh.rotation.x=-.319*u;
    leg.shin.rotation.x=-.18*u+.335*Math.max(0,swing);
    leg.shin.position.z=.132*u;leg.foot.position.z=.205*u-.072*Math.max(0,swing);
    leg.foot.position.y=.117+.096*Math.max(0,swing)
   }
   for(let arm of m.rig.arms)arm.upper.rotation.x=.221*sin(a)*arm.s
  }
  let v=t.petals.geometry.attributes.position;
  for(let i=0;i<v.count;i++){
   let y=v.getY(i)+(t.id===5?1:-1)*dt*(.27+.08*(i%4));
   v.setXYZ(i,(v.getX(i)+dt*(.237+.17*sin(time+i))+14)%28-14,y<0?9:y>9?0:y,v.getZ(i)+dt*.133*sin(time+i*.37))
  }
  v.needsUpdate=true
 }
 townLens();districtPins();if(t.reflect)reflectTown(t);renderFrame();redraw=false
}
function reflectTown(t){
 const eye=t.mirrorEye,a=t.a,key=[...Object.values(a),innerWidth,innerHeight,t.tab].join('/');
 renderer.getDrawingBufferSize(t.water.uniforms.resolution.value);
 if(t.reflected===key||t.reflected&&t.to)return;
 t.reflected=key;
 eye.copy(cam);eye.position.y*=-1;eye.up.set(0,-1,0);
 if(eye.view?.enabled){eye.view.offsetX*=-1;eye.updateProjectionMatrix()}
 eye.lookAt(a.x,-a.y,a.z);
 if(t.turf)t.turf.visible=false;
 t.stream.visible=false;
 renderer.setRenderTarget(t.reflect);renderer.render(stage,eye);renderer.setRenderTarget(null);
 if(t.turf)t.turf.visible=true;
 t.stream.visible=true
}
function townTab(tab,lot=-1){
 const t=townView;t.tab=tab;t.selected=lot;t.reflected=null;
 if(lot>=0)townFocus(lot);else townHome();
 cityHUD()
}
function selectLot(i){
 const t=townView;
 if(t.tour){townTab(-1,i);return}
 townTab(i<5?0:i-4,i)
}
function lotUnder(x,y){
 let o=pointerRay(x,y).intersectObjects(townView.lots,true)[0]?.object;
 while(o&&o.userData.lot==null)o=o.parent;
 return o||null
}
function townPick(e){
 if(document.body.classList.contains('panorama'))return;
 const lot=lotUnder(e.clientX,e.clientY);
 if(lot)selectLot(lot.userData.lot)
}
function townShift(dir){
 const t=townView;
 if(t.tour)return townTour((t.id+dir+6)%6);
 const all=towns(me());
 openTown(all[(all.indexOf(t.c)+dir+all.length)%all.length],t.tab,false)
}
function townSheet(tab){
 const t=townView,p=me(),c=t.c;
 let html='';
 if(tab===0)html=buildings.map(([name,cost,description],i)=>{
  const s=buildIssue(p,i)||'建造',built=p.built[i];
  return `<article data-lot="${i}" class="${t.selected===i?'chosen':''}">
   <div><button class="placeTitle" onclick="selectLot(${i})">${name} ›</button>${btn(s,'forge('+i+')',s==='建造'?'primary':'btn',s!=='建造')}</div>
   <small>${description}</small>${built?'':townCost(cost)}
   </article>`
 }).join('');
 if(tab===1)html=prices.map((cost,i)=>{
  let u=units(p.id,i),n=hireMax(p,i),on=available(p,i),why=!on?'需'+buildings[[0,0,1,1,3,3,4][i]][0]:p.moved?'已行军':!p.stock[i]?'兵源不足':!p.army[i]&&p.army.filter(Boolean).length>=5?'已满五队':i===6&&(p.army[6]||towns(p).some(q=>q.army[6]))?'已有七阶':'物资不足';
  return `<article><div>${modelTag(p.id,i)}<div class="troopDesc"><b>${grades[i]}阶 · ${u[0]}</b><small>${u[1]}　随军 ${p.army[i]}　可招 ${on?p.stock[i]:0}</small></div></div>
   <small>${u[2]}</small>${townCost(cost)}<div class="hireControls">
   ${btn(n?'招一名':why,'recruit('+i+',1)','btn',!n)}
   ${n>1?btn('招满 '+n,'recruit('+i+','+n+')','primary'):''}</div></article>`
 }).join('');
 if(tab===2)html=p.army.map((n,i)=>n+c.army[i]?`<article><div>${modelTag(p.id,i)}<div class="troopDesc"><b>${units(p.id,i)[0]}</b><small>随军 ${n}　·　驻城 ${c.army[i]}</small></div></div>
  <div class="hireControls">${btn('留守','transfer('+i+')','btn',!n||p.moved||total(p.army)<=1||!c.army[i]&&c.army.filter(Boolean).length===5)}
  ${btn('归队','transfer('+i+',true)','btn',!c.army[i]||p.moved||!n&&p.army.filter(Boolean).length===5)}</div></article>`:'').join('');
 let note=tab!==0&&p.moved?'已开始行军，明日可招募和调兵。':['行军前后均可建设。每派每日限建一项，各城共享进度。','每七天补充兵源，最多积存两批。','留守一人，归队调回整队。随军最多五队。'][tab];
 return `<aside class="plate" id="townSheet"><div class="sheetHead"><h3>${['城内建设','招募兵种','驻军调遣'][tab]}</h3>${btn('×','townTab(-1)','round',false,'收起')}</div>
 <small class="sheetNote">${note}</small><div id="cityScroll">${html||'<p>暂无可调遣的队伍。</p>'}</div></aside>`
}
function townCost(cost){
 return '<div class="townCost">'+cost.map((v,i)=>v?`<span class="${me().res[i]<v?'short':''}" title="${goods[i]}">${icon(i)}${v}</span>`:'').join('')+'</div>'
}
function redrawTownHUD(){cityHUD(get("cityScroll")?.scrollTop)}
function cityTasks(tab){
 const actions=[
  ['建设','M3 14Q11 13 16 7Q21 13 29 14L26 17H6ZM16 4V7M8 17V26M24 17V26M13 26V20H19V26M4 27H28M10 14H22'],
  ['招募','M3 17H21L20 14Q19 7 12 7Q5 7 4 14ZM12 5V13M5 18L4 25L8 27L9 21M12 17V22M15 21L16 27M24 17V27M19 22H29'],
  ['驻军','M16 3Q21 7 27 7V15Q27 24 16 29Q5 24 5 15V7Q11 7 16 3ZM11 11H21M11 17L16 10L21 17M16 11V23M12 20H20']
 ];
 return '<div class="cityTasks" role="group" aria-label="城务">'+actions.map(([name,path],i)=>
  `<button aria-label="${name}" aria-pressed="${tab===i}" aria-controls="townSheet" onclick="townTab(${tab===i?-1:i})"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${path}"/></svg></button>`
 ).join('')+'</div>'
}
function cityHUD(scroll=0){
 const t=townView,p=me(),many=t.tour||towns(p).length>1;
 const next=(s,text)=>many?btn(text,'townShift('+s+')','switchCity',false,s<0?'上一城':'下一城'):'';
 tags.innerHTML='<div class="placePin" role="tooltip" hidden></div>';
 t.tip=tags.firstChild;t.cursor=null;t.hitKey=undefined;
 const exit=t.tour?'返回卷首':'回到地图';
 const caption=t.selected<0?t.theme.title:townNames()[t.selected];
 hud.innerHTML=`<header class="cityTop"><div class="cityTitle">${next(-1,'‹')}${badge(t.id)}<span>${factions[t.id][1]}</span>${next(1,'›')}</div>
 ${t.tour?'<div class="cityTourNav">'+factions.map((f,i)=>btn(f[0],'townTour('+i+')',i===t.id?'current':'')).join('')+'</div>':wallet()}
 ${btn(exit+'　↗','leaveTown()','cityExit')}</header>
 <div class="townTools">
 ${btn(t.night?'日景':'夜景','townLight(townView.lightingChoice=!townView.night);redrawTownHUD()','')}${btn('全景','townTab(-1)','')}</div>
 ${t.tab>=0?townSheet(t.tab):''}
 <div class="cityBase"><div class="citySummary">${t.tour?'城景巡游　·　'+caption:'第 '+G.day+' 日　·　驻军 '+total(t.c.army)+' 人'}</div>
 ${t.tour?'':cityTasks(t.tab)}</div>`;
 const body=get('cityScroll');if(body){
  body.scrollTop=scroll;
  const target=body.querySelector('.chosen');
  if(target&&!scroll)target.scrollIntoView({block:'nearest'});
  miniatures()
 }
 redraw=true
}
// Find the top silhouette in screen space, including towers and upturned eaves.
// Only recompute when the lot or camera changes, never for motion over one roof.
function roofLabel(lot){
 const t=townView;
 lot.updateWorldMatrix(true,true);
 const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const key=[...vp.elements,...lot.matrixWorld.elements,innerWidth,innerHeight].join(',');
 if(t.roof?.lot===lot&&t.roof.key===key)return t.roof;
 const matrix=new T.Matrix4(),p=vec(0,0,0);
 let left=Infinity,right=-Infinity,top=Infinity;
 lot.traverseVisible(o=>{
  if(!o.isMesh)return;
  if(o.isInstancedMesh){
   // Its source positions omit the branch transforms of the spirit canopy.
   const bounds=new T.Box3().setFromObject(o).applyMatrix4(vp);
   left=Math.min(left,bounds.min.x);right=Math.max(right,bounds.max.x);
   top=Math.min(top,1-bounds.max.y);return
  }
  const vertices=o.geometry.attributes.position;
  matrix.multiplyMatrices(vp,o.matrixWorld);
  for(let k=0;k<vertices.count;k++){
   p.fromBufferAttribute(vertices,k).applyMatrix4(matrix);
   if(p.z< -1||p.z>1)continue;
   left=Math.min(left,p.x);right=Math.max(right,p.x);top=Math.min(top,1-p.y)
  }
 });
 return t.roof={lot,key,x:(2+left+right)*innerWidth/4,y:top*innerHeight/2-14}
}
function districtPins(){
 const t=townView,pt=t.cursor;
 const visible=pt&&!drag&&!t.to&&!document.body.classList.contains('panorama');
 // Raycast only after a pointer or camera change, even while the water is moving.
 const key=visible?[pt.x,pt.y,...Object.values(t.a),innerWidth,innerHeight].join('/'):null;
 if(t.hitKey===key&&!t.rise)return;
 t.hitKey=key;
 const lot=visible?lotUnder(pt.x,pt.y):null;
 if(t.hover!==lot){
  t.hover?.traverse(o=>{if(o.userData.tint)o.material.emissive.copy(o.userData.tint)});
  lot?.traverse(o=>{
   if(!o.material?.emissive)return;
   o.userData.tint=o.material.emissive.clone();
   o.material.emissive.add(c3(t.night?'#694315':'#94601f'))
  });
  t.hover=lot;
  viewport.style.cursor=lot?'pointer':''
 }
 const title=hud.querySelector('.cityTitle span');
 title.textContent=factions[t.id][1];
 t.tip.hidden=!lot;
 if(!lot)return;
 const i=lot.userData.lot;
 t.tip.textContent=townNames()[i];
 const roof=roofLabel(lot),half=t.tip.offsetWidth/2,edge=innerWidth>750?(get('townSheet')?.offsetWidth||0):0;
 const x=clamp(roof.x,half+9,innerWidth-edge-half-9);
 const top=roof.y-t.tip.offsetHeight;
 // At extreme zoom the roof can be above the viewport. Use the existing header space.
 if(!Number.isFinite(x)||top<75||[...hud.querySelectorAll('.townTools,.cityTourNav')].some(el=>{
  const r=el.getBoundingClientRect();
  return top<r.bottom+5&&x-half<r.right+5&&x+half>r.left-5
 })){
  title.textContent=t.tip.textContent;t.tip.hidden=true;return
 }
 t.tip.style.transform='translate('+x+'px,'+roof.y+'px) translate(-50%,-100%)'
}
function forge(i){
 if(!townView||townView.tour||!build(me(),i))return;
 putDistrict(i,true);ring(320);save();
 const scroll=get('cityScroll').scrollTop;townView.selected=i;townFocus(i);cityHUD(scroll);
 toast(buildings[i][0]+'已落成')
}
function recruit(i,n){
 if(!townView||townView.tour||!hire(me(),i,n))return;
 ring(640);save();cityHUD(get('cityScroll').scrollTop)
}
function transfer(i,back=false){
 if(!townView||townView.tour)return;
 const p=me(),c=townView.c,from=back?c.army:p.army,to=back?p.army:c.army;
 if(p.moved||!from[i]||!back&&total(from)<=1||!to[i]&&to.filter(Boolean).length>=5)return;
 const n=back?from[i]:1;to[i]+=n;from[i]-=n;save();cityHUD(get('cityScroll').scrollTop)
}
function leaveTown(){
 viewport.style.cursor='';
 const t=townView;townView=null;heldKeys.clear();drag=null;
 document.body.classList.remove('inside','panorama');
 stage=worldView;cam=travelCamera;clean(t.scene);t.reflect?.dispose();
 if(t.tour){
  G=land=null;
  if(location.hash==='#city')history.replaceState(null,'',location.href.split('#')[0]);
  return home()
 }
 updateCamera();refresh();redraw=true
}
