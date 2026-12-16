'use strict';
let renderer,stage,field,cam,worldView,fightView,focus={x:-6,z:14,y:0},span=26,yaw=0,tick=0,
 pins=[],signs=[],motion=[],heroModels=[],lootModels={},flagModels=[],pathGroup,fx=[],mapMode=true,redraw=true;
const get=id=>document.getElementById(id), put=(o,x,y,z,scene=stage)=>{o.position.set(x,y,z);scene.add(o);return o},
 river=z=>1.45*sin(.225*z+land.map*.5)+.36*cos(.55*z)-.8,
 riverWidth=z=>1.19+.28*sin(z*.41)+([3,7,10].includes(land.map)?1.85:0),
 bank=(x,z)=>Math.abs(x-river(z))-riverWidth(z),
 relief=(x,z)=>.105*sin(.61*x+.8*z)+.094*cos(1.04*x-z*.42)+.19*sin(.27*x-.1*z),
 ground=(x,z)=>.28+relief(x,z)*.58+clamp(bank(x,z),-1,0)*.43,
 height=(x,z)=>Math.max(.32,ground(x,z));
let travelCamera,battleCamera,pitch=.46,lookY=1,portraitView=false;
const heldKeys=new Set();
function init3(){
 renderer=new T.WebGLRenderer({canvas:get('view'),antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.setPixelRatio(Math.min(devicePixelRatio*1.19,2));renderer.setSize(innerWidth,innerHeight,false);
 cam=travelCamera=new T.PerspectiveCamera(42,1,.055,240);
 battleCamera=new T.PerspectiveCamera(31,1,.047,240);
 window.addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight,false);redraw=true});
 requestAnimationFrame(draw)
}
function sceneBase(battle=false){
 const sc=new T.Scene();sc.background=new T.Color('#b0d7cc');
 let sun=new T.DirectionalLight('#ffebc5',battle?2.28:3.09);
 let size=battle?16:40;
 sun.position.set(-27,battle?39:31,16);sun.castShadow=true;
 sun.shadow.mapSize.setScalar(battle?2048:Math.min(4096,renderer.capabilities.maxTextureSize));
 Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.1,far:116});
 sun.shadow.bias=-.00026;sun.shadow.normalBias=.024;sun.shadow.radius=3;
 sc.add(new T.HemisphereLight(battle?'#ffeede':'#dceaff',battle?'#b5c4bc':'#b39b82',battle?1.35:1.305),sun);
 if(!battle){sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;sc.userData.sun=sun;sc.add(mountainSky())}
 sc.fog=new T.Fog(battle?'#cbe3d9':'#abc1c3',battle?79:81,battle?101:105);
 return sc
}
function clean(group){
 if(!group)return;
 group.traverse(o=>{if(o.isSkinnedMesh){disposeLuMesh(o);return}o.geometry?.dispose();if(!o.material?.map?.userData.shared)o.material?.map?.dispose();if(o.isInstancedMesh)o.dispose();o.material?.dispose();o.shadow?.dispose()})
}
function tree(b,x,y,z,h,style){
 let pine=style===0;
 let leaf=[['#134137','#22584a','#277055','#36814e'],['#3a6632','#619139','#89aa41','#bcc552'],['#ae452a','#d45724','#ed8525','#ffbb42'],['#af4c63','#e7788c','#feaba5','#ffdaca']][style];
 if([8,11].includes(land.map))leaf=["#264b4b","#55716c","#aec8bd","#edf3e9"];
 b.cyl(x,y+h*.29,z,.033*h,h*.068,.6*h,umber,5);
 if(pine){
  for(let i=0;i<4;i++){
   let w=.29-i*.041;
   b.cyl(x,y+(.39+i*.169)*h,z,.019*h,w*h,.41*h,leaf[i],8,i*.6);
   for(let k=0;k<6;k++){
    let a=k*tau/6+i*.52,X=x+cos(a)*w*h,Z=z+sin(a)*w*h,Y=y+(.225+i*.17)*h;
    b.tri([x+cos(a-.55)*w*h*.72,Y+.04,Z],[X,Y-.05,Z],[x,Y+h*.2,z],leaf[i])
   }
  }
 }else{
  for(let i=0;i<6;i++){
   let a=i*2.4,l=i===5?0:h*(.12+rand()*.19),X=x+l*cos(a),Z=z+l*sin(a),Y=y+h*(i===5?.94:.55+.29*rand());
   if(i<3)b.bar(x,y+.25*h,z,X,Y,Z,.046*h,umber);
   b.rock(X,Y,Z,h*.28,h*.211,h*.27,leaf[i===5?3:Math.floor(rand()*3)],0,a);
   b.rock(X,Y+.087*h,Z,h*.21,h*.154,h*.192,leaf[i===5?3:2],0,a); for(let k=0;k<10;k++){let u=k*2.4+i,v=k*.1,w=h*.24*Math.sqrt(1-v*v),xx=X+w*cos(u),zz=Z+w*sin(u),yy=Y+h*(v*.192+.045),d=h*.07;b.tri([xx-d,yy,zz],[xx,yy+d*.81,zz+d],[xx+d,yy,zz-d],leaf[k>6?3:k%3])}
  }
 }
}
function mountainSky(){
 let mat=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
 fragmentShader:worldFragment+`
 varying vec3 ray;
 void main(){
  vec3 v=normalize(ray);
  float y=max(v.y,0.);
  vec3 color=mix(vec3(.442,.545,.564),vec3(.086,.25,.397),sqrt(min(1.,y*1.55)));
  vec2 uv=v.xz*1.12/(y+.06);
  float a=0.,weight=.47;
  for(int i=0;i<6;i++){a+=groundNoise(uv)*weight;uv=mat2(1.55,-1.41,1.41,1.55)*uv;weight*=.54;}
  color=mix(color,mix(vec3(.48,.584,.636),vec3(1.,.901,.771),a),smoothstep(.37,.69,a)*smoothstep(.0,.125,y));
  float d=clamp(dot(v,normalize(vec3(-.64,.42,.37))),0.,1.);
  color+=vec3(.97,.66,.32)*(.29*pow(d,7.)+.37*pow(d,56.)+1.5*pow(d,1260.));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`});
 let mesh=new T.Mesh(new T.SphereGeometry(185,48,32),mat);mesh.frustumCulled=false;mesh.renderOrder=100;return mesh
}
// Visual approaches bend around the ramparts. Routing and AI retain the
// original node numbers, distances, and movement costs in land.pts.
let mapSites=[];
function approachRoads(){
 mapSites=land.pts.map(p=>({...p}));
 const lanes=new Map();
 for(let path of land.links){
  for(let ids of [path,path.slice().reverse()]){
   let c=land.pts[ids[0]];if(!cityAt(c.n))continue;
   let end=land.pts[ids[Math.min(ids.length-1,5)]],s=end.x<c.x?-1:1;
   let dx=Math.abs(end.x-c.x),dz=end.z-c.z;
   let gate=mapSites[c.n];gate.z=c.z+4.31;
   if(dz>2.5){
    for(let k=1;k<4;k++){
     let p=mapSites[ids[k]];p.x=c.x+s*(dx*k/4+.25*sin(k));p.z=gate.z+(dz-4.31)*k/4
    }
    continue
   }
   let key=c.n+'/'+s,lane=lanes.get(key)||0;lanes.set(key,lane+1);
   for(let k=1;k<=3;k++){
    let p=mapSites[ids[k]];
    p.x=c.x+s*[0,1.82,2.91,Math.max(2.91,dx*.64)][k]+s*lane*[0,.344,1.042,.916][k];
    p.z=c.z+[0,3.69,2.37,Math.max(-1.92,dz*.51)][k]+lane*[0,1.014,.83,.061][k]
   }
   if(dz< -2.75){
    let p=mapSites[ids[4]];p.x=c.x+s*Math.max(2.48,dx*.8);p.z=c.z+dz*.8
   }
  }
 }
}
function buildWorld(){
 land.obstacles=[];
 approachRoads();
 clean(worldView);clean(fightView);stream?.mirror.dispose();fightView=null;rand=seed(338+land.map);
 mapMode=true;stage=worldView=sceneBase();portraitView=false;heldKeys.clear();document.body.classList.remove('panorama');
 const fill=new T.PointLight('#ffeedc',0,1.58,1.6);
 stage.add(fill);stage.userData.portraitFill=fill;
 const terrain=meadows(),{shade}=terrain,{plant,flush}=nursery(),rockwork=new Batch();
 field=terrain.field;
 const centers=land.cities.map(n=>land.pts[n]);
 function clear({x,z},r){
  if(bank(x,z)<r*.74)return false;
  for(let p of centers){
   let dx=Math.abs(x-p.x),dz=z-p.z;
   if(dx<2.58+r&&Math.abs(dz)<2+r||r>0&&dx<2.35+r&&dz>0&&dz<7.5+r)return false
  }
  for(let p of mapSites){
   let dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<(r+.65)**2)return false
  }
  return true
 }
 rocksAndHills(rockwork,clear,shade,plant);greenBelt(clear,shade,plant,rockwork);flush();
 for(let i=0;i<640;i++){
  let z=68*rand()-34,s=rand()<.5?-1:1,x=river(z)+s*(riverWidth(z)+rand()*.41-.24),r=.05+rand()*.226;
  outcrop(rockwork,x,ground(x,z)-.137,z,r,r+.09,r*.77,8)
 }
 stage.add(rockwork.mesh(surface('stone')));riverSurface();landmarks(shade);
 pathGroup=new T.Group();stage.add(pathGroup);
 initObjects();connectMeadows();syncWorld();homeCamera(true);redraw=true
}
function initObjects(){
 heroModels=[];flagModels=[];lootModels={};pins=[];signs=[];
 for(let p of G.ps){
  let h=mountedHero(p.id);h.scale.setScalar(.49);h.rotation.y=PI-.71;heroModels.push(h);stage.add(h);
  if(p.id===2)loadLuModel().then(root=>{
   if(!heroModels.includes(h)){disposeLuModel(root);return}
   h.rig.fitLu(root);
   worldView.userData.sun.shadow.needsUpdate=true;redraw=true
  }).catch(err=>console.warn('Using fallback rider for 陆惊鸿',err));
  let b=new Batch();pennant(b,p.id);flagModels.push(b.mesh(surface('patina',{fabric:'pennant'})));stage.add(flagModels.at(-1))
 }
 for(let n in G.drops){
  let pt=mapSites[n],m=hoard(G.drops[n]);m.userData.node=+n;
  let [a,b]=pt.to.map(i=>mapSites[i]);let theta=b?Math.atan2(b.x-a.x,b.z-a.z):0;
  let offset=pt.to.length>2?.51:.417,x=pt.x+offset*cos(theta),z=pt.z-offset*sin(theta);
  if(bank(x,z)<-.05&&bank(pt.x,pt.z)>.45){x=2*pt.x-x;z=2*pt.z-z}
  lootModels[n]=put(m,x,walkHeight(x,z),z)
 }
 for(let n in G.guards){
  let p=mapSites[n],m=troop(G.guards[n].f,G.guards[n].army.findIndex(count=>count>0));
  m.scale.setScalar(.426);m.rotation.y=-.45;m.userData.node=+n;lootModels['g'+n]=put(m,p.x+.55,walkHeight(p.x+.55,p.z+.62),p.z+.62)
 }
 }
