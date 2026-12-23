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
 if(!old)townScore.play(true);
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
 const slot=buildingIndex(i),done=slot<0||me().built[slot];
 const lot=i===8?armoryModel(t,done):i===7?tavernModel(t):t.plan.river?lotBuilding(i,done,t.theme):realmBuilding(t,i,done);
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
 t.to={x,z,y:y+[1.1,1,.939,2.21,2.33,.832,.915,1.27,1.12][i],yaw:angle+.268,pitch:i===1?.432:.342,range:i===3?15.1:i===4?12.56:10.8}
}
function townLens(){
 const t=townView,a=t.a,aspect=innerWidth/innerHeight;
 const panel=document.body.classList.contains("panorama")?null:get("townSheet");
 let offset=panel&&innerWidth>750?panel.offsetWidth+20:0;
 const dock=document.body.classList.contains('panorama')?0:get('townDock')?.offsetHeight||0;
 const d=a.range*Math.max(1+dock/innerHeight*.78,1.524/Math.max(1.06,aspect-offset/innerHeight));
 const l=d*cos(a.pitch);
 // On narrow viewports the lens pulls back through the scenic mountains.
 // Keep the whole courtyard visible and clip the scenery on the camera side.
 cam.near=Math.max(.061,d-17);
 cam.aspect=aspect;cam.clearViewOffset();
 if(offset||dock)cam.setViewOffset(innerWidth,innerHeight,offset*.5,dock*.36,innerWidth,innerHeight);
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
 if(tab===2)tab=-1;
 if(tab===4){lot=0;if(!me().built[0])tab=0}
 townView.quantity=1;
 const t=townView;t.tab=tab;t.selected=lot;t.reflected=null;
 if(lot>=0&&lot<townView.plan.sites.length)townFocus(lot);else townHome();
 cityHUD()
}
function selectLot(i){
 const t=townView;
 if(t.tour){townTab(-1,i);return}
 townTab(i===0?4:i===7?3:available(me(),trainingSites.indexOf(i))?1:0,i)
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
function armoryModel(t,done){
 const [x,z,y,a]=t.plan.sites[8],group=new T.Group(),b=new Batch();
 group.position.set(x,y,z);group.rotation.y=a;group.userData.lot=8;
 marble(b,0,0,0,1.44,1.18,t.theme.stone);
 pavilion(b,0,0,-.29,1.32,.83,1.06,t.theme.tile);
 if(done)greatHall(b,0,1.29,-.29,.94,.65,.75,t.theme.roof);
 for(const s of [-1,1]){
  b.box(s*.88,.32,.8,.78,.12,.2,timber);
  b.box(s*.88,.8,.8,.78,.08,.09,bronze);
  for(let j=-1;j<=1;j++){
   const u=s*.88+j*.25,h=1.46-.16*Math.abs(j);
   b.cyl(u,h*.5,.83,.035,.042,h,timber,8);
   b.cyl(u,h,.83,.057,.057,.19,'#b53723',8);
   b.cyl(u,h+.2,.83,.001,.085,.32,'#bccac7',5)
  }
  if(done)lantern(b,s*1.22,1.12,.57,1.22)
 }
 cityMesh(b,group);return group
}
function tavernModel(t){
 const [x,z,y,a]=t.plan.sites[7],group=new T.Group(),b=new Batch();
 group.position.set(x,y,z);group.rotation.y=a;group.userData.lot=7;
 marble(b,0,-.015,0,1.6,1.27,t.theme.stone);
 pavilion(b,0,0,-.24,1.48,.94,1.07,t.theme.tile);
 greatHall(b,0,1.32,-.24,1.02,.69,.78,t.theme.roof);
 for(let side of [-1,1]){
  lantern(b,side*1.05,.89,.77,1.35);
  for(let j=0;j<3;j++){
   const X=side*(1.19-j*.26),Z=.88+(j%2)*.14;
   b.rock(X,.16,Z,.14,.18,.14,'#673424',2);
   b.cyl(X,.32,Z,.095,.08,.07,'#c85430',12)
  }
 }
 b.cyl(1.34,1,.96,.04,.05,2,timber,8);
 b.box(1.09,1.91,.96,.64,.055,.06,bronze);
 b.box(1.03,1.57,.96,.32,.66,.04,'#a52d20');
 for(let j=0;j<3;j++)b.box(1.03,1.77-j*.17,.99,.19,.032,.02,'#fad892');
 cityMesh(b,group);return group
}
function tavernList(c){
 return roster(G.ps[G.you]).map(h=>{
  const cost=heroPrice(h),present=h.n>=0;
  const state=present?'出征中':h.status==='fled'?'逃回 · 保留专长':h.status==='surrender'?'携残部归来':h.status==='fallen'?'战败 · 重新修炼':'待招募';
  const reason=present?'已在队中':musterSite(c)==null?'城门拥堵':h.res[0]<cost?'铜钱不足':'';
  const hint=state+(present||h.status==='new'?'':' · 归队次日可行动');
  const action=present?'✓':cost?icon(0)+cost:'接回';
  return '<article class="guest"><div>'+
   btn(portrait(h,48),"openHeroGallery("+h.id+",'ride',"+h.slot+")",'guestPortrait',false,'查看'+heroName(h)+'的骑乘模型')+
   '<div class="troopDesc"><b>'+heroName(h)+' · '+heroLevel(h.xp)+' 级</b><small>'+hint+'</small></div>'+
   btn(action,'hireHero('+h.slot+')','guestPrice',!!reason,reason||'招募'+heroName(h)+' · 随行 '+(h.status==='new'?5:total(h.army)||1)+' 人')+'</div></article>'
 }).join('')
}
function hireHero(slot){
 const t=townView,h=member(G.you,slot);
 if(!t||t.tour||!enlist(t.c,h))return;
 chooseHero(h);t.focusHero=true;save();redrawTownHUD();toast(heroName(h)+'已在'+cityName(t.c)+'集结')
}
// Site order follows the existing town geometry. Rank order follows trainingSites.
const hallPaths=[
 'M3 14L7 5H25L29 14Q26 19 22 14Q19 19 16 14Q13 19 10 14Q6 19 3 14M6 17V27H26V17M11 27V20H21V27M13 6L11 14M19 6L21 14',
 'M5 4L11 7L25 23L22 26L7 10ZM17 24L24 17M23 24L28 29M27 4L21 7L7 23L10 26L14 21M19 16L25 10ZM8 17L15 24M9 24L4 29',
 'M16 3L27 8V16Q26 24 16 29Q6 24 5 16V8ZM16 7V24M9 11L16 15L23 11',
 'M2 13Q11 12 16 5Q21 12 30 13L27 16H5ZM7 16V26M13 16V26M19 16V26M25 16V26M4 27H28M16 3V6',
 'M16 2V5L22 10H10L16 5M12 10V14L6 17H26L20 14V10M10 17V21L4 25H28L22 21V17M9 25V29H23V25',
 'M7 29V3M8 5Q13 2 18 6Q23 9 27 5L24 12L27 19Q22 22 17 18Q13 15 7 18',
 'M5 6Q12 7 16 3Q20 7 27 6V15Q27 24 16 29Q5 24 5 15ZM16 9V22M10 15H22',
 'M10 4H22L19 9Q31 16 23 28H9Q1 16 13 9ZM11 10H21M11 18H21M16 14V23',
 'M3 27V7H8V12H13V7H19V12H24V7H29V27ZM12 27V21A4 4 0 0 1 20 21V27',
 'M6 28V10L4 9L6 3L8 9L6 10M16 28V9L13 8L16 2L19 8L16 9M26 28V10L24 9L26 3L28 9L26 10M3 16H29M3 22H29'
];
function hallGlyph(i){
 return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+hallPaths[i]+'"/></svg>'
}
function hallLabel(i){
 const k=trainingSites.indexOf(i);
 return k<0?townNames()[i]:townNames()[i]+' · '+grades[k]+'阶 '+units(me().id,k)[0]
}
function hallGrid(t,tab){
 const p=me(),c=t.c;
 const sites=tab?trainingSites:[...trainingSites.slice(2),0,9];
 const selected=sites.includes(t.selected)?t.selected:tab?5:sites.find(i=>i!==9&&!p.built[buildingIndex(i)])??9;
 const k=trainingSites.indexOf(selected);
 const wall=selected===9,slot=buildingIndex(selected);
 const cards=sites.map(i=>{
  const j=trainingSites.indexOf(i),fort=i===9,index=buildingIndex(i),open=fort||available(p,j);
  if(i===0){
   const tip='市集 · '+(p.built[0]?'交易资源':(buildIssue(p,0)||'可建造')+' · '+coins(buildings[0][1]));
   return '<button class="hallCard '+(p.built[0]?'':'unbuilt')+'" aria-pressed="'+(selected===0)+'" title="'+tip+'" aria-label="'+tip+'" onclick="selectLot(0)"><i class="rampart">'+hallGlyph(0)+'</i><span><b>市集</b><small>资源交易</small></span></button>'
  }
  const name=fort?walls[c.wall]:townNames()[i];
  const title=fort?'升级城墙 · 常备弓手 '+wallGuard(c)+' 人':hallLabel(i)+(open?'':' · 尚未建造');
  const detail=fort?title:title+' · '+(open?units(p.id,j)[2]+' · 每人 '+coins(prices[j]):(buildIssue(p,index)||'可建造')+' · '+coins(buildings[index][1]));
  const mark=fort?'Lv.'+c.wall:!open?'◇':tab?'×'+p.stock[j]:'✓';
  return '<button class="hallCard '+(open?'':'unbuilt')+'" aria-pressed="'+(i===selected)+'" title="'+detail+'" aria-label="'+detail+'" onclick="chooseHall('+i+')">'+
   (fort?'<i class="rampart">'+hallGlyph(8)+'</i>':modelTag(p.id,j))+
   '<span><b>'+(tab?units(p.id,j)[0]:name)+'</b><small>'+(fort?'城防':grades[j]+'阶')+'</small></span>'+
   '<i class="hallMark">'+(fort?'':hallGlyph(i===8?9:i))+'<em>'+mark+'</em></i></button>'
 }).join('');
 let cost,action,hint;
 if(wall){
  cost=wallCosts[c.wall];
  hint='城防弓手 ×'+wallGuard(c)+(cost?' → '+wallGuard({wall:c.wall+1}):'');
  action=btn(!cost?'已满级':p.builtToday?'今日已建':'升级城墙','fortify()','primary',!cost||p.builtToday||!pay(p,cost||[]))
 }else if(!available(p,k)){
  const issue=buildIssue(p,slot);
  cost=buildings[slot][1];
  hint=selected===0?'市集 · 交易六种资源':'解锁 '+units(p.id,k)[0];
  action=btn(issue||'建造','forge('+selected+')','primary',!!issue)
 }else{
  const n=hireMax(p,k,c);
  hint=hallLabel(selected)+' · 驻城 '+c.army[k];
  const qty=t.quantity=clamp(t.quantity||1,1,Math.max(1,n));
  cost=prices[k].map(v=>v*qty);
  const reason=!p.stock[k]?'兵源不足':!c.army[k]&&c.army.filter(Boolean).length>=5?'已满五队':k===6&&(ownHeroes(p).some(h=>h.army[6])||towns(p).some(q=>q.army[6]))?'已有七阶':'物资不足';
  const quantity=n>1?'<div class="recruitQuantity"><button aria-label="减少" onclick="setQuantity('+k+',-1)">−</button><input id="hireCount" type="range" min="1" max="'+n+'" value="'+qty+'" oninput="setQuantity('+k+',0)" aria-label="招募人数"><button aria-label="增加" onclick="setQuantity('+k+',1)">＋</button><button class="hireMax" onclick="setQuantity('+k+','+n+')">最大</button></div>':'';
  action=quantity+btn(n?'招募 × '+qty:reason,'recruit('+k+',townView.quantity||1)','primary hireConfirm',!n)
 }
 const restock=tab?'<div class="restock" title="每七日补充兵源，上限两批">'+commandArt('next')+'<span>再过 '+(7-(G.day-1)%7)+' 日<br>补充兵源</span></div>':'';
 return '<div class="hallGrid">'+cards+restock+'</div><div class="hallOrder"><b>'+hint+'</b>'+(cost?townCost(cost):'')+'<div>'+action+'</div></div>'
}
function setQuantity(k,step){
 const slider=get('hireCount');if(!slider||!townView)return;
 const qty=townView.quantity=clamp(+slider.value+step,1,+slider.max);
 slider.value=qty;
 const order=slider.closest('.hallOrder');
 order.querySelector('.hireConfirm').textContent='招募 × '+qty;
 order.querySelector('.townCost').outerHTML=townCost(prices[k].map(n=>n*qty))
}
function chooseHall(i){
 if(i===9)townTab(0,9);
 else townTab(townView.tab,i)
}
function visitingHero(c){
 const h=heroAt(c.n);
 return h?.id===c.id?h:null
}
function garrisonPanel(c){
 const h=visitingHero(c),one=!!townView.single;
 function column(army,left){
  const name=left?cityName(c):h?heroName(h):'未到访';
  const label=left?'城内驻军':h?'访城英雄':'暂无访军';
  const crest=left?hallGlyph(8):h?portrait(h,64):hallGlyph(6);
  const info=left?walls[c.wall]+' · 城防弓手 '+wallGuard(c)+' 人':h?name+' · '+heroLevel(h.xp)+' 级':'英雄到达城门即可调兵';
  const frame='<div class="dockCrest" title="'+info+'">'+crest+'<span>'+name+'</span></div>';
  const stacks=[];
  army.forEach((n,i)=>{
   if(!n)return;
   const to=left?h?.army:c.army;
   const reason=!h?'需要英雄到访':!left&&total(army)<=1?'英雄须保留一名随从':!to[i]&&to.filter(Boolean).length>=5?'对方已满五队':'';
   const max=one?1:left?n:Math.min(n,total(army)-1);
   const tip=units(c.id,i)[0]+' ×'+n+' · '+(reason||(left?'调给'+heroName(h):'留驻本城')+' '+max+' 人');
   stacks.push('<button class="dockUnit" data-rank="'+i+'" data-amount="'+n+'" aria-label="'+tip+'" title="'+tip+'" '+(reason?'disabled':'onclick="transfer('+i+','+left+','+max+')"')+'>'+modelTag(c.id,i)+'<strong>'+n+'</strong></button>')
  });
  while(stacks.length<5)stacks.push('<div class="dockEmpty" aria-hidden="true"></div>');
  return '<section>'+frame+'<div><header>'+label+'<small>'+total(army)+' 人</small>'+(left?'<span title="'+info+'">弓手 ×'+wallGuard(c)+'</span>':'')+'</header><div class="dockSlots">'+stacks.join('')+'</div></div></section>'
 }
 return '<div class="armyDock">'+column(c.army,true)+'<div class="dockModes">'+
 [false,true].map(single=>'<button aria-pressed="'+(one===single)+'" title="点击兵种肖像，'+(single?'每次调动一人':'调动整队，英雄至少留一人')+'" onclick="townView.single='+single+';redrawTownHUD()">'+(single?'单人':'整队')+'</button>').join('')+
 '</div>'+column(h?.army||zero(),false)+'</div>'
}
function marketPanel(t){
 const p=me(),trade=t.trade??={from:0,to:2,count:1};
 const {from,to}=trade,q=marketQuote(p,from,to);
 function shelf(side,caption){
  return '<section><b>'+caption+'</b><div class="goodsRack">'+goods.map((name,i)=>{
   const hint=caption+name+' · 库存 '+p.res[i];
   return '<button title="'+hint+'" aria-label="'+hint+'" aria-pressed="'+(trade[side]===i)+'" onclick="tradeSide(\''+side+'\','+i+')">'+icon(i)+'<small>'+name+'</small></button>'
  }).join('')+'</div></section>'
 }
 const qty=trade.count=clamp(trade.count,1,Math.max(1,q.max));
 return '<div class="tradePanel">'+shelf('from','付出')+shelf('to','换取')+
  '<div class="balance" id="tradeBill">'+tradeBill(trade,q)+'</div>'+
  '<div class="recruitQuantity"><button aria-label="减少" onclick="tradeCount(-1)">−</button><input type="range" id="tradeSlider" min="1" max="'+Math.max(1,q.max)+'" value="'+qty+'" aria-label="交易份数" oninput="tradeCount(0)"><button aria-label="增加" onclick="tradeCount(1)">＋</button><button class="hireMax" onclick="tradeCount('+q.max+')">最大</button></div>'+
  btn(q.max?'确认交易':goods[from]+'不足','confirmTrade()','primary',!q.max)+'</div>'
}
function tradeBill({from,to,count},q){
 function side(id,n){
  return '<span>'+icon(id)+'<b>'+Math.abs(n)+' '+goods[id]+'</b><small>结余 '+(me().res[id]+n)+'</small></span>'
 }
 return side(from,-count*q.give)+'<button title="交换方向" aria-label="交换方向" onclick="tradeSide(\'from\','+to+')">⇄</button>'+side(to,count*q.get)
}
function tradeSide(side,id){
 const t=townView.trade,other=side==='from'?'to':'from';
 if(t[other]===id)t[other]=t[side];
 t[side]=id;t.count=1;redrawTownHUD()
}
function tradeCount(step){
 const t=townView.trade,s=get('tradeSlider');
 t.count=clamp(+s.value+step,1,+s.max);s.value=t.count;
 get('tradeBill').innerHTML=tradeBill(t,marketQuote(me(),t.from,t.to))
}
function confirmTrade(){
 const t=townView;
 if(!t||t.tour||t.tab!==4||t.c.id!==G.you)return;
 const {from,to,count}=t.trade,q=marketQuote(me(),from,to);
 if(!exchange(me(),from,to,count))return;
 t.trade.count=1;save();redrawTownHUD();ring(660);
 toast(goods[from]+' −'+q.give*count+'　'+goods[to]+' +'+q.get*count)
}
function townSheet(tab){
 const t=townView,c=t.c,p=me();
 let html='';
 if(tab<2)html=hallGrid(t,tab);
 if(tab===3)html=tavernList(c);
 if(tab===4)html=marketPanel(t);
 const note='在外 '+ownHeroes(p).length+' / 5 · 点肖像查看英雄';
 return `<aside class="plate" id="townSheet"><div class="sheetHead"><h3>${['城内建设','招募兵种','','酒馆招贤','市集'][tab]}</h3>${btn('×','townTab(-1)','round',false,'收起')}</div>
 ${tab!==3?'':'<small class="sheetNote">'+note+'</small>'}<div id="cityScroll">${html||'<p>暂无可调遣的队伍。</p>'}</div></aside>`
}
function townCost(cost){
 return '<div class="townCost">'+cost.map((v,i)=>v?`<span class="${me().res[i]<v?'short':''}" title="${goods[i]}">${icon(i)}${v}</span>`:'').join('')+'</div>'
}
function redrawTownHUD(){cityHUD(get("cityScroll")?.scrollTop)}
function cityTasks(tab){
 const actions=[
  ['建设','M3 14Q11 13 16 7Q21 13 29 14L26 17H6ZM16 4V7M8 17V26M24 17V26M13 26V20H19V26M4 27H28M10 14H22'],
  ['招募','M3 17H21L20 14Q19 7 12 7Q5 7 4 14ZM12 5V13M5 18L4 25L8 27L9 21M12 17V22M15 21L16 27M24 17V27M19 22H29'],
  ['酒馆','M8 5H24L21 10Q31 25 21 27H11Q1 25 11 10ZM10 10H22M11 18H21M16 14V23'],
  ['市集',hallPaths[0]]
 ];
 return '<div class="cityTasks" role="group" aria-label="城务">'+actions.map(([name,path],j)=>{const i=j>=2?j+1:j;return `<button title="${name}" aria-label="${name}" aria-pressed="${tab===i}" aria-controls="townSheet" onclick="townTab(${tab===i?-1:i})"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${path}"/></svg></button>`
 }).join('')+'</div>'
}
function cityHUD(scroll=0){
 const t=townView,p=me(),many=t.tour||towns(p).length>1;
 const next=(s,text)=>many?btn(text,'townShift('+s+')','switchCity',false,s<0?'上一城':'下一城'):'';
 tags.innerHTML='<div class="placePin" role="tooltip" hidden></div>';
 t.tip=tags.firstChild;t.cursor=null;t.hitKey=undefined;
 const exit=t.tour?'返回卷首':'回到地图';
 const caption=t.selected===9?walls[t.c.wall]:t.selected<0?t.theme.title:townNames()[t.selected];
 hud.innerHTML=`<header class="cityTop"><div class="cityTitle">${next(-1,'‹')}${badge(t.id)}<span>${cityName(t.c)}</span>${next(1,'›')}</div>
 ${t.tour?'<div class="cityTourNav">'+factions.map((f,i)=>btn(f[0],'townTour('+i+')',i===t.id?'current':'')).join('')+'</div>':wallet()}
 ${btn(exit+'　↗','leaveTown()','cityExit')}</header>
 <div class="townTools">
 ${commandKey(t.night?'day':'night',t.night?'切换日景':'切换夜景','townLight(townView.lightingChoice=!townView.night);redrawTownHUD()')}${commandKey('wide','全景 (空格)','townTab(-1)')}${townScore.button()}</div>
 ${t.tab>=0?townSheet(t.tab):''}
 ${t.tour?'<div class="cityBase"><div class="citySummary">城景巡游　·　'+caption+'</div></div>':'<footer id="townDock">'+garrisonPanel(t.c)+cityTasks(t.tab)+'</footer>'}`;
 const body=get('cityScroll');if(body){
  body.scrollTop=scroll;
  const target=body.querySelector('.chosen');
  if(target&&!scroll)target.scrollIntoView({block:'nearest'});
 }
 miniatures();redraw=true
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
 title.textContent=cityName(t.c);
 t.tip.hidden=!lot;
 if(!lot)return;
 const i=lot.userData.lot;
 t.tip.textContent=hallLabel(i)+(t.tour||i===7?'':i===0?(me().built[0]?' · 交易资源':' · 待建'):!available(me(),trainingSites.indexOf(i))?' · 待建':' · 可招 '+hireMax(me(),trainingSites.indexOf(i),t.c));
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
 const slot=buildingIndex(i);
 if(!townView||townView.tour||slot<0||!build(me(),slot))return;
 if(i===0)townView.tab=4;
 putDistrict(i,true);ring(320);save();
 const scroll=get('cityScroll').scrollTop;townView.selected=i;townFocus(i);cityHUD(scroll);
 toast(buildings[slot][0]+'已落成')
}
function recruit(i,n){
 if(!townView||townView.tour||!hire(me(),i,n,townView.c))return;
 townView.quantity=1;ring(640);save();redrawTownHUD()
}
function transfer(i,back=false,amount=1){
 if(!townView||townView.tour)return;
 const c=townView.c,p=visitingHero(c);
 if(!p||!Number.isInteger(amount)||amount<1)return;
 const from=back?c.army:p.army,to=back?p.army:c.army;
 if(p.n<0||!from[i]||!back&&total(from)<=1||!to[i]&&to.filter(Boolean).length>=5)return;
 const n=Math.min(amount,from[i],back?Infinity:total(from)-1);to[i]+=n;from[i]-=n;save();redrawTownHUD()
}
function leaveTown(){
 viewport.style.cursor='';
 const t=townView;townView=null;townScore.play(false);heldKeys.clear();drag=null;
 document.body.classList.remove('inside','panorama');
 stage=worldView;cam=travelCamera;clean(t.scene);t.reflect?.dispose();
 if(t.tour){
  G=land=null;
  if(location.hash==='#city')history.replaceState(null,'',location.href.split('#')[0]);
  return home()
 }
 if(t.focusHero)homeCamera(true);updateCamera();refresh();redraw=true
}
