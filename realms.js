'use strict';
// The first seven nodes are interactive, ordered by the game's existing economy.
// Each site supplies [x,z,deck elevation,heading,radius,silhouette height].
// Other nodes are public landings. Paths use the same curve for meshes and feet.
const cityPlans=[
 {
  camera:{x:0,y:2.92,z:.4,yaw:0,pitch:.432,range:30},
  sites:[[-8.1,4.35,.57,.32,2.18,2.2],[7.65,-2.36,1.24,-.38,2.48,4.7],[-7.65,-2.36,1.24,.38,2.48,4.7],
    [0,-7.3,2.05,0,3.75,6.82],[0,1.58,.73,0,2.36,3.5],[8.1,4.35,.57,-.32,2.18,2.45],[0,8.25,.51,0,2.22,2.3]],
  nodes:[[-4.55,1.58,.55,0,.89],[4.55,1.58,.55,0,.89]],
  roads:[[3,4,3.26],[4,6,2.76],[4,7],[4,8],[7,0],[8,5],[7,2],[8,1],[2,3],[1,3],[6,0],[6,5]]
 },
 {
  camera:{x:0,y:4.13,z:.3,yaw:-.21,pitch:.392,range:31.4},
  sites:[[-7.76,5.42,1.33,.47,2.39,2.61],[-2.1,1.72,2.78,.21,2.34,1.4],[8.2,-.8,3.48,-.55,2.13,2.86],
    [-5.55,-6.01,5.45,.17,3.03,5.2],[2.34,-5.48,4.55,-.26,2.39,4.68],[1.81,7.2,1.08,-.27,2.1,2.44],[8.58,5.02,1.91,-.57,1.97,3.6]],
  nodes:[],roads:[[0,1],[1,3,1.4],[3,4],[4,2],[1,5],[5,6],[2,6],[4,1]]
 },
 {river:true,sites:cityLots,camera:{x:0,y:2.247,z:.118,yaw:-.103,pitch:.456,range:28.82}},
 {
  camera:{x:0,y:2.96,z:0,yaw:.16,pitch:.418,range:29.4},lamp:'#ff6cbb',dark:'#362445',
  sites:[[.4,6.1,.53,.14,2.56,2.73],[7.62,2.9,.84,-.51,2.41,3.05],[-8.77,-.2,.8,.64,2.08,3],
    [2.88,-4.88,.76,-.1,3.45,8.7],[-4.72,-5.92,1.27,.47,2.4,4.81],[-6.08,5.42,.62,.56,1.92,2.67],[9.63,-3.76,1.44,-.6,1.78,3.91]],
  nodes:[[-2,.29,.48,0,1.08]],roads:[[4,2],[2,5],[5,0],[0,1],[1,6],[6,3],[3,7],[7,4],[7,0],[7,5],[1,3]]
 },
 {
  camera:{x:.1,y:2.6,z:.24,yaw:.24,pitch:.476,range:29.38},lamp:'#ff9e4d',
  sites:[[6.37,5.08,.53,-.46,2.54,2.6],[-.65,1.78,.39,.12,3.11,1.72],[9,-1.9,1.02,-.71,2.28,3.04],
    [1.38,-6.54,1.98,.26,3.36,5.9],[-6.15,-4.52,1.87,.69,2.47,4.17],[-6.17,6.39,.63,.68,2.15,2.71],[-8.73,.92,1.14,.84,1.99,3.3]],
  nodes:[],roads:[[0,1,1.69],[1,3,2.38],[1,5],[5,6],[6,4],[4,3],[3,2],[2,0],[6,1]]
 },
 {
  camera:{x:.1,y:3.14,z:.57,yaw:-.245,pitch:.412,range:31},lamp:'#ff5a17',dark:'#472536',
  sites:[[-8.44,3.45,.8,.37,2.41,2.78],[7.16,.83,1.13,-.28,2.65,3.2],[9.1,-5.6,1.97,-.64,1.97,4.29],
    [2.38,-6.42,2.55,-.14,3.49,6.36],[-6.38,-4.55,2.26,.36,2.75,6.31],[-1.32,7.4,.72,.08,2.36,2.91],[6.82,6.73,1.04,-.29,1.93,3.87]],
  nodes:[[.53,.35,1.41,0,1.32]],roads:[[5,7,2.35],[7,3,2.66],[7,4,1.61],[0,4],[0,5],[3,2],[1,2],[1,7],[1,6],[5,6]]
 }
];
// Add the inn and armory before the non-interactive landings.
const armories=[[4.55,7.8,.58,-.29],[3.64,1.35,2.86,-.22],[-4.34,7.25,.51,.26],[5.06,7.21,.65,-.36],[.51,7.46,.51,-.07],[2.77,6.28,.89,-.24]];
const inns=[[-4.55,7.8,.58,.29],[-3.32,7.52,1.25,.26],[4.85,8.22,.53,-.22],[-3.28,1.89,.62,.35],[4.68,.82,.67,-.39],[-6.52,7.67,.74,.31]];
cityPlans.forEach((plan,i)=>{
 plan.sites.push([...inns[i],1.85,2.73],[...armories[i],1.63,2.67]);
 if(plan.river)return;
 for(const edge of plan.roads)for(let k=0;k<2;k++)if(edge[k]>=7)edge[k]+=2;
 plan.roads.push([7,[6,5,6,5,1,5][i]],[8,[5,2,5,1,1,1][i]])
});
function realmScenery(t){
 const {id,plan}=t,b=new Batch(),stonework=new Batch(),grove=nursery();
 t.motion=[];t.walks=[];
 const sites=plan.sites.concat(plan.nodes);
 if(id===0||id===3)townWater(t);
 if(id===1||id===5)realmVeil(t);
 // Geometry below the walkable surfaces does not respond to pointer hits.
 for(const [i,[x,z,y,a,r]] of sites.entries()){
  if(id===1){
   skyReef(stonework,x,y,z,r*1.08);
   for(let j=0;j<4;j++){
    const u=a+1.89+j*.84;
    grove.plant(x+.92*r*sin(u),y-.16,z+.92*r*cos(u),.94+rand()*1.91,j%3?0:3)
   }
  }else if(id===5){
   for(let j=0;j<18;j++){
    const u=j*tau/18,w=.34*r,h=y+3.5-rand()*.52;
    stonework.cyl(x+.7*r*sin(u),h*.5-3.69,z+.7*r*cos(u),w,w*.88,h,'#484356',6,u)
   }
  }else if(id===3){
   for(let j=0;j<13;j++){
    const u=j*tau/13;
    b.rock(x+.67*r*sin(u),.03,z+.67*r*cos(u),.46*r,y-.04,.52*r,j%2?'#485849':'#525c55',1,u);
    const root=(d,h,v,q)=>[x+r*d*sin(u+v),h,z+r*d*cos(u+v),q];
    plume(b,[root(.77,y-.16,0,.204),root(1,y-.084,.06,.167),root(1.19,.183,.14,.133),root(1.27,-.255,.28,.044)],'#673739',7)
   }
  }
  if(i>=7||id===0||id===5){
   const base=id===5?'#372e3d':id===3?'#65413a':'#c5ac82';
   b.cyl(x,y-.23,z,r+.03,r+.12,.39,base,id===0?24:8,a);
   if(id===0){
    marble(b,x,y-.039,z,r+.05,r*.88,'#ad936b');
    b.box(x,y*.5-.17,z,r*1.99,y+.15,1.71*r,'#977956');
   }
   if(i>=7)b.cyl(x,y-.04,z,r+.11,r+.11,.08,id===5?'#675361':base,12)
  }
 }
 for(let [u,v,w] of plan.roads)realmRoad(t,b,sites[u],sites[v],w);
 realmHorizon(t,b,stonework,grove.plant);
 if(id===0)lotusLake(t,b,grove.plant);
 if(id===1)cloudCourt(t,b,stonework,grove.plant);
 if(id===3)foxGrove(t,b,grove.plant);
 if(id===4)beastBasin(t,b,stonework,grove.plant);
 if(id===5)underworld(t,b,stonework);
 grove.flush();cityMesh(b);
 cityMesh(stonework,stage,surface('stone',{color:id===4?'#ffb575':id===5?'#756283':'#ffffff'}));
}
function realmRoad(t,b,A,B,w=1.18){
 const [x,z,y,,r]=A,[X,Z,Y,,R]=B,id=t.id;
 const span=Math.hypot(X-x,Z-z),dx=(X-x)/span,dz=(Z-z)/span,angle=Math.atan2(dx,dz);
 const length=span-.88*(r+R),n=Math.max(5,Math.ceil(length/.22),Math.ceil(Math.abs(Y-y)/.12));
 const curve=id===1?.68:id===3?-.53:0,arch=id===3?.38:id===5?.24:.06;
 const pt=(u,v=0,h=0)=>{
  const d=r*.88+length*u,k=sin(u*PI),offset=v+curve*k;
  return [x+dx*d+dz*offset,y+(Y-y)*u+arch*k+h,z+dz*d-dx*offset]
 };
 const path=[[x,z],[X,Z]];path.point=u=>pt(.09+u*.82,0,.052);t.walks.push(path);
 if(id===0&&x===0&&z<0){
  path.point=u=>[0,2.03-1.51*u,-3.39+2.73*u];return
 }
 const trim=['#e2c897','#faecc8',0,'#946238','#755644','#857081'][id];
 for(let i=0;i<n;i++){
  const u=i/n,v=(i+1)/n;
  const fill=choose([['#cbb791','#e4cfaf'],['#b4cbce','#d0dbd7'],[],['#714436','#995e49'],['#b27849','#a66d48'],['#504250','#423743']][id]);
  const h=id===3?.105:id===1?.14:id===4?Math.max(.17,y+(Y-y)*u):.29;
  const p=pt((u+v)*.5,0,-h/2);
  const twist=angle+Math.atan(curve*PI*cos(PI*u)/length);
  b.box(...p,w,h,(length/n)*(id===1?.91:1.045),fill,twist);
  for(let s of [-1,1]){
   const l=s*w*.48;
   if(id!==1)b.bar(...pt(u,l,-.13),...pt(v,l,-.13),.176,trim);
   if(id===4)continue;
   if(id!==1&&i%4===1){
    b.cyl(...pt(u,l,.157),.049,.067,.597,trim,8);
    b.rock(...pt(u,l,.474),.072,.101,.072,bronze,1);
    if(i%8===1)lantern(b,...pt(u,l,.645),.83)
   }
   if(id===1){
    b.box(...pt(u,l),.055,.061,length/n,bronze,twist);
    if(i%5===2)b.rock(...pt(u,l,.16),.05,.12,.05,'#c1feff',1)
   }else{
    const line=j=>pt(j/n,l,.367-(id===0?0:.12*Math.abs(sin(PI*(j-1)/4))));
    b.bar(...line(i),...line(i+1),id===0?.081:.04,id===5?'#cf8750':trim);
    if(id===0)b.bar(...pt(u,l,.117),...pt(v,l,.117),.047,trim)
   }
  }
 }
}
function realmLife(t){
 for(let i=0;i<7;i++){
  const path=t.walks[i],m=traveler(i%3===0?me().id:t.id);
  put(m,...path.point(.43));m.scale.setScalar(.372);
  t.people.push({m,path,phase:rand()*2})
 }
 const dust=new T.BufferGeometry(),dots=[];
 for(let i=0;i<520;i++)dots.push(rand()*28-14,rand()*9,rand()*24-12);
 dust.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 t.petals=new T.Points(dust,new T.PointsMaterial({size:t.id===5?.061:.039,color:t.theme.blossom,opacity:.76,transparent:true,depthWrite:false}));
 stage.add(t.petals)
}

