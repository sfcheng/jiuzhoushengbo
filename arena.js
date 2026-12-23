'use strict';
// Battle has its own lens and orbit, so the world view survives encounters.
let arena;
function frameArmy(close=false){
 const unit=BT.u;
 if(close){
  const actor=chars[unit.id],sign=unit.s?1:-1;
  arena={x:actor.position.x,z:actor.position.z,y:1.08,pitch:.15,yaw:-sign*1.976,range:4.48,follow:unit.id};
 }else arena={x:0,z:1.49,y:.55,pitch:clamp(1.36-innerWidth/innerHeight*.368,.62,.91),yaw:0,range:0,follow:null};
 redraw=true;updateCamera()
}
function toggleBattleLens(){frameArmy(arena.follow==null)}
function battleOrbit(dx,dy){
 const a=arena;if(!a.range)a.range=a.distance;a.yaw-=dx*.006;arena.pitch=clamp(arena.pitch+dy*.005,-.055,1.545);redraw=true
}
function battlePan(dx,dz){
 let a=arena; a.follow=null;
 a.x=clamp(a.x+cos(a.yaw)*dx+sin(a.yaw)*dz,-fieldX,fieldX);
 a.z=clamp(a.z+cos(a.yaw)*dz-sin(a.yaw)*dx,-fieldZ,fieldZ);
 redraw=true
}
function battleLens(ar){
 let a=arena,alpha=a.pitch,g=a.yaw;
 if(a.follow!=null){
  let model=chars[a.follow];
  if(model?.visible){a.x=model.position.x;a.z=model.position.z}
 }
 cam.aspect=ar;
 // Fit all eight corners of the playing volume, even at an oblique angle.
 let h=Math.tan(cam.fov*PI/360),d=0;
 for(let x of [-fieldX-.43,fieldX+.43])for(let z of [-fieldZ-a.z,fieldZ-a.z])for(let y of [-.46,1.57]){
  let depth=x*sin(g)+z*cos(g),cx=x*cos(g)-z*sin(g),cy=y*cos(alpha)-depth*sin(alpha);
  d=Math.max(d,depth*cos(alpha)+y*sin(alpha)+Math.max(Math.abs(cx)/(ar*.92),Math.abs(cy)/(cy<0?.744:.815))/h)
 }
 d=Math.max(d,(fieldX+3.6)/(ar*.942*h));
 a.distance=a.range||d;
 let arm=cos(alpha)*a.distance;
 cam.position.set(a.x+sin(g)*arm,Math.max(.66,a.y+sin(alpha)*a.distance),a.z+cos(g)*arm);
 cam.lookAt(a.x,a.y,a.z);
 stage.fog.near=a.distance+3;stage.fog.far=a.distance+(spellShow?18:39);
 const toggle=get('battleLens'),text=a.follow==null?'临阵视角　F':'回看全阵　F';
 if(toggle&&toggle.title!==text){toggle.title=text;toggle.setAttribute('aria-label',text)}
}
// The battlefield is the same continuous meadow under troops, highlights and scenery.
// Keep the rampart outside the playable grid, with a clear gate for the commander.
function siegeRampart(level){
 const b=new Batch(),h=.55+.46*level,wall=level===3?'#545356':'#696b65',cap=level===3?'#bc8746':'#9c9888';
 for(const side of [-1,1]){
  if(level===1){
   for(let j=0;j<26;j++){
    const z=side*(1.8+.3*j);
    b.box(0,h/2,z,.29,h,.272,j%2?'#70482d':'#845734')
   }
   for(const y of [.28,.82])b.box(-.15,y,side*5.55,.12,.116,7.8,'#462b1a');
  }else{
   b.box(0,h/2,side*5.55,.85,h,7.8,wall);
   for(let j=0;j<5;j++)for(let k=0;k<10;k++)
    b.box(-.426,h*(j+.5)/5,side*(2.06+k*.766),.066,h/5-.022,.741,(k+j)%3?wall:'#827e74');
   b.box(0,h,side*5.55,1,.128,7.86,cap);
   for(let j=0;j<9;j++)b.box(-.28,h+.207,side*(1.92+j*.9),.32,.39,.51,wall);
   for(const z of [2,8.9]){
    b.box(0,h*.56,side*z,1.32,h*1.12,1.42,wall);
    pavilion(b,0,h*1.12,side*z,.82,.84,.85,level===3?'#b8702c':'#385258');
   }
  }
 }
 put(b.mesh(surface('patina')),fieldX+3.68,groundY,0)
}
function arenaDecor(){
 if(pending?.wall)siegeRampart(pending.wall);
 const hills=new Batch(),stones=new Batch(),sprigs=new Batch(),{plant,flush}=nursery();
 stage.fog.color.set('#bad3d5');stage.add(mountainSky());
 const ground=new T.PlaneGeometry(144,144);ground.rotateX(-PI/2);
 const turf=put(new T.Mesh(ground,surface('field',{vertexColors:false,side:T.FrontSide})),0,groundY-.006,0);
 turf.receiveShadow=true;
 const winter=[8,11].includes(land.map),dry=land.map===2;
 const grass=winter?['#92a297','#cccebb','#839e9f']:dry?['#a57e39','#c9a146','#b89a56']:['#809142','#537429','#b8ae57','#96b346','#466129'];
 function tuft(x,z,h,n){
  const leaf=choose(grass),y=groundY-.012;
  for(let j=0;j<n;j++){
   let a=j*2.4+rand(),u=cos(a),v=sin(a),w=h*(.032+rand()*.061),l=h*(.26+rand()*.66);
   let X=x+h*u*rand()*.3,Z=z+h*v*rand()*.3;
   let dx=u*l*.61,dz=v*l*.61;
   sprigs.tri([X-w*v,y,Z+w*u],[X+w*v,y,Z-w*u],[X+dx,y+l,Z+dz],leaf,.57+rand()*.8)
  }
 }
 for(let i=0;i<3000;i++){
  let x=rand()*38-19,z=rand()*28-14,out=Math.max(Math.abs(x)-fieldX,Math.abs(z)-fieldZ);
  if(out<.12){if(rand()<.54)tuft(x,z,.065+rand()*.068,5);continue}
  if(Math.abs(x)>fieldX&&Math.abs(z)<1.4)continue;
  let h=.16+rand()**2*.44;
  for(let k=0;k<3;k++)tuft(x+rand()*.43,z+rand()*.37,h,7);
  if(i%4===1){
   const petal=choose(['#f9d54a','#fff2bf','#f0c177','#ef9166','#faf7d4']);
   for(let j=0;j<4;j++){
    const X=x+rand()*.5,Z=z+rand()*.49,y=groundY+h*(.6+rand()*.45);
    sprigs.tri([X-.019,groundY,Z],[X+.012,groundY,Z],[X+.024,y,Z+.044],'#587034');
    sprigs.rock(X+.023,y,Z+.04,.039,.024,.04,petal)
   }
  }
 }
 for(let id of BT.rocks){
  let t=cell(id),x=bx(t.x),z=bz(t.z);
  outcrop(stones,x,groundY-.1,z,.651,.959,.565,13,.22);
  outcrop(stones,x-.317,groundY-.08,z+.194,.349,.514,.36,11);
  for(let i=0;i<15;i++){
   let a=i*2.4,X=x+.581*cos(a),Z=z+.54*sin(a);
   if(i%2)tuft(X,Z,.265,9);
   else outcrop(stones,X,.085,Z,.132,.073+rand()*.16,.124,8)
  }
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const b=new Batch();
   for(let k=0;k<=j;k++)pavilion(b,0,.12+k*1.56,0,3-k*.49,1.46,1.95-k*.29,'#3b5450');
   put(b.mesh(surface('patina')),s*(20+j*2),0,(j-1)*14+1).rotation.y=-s*PI*.5
  }
  for(let i=0;i<2;i++){
   const X=s*(fieldX+1.4),Z=(i?1:-1)*(fieldZ-.58);
   const post=new Batch();pennant(post,s<0?pending.p:pending.f);
   let standard=put(post.mesh(surface('patina',{fabric:'pennant'})),X,groundY,Z);
   standard.rotation.y=s<0?PI:0;standard.scale.setScalar(1.41)
  }
  const id=s<0?pending.p:pending.f;
  if(s<0||pending.q>=0)fieldCommander(id,s);
  else{
   let b=new Batch();pennant(b,id);
   let flag=put(b.mesh(surface('patina',{fabric:'pennant'})),fieldX+2,groundY,0);
   flag.scale.setScalar(1.69);
   for(let j=0;j<6;j++)outcrop(stones,fieldX+2+.45*cos(j),.068,.27*sin(j),.32,.28+rand()*.34,.28,8)
  }
 }
 for(let i=0;i<64;i++){
  let a=i*tau/64,l=31+rand()*12,h=4+rand()*12;
  outcrop(hills,l*sin(a),-1,l*cos(a),4.9,h,5.5,15,.24);
  for(let j=0;j<4;j++){
   let r=17+rand()*9;plant(r*sin(a)+rand(),0,r*cos(a)+rand(),2.51+rand()*6,choose([0,0,1,2]))
  }
  const x=(rand()-.5)*35,z=-12-rand()*4;
  if(i%3===0)outcrop(stones,x,-.24,z,1.8,1.53,1.4,12);
  plant(x,0,z,1.37+rand()*3.3,choose([0,0,1,1,2,3]))
 }
 flush();const rocks=stones.mesh(surface('stone'));rocks.name='ArenaRocks';
 stage.add(hills.mesh(surface('stone')),rocks);
 const leaves=sprigs.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));leaves.castShadow=false;stage.add(leaves)
}
function fieldCommander(id,s){
 const scene=fightView,x=s*(fieldX+2.16);
 const m=put(mountedHero(id),x,groundY,0,scene);
 m.name='Commander-'+id;
 m.rotation.y=-s*PI*.5;
 attachRiderPair(id,m,()=>fightView===scene,commander(pending,s<0?0:1)?.slot);
 let f=new Batch();pennant(f,id);
 let flag=put(f.mesh(surface('patina',{fabric:'pennant'})),x+s*1.01,groundY,-.69);
 flag.scale.setScalar(1.83);flag.rotation.y=s<0?PI:0
}
function markTile(t){
 const geo=new T.PlaneGeometry(spacing-.047,spacing-.047);geo.rotateX(-PI/2);
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.3}));
 m.visible=false;return put(m,bx(t.x),groundY-.003,bz(t.z))
}
function makeSquad(a){
 const m=troop(a.f,a.k),scale=({rank04:.84,rank33:.96,rank35:.953,rank36:.974}[m.rig.unit])??(m.rig.beast?1.071:1.08)*(a.k>=5?1.117:a.k===0?.99:1);
 m.rig.inFormation=true;
 m.scale.setScalar(scale);m.rotation.y=a.s?-PI*.5:PI*.5;
 const circle=new T.Mesh(new T.RingGeometry(.613/scale,.651/scale,64),new T.MeshBasicMaterial({color:'#fae18d',side:T.DoubleSide,transparent:true,opacity:.91}));
 circle.rotation.x=-PI/2;circle.position.y=.009;circle.raycast=()=>{};m.add(circle);stage.add(m);
 m.userData.halo=circle;
 m.userData.labelHeight=(m.rig.beast?(a.k>=4?2.16:1.43):2.14)*scale;return m
}
function placeRanks(){
 const occupied=[],close=arena.distance<14;
 for(let {o,m,u} of markers){
  if(!m.visible||m.userData.falling){o.hidden=true;continue}
  const q=m.position,p=project(q.x,q.y+(close?m.userData.labelHeight:.02),q.z);
  if(p[0]<0||p[0]>innerWidth||p[1]<-50||p[1]>innerHeight){o.hidden=true;continue}
  o.hidden=false;
  if(!close)p[0]+=(u.s?1:-1)*14;
  p[1]=Math.max(close?112:71,p[1]+(close?0:5));
  o.classList.toggle('detail',close);
  for(let i=0;i<5&&occupied.some(([x,y])=>Math.abs(x-p[0])<(close?91:32)&&Math.abs(y-p[1])<21);i++)p[1]+=21;
  occupied.push(p);o.style.transform='translate('+p[0]+'px,'+p[1]+'px) translate(-50%,-50%)'
 }
}