const decks=[];
function walkHeight(x,z){
 let y=ground(x,z)-.007;
 for(let {a,c,s,l} of decks){
  let X=x-a.x,Z=z-a.z;
  if(Math.abs(X*s+Z*c)>.657)continue;
  let t=X*c-Z*s,d=Math.max(-t,t-l);
  if(d<=0)return .628;
  if(d<.816)y=Math.max(y,.622+(y-.596)*Math.floor(d/.136)/5)
 }
 return y
}
function anchor(p){
 let k=mapSites[p.n];if(!k)return vec(0,0,0);
 let x=k.x,z=k.z+(G.shrines[p.n]?1:0);
 return vec(x,walkHeight(x,z),z)
}
function syncWorld(){
 worldView.userData.sun.shadow.needsUpdate=true;
 for(let i=0;i<6;i++){
  let p=G.ps[i],m=heroModels[i];m.userData.node=p.n;m.visible=p.n>=0&&!p.out;m.position.copy(anchor(p));
  let c=G.cities[i],pt=land.pts[c.n],flag=flagModels[i];if(flag.userData.id!==c.id){
    let b=new Batch();pennant(b,c.id);let old=flag.geometry;flag.geometry=b.mesh().geometry;old.dispose();flag.userData.id=c.id
  }
  flag.position.set(pt.x+1.79,height(pt.x,pt.z)+1.541,pt.z+.78)
 }
 for(let k in lootModels)lootModels[k].visible=k.startsWith('g')?!!G.guards[k.slice(1)]:G.drops[k]!=null;
 redraw=true
}
let entrance;
function openVista(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const player=heroModels[G.you].position;
 entrance={x:focus.x,z:focus.z,span,pitch,yaw,player,start:null};
}
function glide(ms){
 let a=entrance;
 if(a.start==null)a.start=performance.now();
 let t=clamp((ms-a.start-470)/3050,0,1),u=t*t*(3-2*t);
 let mix=(from,to)=>from+(to-from)*u;
 yaw=mix(-.842,a.yaw);pitch=mix(.023,a.pitch);
 span=mix(Math.min(2.12,innerWidth/innerHeight)*2.52,a.span);
 focus.x=mix(a.player.x+.61*cos(yaw),a.x);focus.z=mix(a.player.z-.61*sin(yaw),a.z);
 if(t===1)entrance=null;
 redraw=true
}
function homeCamera(first=false){
 entrance=null;
 portraitView=false;
 let p=mapSites[me().n]||land.pts[towns(me())[0]?.n]||{x:0,z:0};
 focus={x:p.x+(first?2.85:0),z:p.z+(first&&cityAt(me().n)?-2.4:0)};
 if(first||pitch<.33||span<10||span>42){span=innerWidth<700?10:16.3;yaw=-.36;pitch=.361}
 redraw=true
}
function inspectHero(){
 entrance=null;
 if(portraitView||me().n<0){homeCamera(true);return}
 let m=heroModels[G.you];
 focus={x:m.position.x,z:m.position.z};portraitView=true;
 yaw=m.rotation.y-PI;pitch=.018;span=Math.min(2.12,innerWidth/innerHeight)*2.46;redraw=true
}
function heroPortrait(){
 if(!mapMode||me().n<0||busy)return;
 entrance=null;portraitView=true;
 const m=heroModels[G.you];
 yaw=m.rotation.y-.62;pitch=.042;
 span=Math.min(2.12,innerWidth/innerHeight)*.46;
 redraw=true
}
function showPath(arr=[],target=null,pickup=false){
 clean(pathGroup);pathGroup.clear();let b=new Batch(),u=mapSites[me().n];
 if(!u)return;
 arr.forEach((n,i)=>{
  let a=mapSites[n],l=dist(u,a),c=i<me().mp?'#fff27c':'#fafafa';
  for(let j=.25;j<l;j+=.36){let x=u.x+(a.x-u.x)*j/l,z=u.z+(a.z-u.z)*j/l;b.rock(x,bank(x,z)<.6?.77:height(x,z)+.124,z,.081,.065,.087,c)}
  u=a
 });
 if(target!=null){
  const v=pickup?lootModels[target]?.position:mapSites[target];
  if(v){
   let Y=walkHeight(v.x,v.z)+.057;
   let ring=new T.Mesh(new T.RingGeometry(.382,.426,64),new T.MeshBasicMaterial({color:pickup?'#ffd361':'#fff8bd',side:T.DoubleSide}));
   ring.rotation.x=-PI/2;put(ring,v.x,Y,v.z,pathGroup)
  }
 }
 if(arr.length)pathGroup.add(b.mesh(new T.MeshBasicMaterial({vertexColors:true})));
 redraw=true
}
function project(x,y,z){
 let p=vec(x,y,z).project(cam);
 if(p.z>1||p.z< -1)return [-9999,-9999];
 return [(p.x+1)*innerWidth*.5,(1-p.y)*innerHeight*.5]
}
function pointerRay(x,y){
 let ray=new T.Raycaster();ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);return ray
}
function unproject(x,y,h=0){
 let {origin,direction}=pointerRay(x,y).ray,d=(h-origin.y)/direction.y;
 return origin.addScaledVector(direction,d>0?Math.min(d,208):208)
}
function moveCamera(dx,dz){
 portraitView=false;
 focus.x=clamp(focus.x+dx*cos(yaw)+dz*sin(yaw),-land.R-5,land.R+5);
 focus.z=clamp(focus.z-dx*sin(yaw)+dz*cos(yaw),-land.R-5,land.R+5);
 redraw=true
}
function updateCamera(){
 if(townView){townLens();return}
 let ar=innerWidth/innerHeight;
 cam=mapMode?travelCamera:battleCamera;
 if(mapMode){
  let player=heroModels[G.you];
  const close=portraitView?clamp((1.94-span/Math.min(ar,2.12))/1.49,0,1):0;
  if(portraitView&&player?.visible){
   focus.x=player.position.x+.623*cos(yaw)*(1-close)-.033*sin(player.rotation.y)*close;
   focus.z=player.position.z-.623*sin(yaw)*(1-close)-.033*cos(player.rotation.y)*close
  }
  cam.aspect=ar;
  let r=span/(Math.min(ar,2.12)*2*Math.tan(cam.fov*PI/360));
  lookY=(portraitView?player.position.y:Math.max(.15,ground(focus.x,focus.z)))+(portraitView?.786+.325*close:Math.min(1.22,.709+span*.026));
  let x=focus.x+sin(yaw)*cos(pitch)*r,z=focus.z+cos(yaw)*cos(pitch)*r;
  cam.near=.055;
  cam.position.set(x,Math.max(lookY+r*sin(pitch),ground(x,z)+.27),z);cam.lookAt(focus.x,lookY,focus.z);
  const fill=worldView.userData.portraitFill;
  fill.intensity=.62*close;
  if(close)fill.position.set(focus.x+.63*sin(yaw-.67),lookY+.39,focus.z+.63*cos(yaw-.67));
  stage.fog.near=Math.max(1.2,r*clamp(.4+.46*pitch,.56,.965));stage.fog.far=r+Math.max(67,span*1.13)
 }else battleLens(ar);
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function draw(ms){
 requestAnimationFrame(draw);if(heroGallery||!stage||!get('screen').hidden||document.hidden)return;
 let dt=Math.min(.065,(ms-tick)*.001),moving=heldKeys.size;
 if(ms-tick<32&&!entrance&&!redraw&&!moving&&!motion.length&&!fx.length)return;tick=ms;
 if(townView){townFrame(ms,dt);return}
 if(mapMode){
  if(entrance){
   if(moving||busy||modal)entrance=null;
   else glide(ms)
  }
  if(moving&&!modal&&!busy){
   let step=Math.min(span*.52,13)*dt,axis=(a,b)=>+heldKeys.has(a)-heldKeys.has(b);
   if(heldKeys.has('KeyQ')||heldKeys.has('KeyE')){yaw+=axis('KeyE','KeyQ')*dt*1.53;redraw=true}
   if(heldKeys.has('ArrowDown')||heldKeys.has('ArrowUp')){tiltCamera(axis('ArrowUp','ArrowDown')*dt);redraw=true}
   let dx=axis('KeyD','KeyA'),dz=axis('KeyS','KeyW');if(dx||dz)moveCamera(dx*step,dz*step)
  }
  if(motion.length)advanceMarch(ms);
 }else{
  if(moving&&!modal){
   const axis=(a,b)=>+heldKeys.has(a)-heldKeys.has(b),v=dt*5.6;
   if(axis('KeyD','KeyA')||axis('KeyS','KeyW'))battlePan(axis('KeyD','KeyA')*v,axis('KeyS','KeyW')*v);
   battleOrbit(axis('KeyQ','KeyE')*dt*215,axis('ArrowUp','ArrowDown')*dt*200)
  }
  foregroundLimit.value=0;breeze.value=ms*.001;
  for(let i=0;i<chars.length;i++)if(chars[i].visible&&chars[i]!==fx[0]?.m)idlePose(chars[i],ms*.001+i*1.79);
  animateCombat(ms)
 }
 updateCamera();
 if(mapMode){
  if(redraw||motion.length)placePins();
  updateWater(ms)
 }else placeRanks();
 renderFrame();redraw=false
}