// The Kunlun cloud layer and the river of fire are moving surfaces below the roads.
function realmVeil(t){
 const fire=t.id===5;
 const plane=new T.PlaneGeometry(150,150);plane.rotateX(-PI/2);plane.translate(0,fire?-1.5:-1,0);
 const mat=new T.ShaderMaterial({uniforms:{clock:breeze,dusk:t.dusk},vertexShader:`
  varying vec2 at;
  void main(){at=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:worldFragment+`
  varying vec2 at;uniform float clock,dusk;
  float fbm(vec2 p){
   float a=0.,w=.5;
   for(int i=0;i<5;i++){a+=groundNoise(p)*w;p=mat2(1.62,-1.37,1.37,1.62)*p;w*=.51;}
   return a;
  }
  void main(){
   vec2 p=at*${fire?'.45':'.23'}+vec2(.038,-.025)*clock;
   float v=fbm(p+fbm(p*.83+clock*.034));
   ${fire?`
   float cracks=1.-smoothstep(.01,.062,abs(v-.43));
   vec3 c=mix(vec3(.067,.005,.013),vec3(.51,.019,.004),v*v);
   c+=vec3(1.,.19,.01)*cracks*(.46+fbm(p*3.4));
   c+=vec3(.25,.021,.005)*(1.-smoothstep(.0,.28,abs(v-.43)));
   `:`
   vec3 c=mix(vec3(.12,.36,.477),vec3(.957,.996,1.),smoothstep(.23,.74,v));
   c=mix(c,vec3(.81,.922,.99),.27);
   c*=1.-.79*dusk;
   `}
   vec3 mist=${fire?'mix(vec3(.277,.221,.32),vec3(.063,.018,.038),dusk)':'mix(vec3(.414,.65,.69),vec3(.016,.032,.08),dusk)'};
   gl_FragColor=vec4(mix(c,mist,smoothstep(14.,30.,length(at))),1.);
   #include <colorspace_fragment>
  }`});
 stage.add(new T.Mesh(plane,mat))
}
function realmHorizon(t,b,rock,plant){
 const id=t.id;
 for(let i=0;i<59;i++){
  const a=i*2.4,d=36+rand()*17,x=d*sin(a),z=d*cos(a),r=3+rand()*5;
  if(z>18&&Math.abs(x)<24)continue;
  const h=(id===1?14:id===5?11:6)+rand()*13;
  if(id===5){
   for(let j=0;j<7;j++){
    let l=h*(.33+.69*rand());
    rock.cyl(x+rand()*6,l/2-3,z+rand()*6,.38,1.87,l,'#585366',6,.29,.21*sin(a))
   }
  }else{
   outcrop(rock,x,-1,z,r,h,r*.79,17);
   for(let j=0;j<4;j++)outcrop(rock,x+r*.62*sin(j*2),-1,z+r*.68*cos(j*2),r*.48,h*(.36+rand()*.57),r*.53,11)
  }
 }
 for(let i=0;i<76;i++){
  const u=i*2.4,d=13.4+rand()*6,x=sin(u)*d*1.16,z=cos(u)*d;
  if(z>7&&Math.abs(x)<14)continue;
  const r=1.12+rand()*2.23,h=.63+rand()*(id===5?6:3.75);
  if(id===1){if(z<0)outcrop(rock,x,-3,z,r*.76,h+rand()*5,r,15);continue;}
  outcrop(rock,x,-.64,z,r,h,r*.93,14);
  if(id!==5)for(let j=0;j<3;j++){
   const l=j*.49;
   plant(x+l,h*.77-.96,z-l,2.5+rand()*5.6,choose(t.theme.leaf))
  }
 }
}
// Lightweight planar light falloff for lamps, suspended jewels and embers.
function spiritLight(parent,x,y,z,r,tint,opacity=.63){
 const glow=new T.Sprite(new T.SpriteMaterial({map:spiritDisc(),color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity}));
 glow.scale.set(r,r,1);glow.position.set(x,y,z);parent.add(glow);return glow
}
let realmLightMap;
function spiritDisc(){
 if(!realmLightMap){
  const c=document.createElement('canvas');c.width=c.height=128;
  const pen=c.getContext('2d'),g=pen.createRadialGradient(64,64,0,64,64,64);
  for(let [p,a] of [[0,1],[.17,.56],[.45,.16],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
  pen.fillStyle=g;pen.fillRect(0,0,128,128);
  realmLightMap=new T.CanvasTexture(c);realmLightMap.userData.shared=true
 }
 return realmLightMap
}
function lotusLake(t,b,plant){
 // Lower flights of steps descend to a landing for the floating lamps.
 stairway(b,0,.48,10.123,2.82,.51,1.86,7);
 for(let s of [-1,1]){
  for(let j=0;j<5;j++){
   const X=s*(2.481+j*1.284);
   parapet(b,X,.396,9.046,X+1.28*s,.396,9.046,true);
   if(j%2===0&&!(s<0&&j===2))stupa(b,X,.437,8.769,.316,2)
  }
  for(let j=0;j<18;j++){
   const X=s*(2.17+rand()*5.08),Z=10.16+rand()*2;
   for(let k=0;k<8;k++)b.rock(X+.256*sin(k),.027,Z+.253*cos(k),.147,.034,.142,'#3b7348',1);
   petalCrown(b,X,.069,Z,.278,.22,j%2?'#ffb2a1':'#fff0cd',11)
  }
 }
 // A continuous processional causeway leads between four sunken lotus pools.
 for(let s of [-1,1]){
  marble(b,7.51*s,.45,1.25,2.33,6.11,'#b49c7c');
  marble(b,5.79*s,1.15,-6.37,3.88,2.36,'#a98255');
  marble(b,4.44*s,.394,7.56,4.14,1.53,'#a98964');
  for(let j=0;j<6;j++){
   const x=s*(2.24+.07*j),z=3.43+j*.93,y=.612;
   b.cyl(x,y,z,.199,.259,.526,'#b7996f',8);
   b.cyl(x,y+.657,z,.077,.116,.948,'#bda888',8);
   b.cyl(x,y+1.21,z,.161,.161,.312,'#ff9c28',8);
   b.cyl(x,y+1.47,z,.022,.312,.245,'#907142',8)
  }
  for(let k=0;k<7;k++){
   const z=-3.38+k*.447,x=3.19*s;
   b.box(x,1.88-k*.122,z,.631,1.22-k*.2+.85,.49,'#c59865');
   b.rock(x,2.98-k*.222,z,.139,.192,.13,bronze,2)
  }
 }
 marble(b,0,.438,3.96,2.16,4.72,'#b4905d');
 marble(b,0,1.998,-6.79,4.23,3.39,'#9a794e');
 stairway(b,0,1.988,-3.39,5.7,1.507,2.73,15);
 for(let s of [-1,1]){
  for(let [x,z,r,h] of [[11.3,-6.8,2.32,5],[11.7,.92,2,4.84],[11.6,6.31,2.53,4.13],[6.2,-10.4,2.51,4.65]]){
   b.rock(x*s,-.34,z,r,1.1,r,'#867553',2);
   for(let i=0;i<4;i++)plant(x*s+sin(i),.38,z+cos(i),h*(.6+.67*rand()),i%3?1:2)
  }
  for(let i=0;i<4;i++){
   let x=s*(4.93+i*2.26),z=-10.41+i*.28;
   b.box(x,.26,z,2.37,2.44,3,'#8a684b');
   stupa(b,x,1.47,z,.81+rand()*.5,3+i%3)
  }
  // Painted corridors flank the approach without closing the garden.
  for(let j=0;j<6;j++){
   let z=-5+j*2.02;
   b.box(s*12.82,.08,z,1.83,1.48,2.04,'#aa8f69');
   for(let k of [-1,1])b.cyl(s*12.82+k*.51,1.57,z,.073,.091,1.56,vermilion);
   eaves(b,s*12.82,2.31,z,1.09,.54,1.23,'#ab6e24',false)
  }
 }
 const lamps=new Batch();
 for(let j=0;j<632;j++){
  let x=rand()*25-12.5,z=rand()*21-9;
  if(j%7===0){
   lamps.cyl(x,.065,z,.104,.074,.108,'#ef731e',9);
   lamps.rock(x,.155,z,.03,.066,.03,'#ffe384',1);continue
  }
  const r=rand()*.162+.044;
  b.cyl(x,.021,z,r,r,.019,choose(['#437642','#6c9343','#316242']),11);
  if(j%6===0)petalCrown(b,x,.067,z,.204,.172,'#f6babb',9)
 }
 t.fleet=cityMesh(lamps);t.fleet.visible=true
}
function skyReef(b,x,y,z,r){
 b.cyl(x,y-.44,z,r,r*.84,.8,'#98a69f',11);
 for(let i=0;i<41;i++){
  const a=i*2.4,n=4+Math.floor(rand()*11);
  let X=x+r*.983*sin(a),Z=z+r*.983*cos(a);
  const m=i%2?'#629067':'#326248';
  for(let j=0;j<n;j++){
   const u=j*.087;
   b.rock(X+.057*sin(u*8),y-.23-u,Z+.024*cos(u*8),.072,.122,.065,m,0,a)
  }
 }
 for(let i=0;i<28;i++){
  const a=i*2.4,d=Math.sqrt(i/28)*r*.83,h=(1.36-d/r)*r*(.67+rand()*1.27);
  b.cyl(x+d*sin(a),y-h/2-.31,z+d*cos(a),r*.26,.026,h,'#a5aaa9',7,a,cos(a)*.12)
 }
}
function cloudCourt(t,b,rock,plant){
 const cloud=new T.BufferGeometry(),dots=[];
 for(let i=0;i<480;i++)dots.push(rand()*56-28,rand()*1.4-1.31,rand()*39-23);
 cloud.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const vapor=new T.Points(cloud,new T.PointsMaterial({map:spiritDisc(),size:8.94,color:'#dcf6ff',opacity:.43,transparent:true,depthWrite:false}));
 stage.add(vapor);
 t.motion.push(time=>{vapor.position.x=2.26*sin(time*.134);vapor.material.opacity=t.night?.077:.44});
 for(let j=0;j<12;j++){
  const a=1.32+j*.33,r=1.14+rand()*1.7,x=sin(a)*(15+rand()*9),z=cos(a)*16,y=3.6+rand()*6;
  skyReef(rock,x,y,z,r);
  if(j%2)jadeSpire(b,x,y,z,.74*r,2+j%3);
  plant(x+.7*r,y-.16,z,2.61,0)
 }
 for(let [x,z,h] of [[-7.94,-3.93,5.37],[3.69,-3.4,4.51],[10.05,.23,3.32],[-9.95,5.93,1.28]]){
  const g=new T.PlaneGeometry(.87,h+1,8,26),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const v=p.getY(i),l=h/2+.5-v;
   p.setXYZ(i,p.getX(i)*(1+.12*l)+.064*sin(v*3.4),v,Math.sqrt(Math.max(0,l))*.48)
  }
  const sheet=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:breeze,dusk:t.dusk},
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:worldFragment+`
    varying vec2 st;uniform float clock,dusk;
    void main(){
     float strand=groundNoise(st*vec2(24.,4.)+vec2(0.,clock*2.));
     float alpha=smoothstep(0.,.24,min(st.x,1.-st.x))*smoothstep(.0,.48,st.y);
     gl_FragColor=vec4(vec3(.69,.97,1.)*(1.-dusk*.6),alpha*(.57+.63*strand));
     #include <colorspace_fragment>
    }`}));
  put(sheet,x,(h-1)/2,z)
 }
}

function foxGrove(t,b,plant){
 for(let k=0;k<37;k++){
  const a=k*2.4,r=11+rand()*5,x=r*1.2*sin(a),z=r*cos(a);
  if(z>6&&Math.abs(x)<10)continue;
  b.rock(x,-.36,z,2.2,1.2,2.3,'#414c43',2);
  plant(x,.53,z,4+rand()*5,k%4?3:0);
  if(k%2)capHouse(b,x+.99,.31,z+.8,.58+rand()*.6,k%3)
 }
 for(let k=0;k<180;k++){
  let x=rand()*24-12,z=rand()*20-9,a=k*2.4;
  for(let j=0;j<4;j++){
   b.rock(x+sin(a+j)*.23,.017,z+cos(a+j)*.23,.093,.038,.31,'#31645d',1,a+j)
  }
  if(k%3===0)petalCrown(b,x,.014,z,.23,.22,k%2?'#ee96c9':'#debbff',7)
 }
 for(let [x,z] of [[-9,-6],[-5,1.8],[5.2,4.7],[11,1.8],[-10.9,5.8]]){
  b.rock(x,-.3,z,1.13,.87,1.15,'#434b44',2);
  plant(x,.33,z,3.4+rand()*1.5,3)
 }
}
function beastBasin(t,b,rock,plant){
 const ground=(x,z)=>.11+.083*sin(x*1.76)*cos(z*.73)+easeTown(10,17,Math.hypot(x,z))*1.18;
 const groundMesh=new T.PlaneGeometry(92,92,200,200);
 groundMesh.rotateX(-PI/2);
 const p=groundMesh.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));
 groundMesh.computeVertexNormals();
 const earth=new T.Mesh(groundMesh,surface('hillside',{vertexColors:false,color:'#e5a46d'}));
 earth.receiveShadow=true;stage.add(earth);
 for(let [x,z,y,,r] of t.plan.sites){
  b.cyl(x,y/2-.12,z,r,r+.51,y,'#8b583b',12);
  for(let k=0;k<22;k++){
   const a=tau*k/22;
   outcrop(rock,x+r*sin(a),-.18,z+r*cos(a),.71,y+.18,.72,9)
  }
 }
 // Procession road into the amphitheatre. Its split stones recede into the turf.
 for(let j=0;j<45;j++){
  const z=4.89+j*.243,x=-.79+sin(j*.13)*.65;
  for(let i=-2;i<=2;i++){
   if(rand()<.093&&Math.abs(i)>1)continue;
   const X=x+i*.457+.058*sin(4*j+i);
   b.box(X,ground(X,z)+.016,z,.415+.044*rand(),.127,.237,choose(['#bb895e','#936442','#a27a56']),.098*sin(j+i))
  }
  if(j%3===0)for(let s of [-1,1]){
   let u=x+1.32*s;
   b.rock(u,ground(u,z),z,.25,.164,.37,'#926640',1);
   for(let k=0;k<15;k++){
    const v=u+s*(.199+rand()*.622),y=ground(v,z);
    b.tri([v,y,z],[v+.094,y,z+.035],[v+.15*sin(k),y+rand()*.54,z+.236],'#a99a39')
   }
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=-.46+s*(2.297+i*.203),z=7.07+i*1.57,y=ground(x,z);
   horn(b,x,y,z,s,1.91-i*.343);
   brazier(b,x-s*.42,y,z-.4,.71-i*.087)
  }
  // Painted leather standards hang across the canyon on either side of the hall.
  const strand=u=>[s*(3.04+u*8.48),4.92+.61*u-1.38*sin(u*PI),-9.17+u*4.86];
  for(let j=0;j<20;j++){
   const p=strand(j/20),q=strand((j+1)/20);
   b.bar(...p,...q,.048,'#55362b');
   const tip=strand((j+.5)/20);tip[1]-=.378+.264*rand();
   b.tri(p,q,tip,choose(['#a95528','#b22d1a','#d2965a','#2d6858']))
  }
  for(let u of [0,1]){
   const [x,y,z]=strand(u);
   b.cyl(x,y/2,z,.056,.11,y+.21,'#593029',9)
  }
 }
 // Natural sandstone arch with strata and a suspended row of hide standards.
 for(let i=0;i<=32;i++){
  const a=i*PI/32,x=-4.8+8.5*cos(a),y=8.81*sin(a)**.68;
  b.rock(x,y,-11.7,1.68,1.26+rand()*.8,2.13,choose(['#97603c','#995335','#754430']),1,a,.54*sin(a*4))
 }
 for(let j=0;j<41;j++){
  const a=1.14+j*.1,x=15.32*sin(a),z=13.5*cos(a);
  for(let i=0;i<3;i++){
   const h=2.5+rand()*6;
   rock.cyl(x+rand()*2,h/2-1,z+rand(),.7+rand(),1.94,h,'#d58256',9,a,.146*sin(a))
  }
 }
 for(let i=0;i<115;i++){
  const x=rand()*27-13.5,z=rand()*22-10;
  if(t.plan.sites.some(([u,v,,,r])=>Math.hypot(x-u,z-v)<r+.59))continue;
  const y=ground(x,z);
  for(let k=0;k<12;k++)b.tri([x+.22*sin(k),y,z+.22*cos(k)],[x+.09+.22*sin(k),y,z+.22*cos(k)],[x+.33*sin(k),y+.07+rand()*.37,z+.33*cos(k)],k%2?'#bdb251':'#967e41');
  if(Math.abs(x)>11||z< -9)plant(x,y,z,1.2+rand()*4.6,1)
 }
 for(const [x,z] of [[-10,-7.8],[7,-8.6],[-11.7,5],[11,4.5]]){
  const y=ground(x,z);
  for(let s of [-1,1])horn(b,x+s*1.66,y,z,s,3.28);
  b.cyl(x,y+.53,z,1.41,1.83,1.1,'#76604f',9);
  const effigy=wildUnit(x<0?'wolf':z<0?'rank45':'rank42',true);
  put(effigy,x,y+1.09,z);effigy.scale.setScalar(2.27);effigy.rotation.y=x<0?.96:-.96
 }
}
function underworld(t,b,rock){
 for(let i=0;i<28;i++){
  const a=i*2.4,x=sin(a)*15,z=cos(a)*13,h=2.74+rand()*6.13;
  if(z>6&&Math.abs(x)<12)continue;
  b.cyl(x,h/2-1,z,1.09,1.69,h,'#322839',7);
  b.cyl(x,h-1,z,1.24,1.18,.23,'#a3522f',7);
  if(i%3===0)ghostSpire(b,x,h-.89,z,1.01,3);
  else brazier(b,x,h-.92,z,.95)
 }
 for(let [x,y,z,X,Y,Z] of [[-14,7,-4,-8,3,-11],[-14,8,-8,0,6,-13],[13,7,-7,2,8,-13],[14,6,4,12,9,-8],[-12,4,9,-14,7,-4]]){
  for(let [a,h,c] of [[x,y,z],[X,Y,Z]]){
   b.cyl(a,h/2-1,c,.31,.76,h+2,'#2c2831',8);
   b.cyl(a,h+.71,c,.012,.46,1.43,'#593d3d',6);
   for(let j=0;j<4;j++)b.cyl(a,h-.21*j,c,.42,.42,.12,bronze,8)
  }
  const n=Math.ceil(Math.hypot(X-x,Z-z)*4);
  const at=u=>[x+(X-x)*u,y+(Y-y)*u-2.44*sin(PI*u),z+(Z-z)*u];
  for(let i=0;i<n;i++){
   b.bar(...at(i/n),...at((i+1)/n),.092,'#3b3035');
   b.rock(...at(i/n),.096,.105,.099,'#976743',1);
   if(i%6===2){const [u,v,w]=at(i/n);lantern(b,u,v-.27,w,1.86)}
  }
 }
 for(let i=0;i<70;i++){
  const x=rand()*25-12.5,z=rand()*22-11;
  outcrop(rock,x,-2,z,.62,.66+rand()*.84,.94,6)
 }
}