// Keep the blade tip on the target even when the camera orbits the troops.
const attackPointers=new Map();
function attackPointer(kind,angle=0){
 const key=kind+angle;
 if(attackPointers.has(key))return attackPointers.get(key);
 const gold='#ffe28a',red='#bf3020',ivory='#fff7d9';
 const art={
  melee:`<path fill="${red}" d="M15 19L6 23 10 28 4 37 14 31 13 26 20 24Z"/>
   <path fill="${gold}" d="M17 36V25H23V36L20 39Z"/>
   <path fill="${ivory}" d="M16 26L17 10 20 2 23 10 24 26Z"/>
   <path fill="#76b5be" stroke="none" d="M20 7L22 12 23 25H20Z"/>
   <path fill="${gold}" d="M10 22L20 25 30 22 28 28H12Z"/><circle cx="20" cy="26" r="2.5" fill="${red}"/>`,
  ranged:`<path fill="none" stroke="${ivory}" d="M6 8L32 34"/>
   <path fill="${gold}" d="M5 6Q36 4 35 35L31 30Q28 12 10 10Z"/>
   <path d="M6 34L34 6" stroke-width="4"/><path d="M6 34L34 6" stroke="${ivory}"/>
   <path fill="${red}" d="M12 26L5 28 2 38 12 35 14 28Z"/>
   <path fill="${ivory}" d="M37 3L32 16 29 11 24 8Z"/>`,
  blocked:`<circle cx="20" cy="20" r="15" fill="#351316" fill-opacity=".76" stroke="${gold}"/>
   <circle cx="20" cy="20" r="12" fill="none" stroke="#ff6345" stroke-width="4"/>
   <path d="M11 11L29 29" stroke="#ff6345" stroke-width="4"/>`,
  spell:`<path fill="#43e2d6" d="M20 1L25 14 39 20 25 25 20 39 15 25 1 20 15 14Z"/>
   <circle cx="20" cy="20" r="6" fill="${ivory}" stroke="${gold}"/>`
 };
 const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g stroke="#25180f" stroke-width="1.6" stroke-linejoin="round" transform="rotate(${angle} 20 20)">${art[kind]}</g></svg>`;
 const x=kind==='ranged'?37:kind==='melee'?Math.round(20+18*sin(angle*PI/180)):20;
 const y=kind==='ranged'?3:kind==='melee'?Math.round(20-18*cos(angle*PI/180)):20;
 const css='url("data:image/svg+xml,'+encodeURIComponent(icon)+'") '+x+' '+y+', '+(kind==='blocked'?'not-allowed':'crosshair');
 attackPointers.set(key,css);
 return css
}
function enemyPointer(u,spot){
 if(Bphase==='deploy'||BT.u.s!==BT.player)return 'help';
 if(spellMode)return attackPointer(G.you===3?'spell':'blocked');
 if(!spot)return attackPointer('blocked');
 if(!inMelee(spot,u))return attackPointer('ranged');
 const [x,y]=project(bx(spot.x),groundY,bz(spot.z)),[X,Y]=project(bx(u.x),groundY,bz(u.z));
 return attackPointer('melee',Math.round(Math.atan2(X-x,y-Y)*180/PI))
}

// Measure the pointer against the projected approach directions. Comparing
// unit vectors keeps a distant diagonal as selectable as a near edge.
function aimAttack(u,path,pointer){
 const spots=attackSpots(BT,BT.u,u,path);
 const aim={spot:spots[0],arrows:[]};
 if(!pointer||!aim.spot||!inMelee(aim.spot,u))return aim;
 const [cx,cy]=project(bx(u.x),groundY,bz(u.z));
 const mx=pointer.clientX-cx,my=pointer.clientY-cy;
 let best=-Infinity;
 for(const spot of spots){
  const [x,y]=project(bx(spot.x),groundY,bz(spot.z));
  const dx=x-cx,dy=y-cy,len=Math.hypot(dx,dy)||1;
  const score=(mx*dx+my*dy)/len;
  if(score>best&&Math.hypot(mx,my)>5){best=score;aim.spot=spot}
  const k=Math.min(.34,62/len);
  aim.arrows.push({spot,x:cx+k*dx,y:cy+k*dy,angle:Math.atan2(dy,dx)*180/PI})
 }
 return aim
}
function drawAttackGuide({spot,arrows}){
 const guide=get('attackGuide');
 if(!guide)return;
 if(!arrows.length){guide.replaceChildren();return}
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>
  project(bx(spot.x)+x*spacing*.46,groundY,bz(spot.z)+z*spacing*.46).join(','));
 const marks=arrows.map(a=>{
  const selected=a.spot===spot;
  return `<path transform="translate(${a.x} ${a.y}) rotate(${a.angle}) scale(${selected?1.23:.88})"
   d="M-7 0L4 -6L2 0L4 6Z" fill="${selected?'#ffcf42':'#fff1cb'}" opacity="${selected?1:.81}" />`
 });
 guide.innerHTML=`<polygon points="${corners.join(' ')}" fill="#ffb222" fill-opacity=".34" stroke-width="4"/>
 <polygon points="${corners.join(' ')}" fill="none" stroke="#ffe084" stroke-width="2.4"/>${marks.join('')}`
}
