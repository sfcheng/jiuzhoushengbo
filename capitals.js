'use strict';
// Map silhouettes use the same signature structures as the six town interiors.
// Keep the portal (including its steps and lintel) a separate picking surface.
function capital(id){
 const city=new T.Group(),b=new Batch(),gate=new Batch();
 function miniature(x,y,z,scale,build){
  const group=new T.Group(),detail=new Batch();
  build(detail,group);
  group.add(detail.mesh(surface('patina')));
  group.scale.setScalar(scale);group.position.set(x,y,z);city.add(group)
 }
 const sides=[-1,1],gold='#d9a548';
 if(id===2){
  city.add(martialFort());martialGate(gate);
  for(const s of sides){
   b.cyl(1.37*s,1.61,1.49,.022,.036,2.08,timber);
   b.bar(s*1.13,2.549,1.49,s*1.61,2.549,1.49,.048,bronze);
   b.box(s*1.37,2.08,1.51,.352,.89,.024,'#942521');
   for(const j of [-1,1])b.box(s*1.37+j*.14,2.08,1.53,.016,.881,.016,gold);
   b.box(s*1.37,2.21,1.54,.119,.119,.017,gold,0,.785)
  }
 }else{
  const stone=['#c8a474','#b6bfae','','#73545b','#725034','#433644'][id];
  const trim=['#efcf87','#e1eadb','','#c49193','#ba8952','#985433'][id];
  // Foundations follow each settlement's footprint.
  if(id===0){
   for(let j=0;j<4;j++){
    b.cyl(0,.058+.201*j,-.26,2.11-.21*j,2.24-.21*j,.325,stone,16);
    b.cyl(0,.196+.201*j,-.26,2.162-.21*j,2.162-.21*j,.076,trim,16)
   }
   miniature(0,.83,-.52,.42,buddha);
   for(const s of sides){
    for(let j=0;j<3;j++){
     let x=s*(1.68+.283*sin(j*1.7)),z=1.22-j*1.23;
     b.cyl(x,.19,z,.607,.683,.826,stone,8);
     stupa(b,x,.573,z,j===1?.413:.517,5)
    }
    pavilion(b,s*.948,.413,1.24,.556,.466,.452,'#b86f1e')
   }
  }else if(id===1){
   // Three separate limestone needles with suspended galleries.
   for(let [x,z,h,r,levels] of [[-.24,-.69,1.94,1,4],[-1.72,.31,.967,.691,3],[1.62,-.12,1.46,.749,2]]){
    for(let k=0;k<15;k++){
     const angle=k*2.4,v=r*Math.sqrt(k/16),l=(h+.5)*(1-.26*v/r);
     b.cyl(x+v*sin(angle),l/2-.46,z+v*cos(angle),.316*r,.511*r,l,k%3?'#687678':'#89958d',7)
    }
    b.cyl(x,h*.42,z,r*.71,r*.87,h*1.15,'#718281',10);
    b.cyl(x,h,z,r,r*.9,.138,trim,12);
    miniature(x,h+.06,z,r*.47,m=>jadeSpire(m,0,0,0,2,levels));
    if(x!==-.24){
     for(let j=0;j<20;j++){
      const t=j/19,X=x+(-.24-x)*t,Y=h+(1.94-h)*t+.15*sin(t*PI),Z=z+(-.69-z)*t;
      b.box(X,Y,Z,.145,.061,.366,stone);
      for(const s of sides)b.box(X,Y+.143,Z+s*.181,.145,.038,.036,trim)
     }
    }
   }
   for(const s of sides)for(let i=0;i<13;i++)b.box(s*.36,.07+i*.129,1.62-i*.147,.72,.175,.165,trim)
  }else if(id===3){
   b.cyl(0,.19,-.23,1.924,2.233,.72,stone,14);
   miniature(0,.404,-.52,.499,spiritTree);
   for(const s of sides){
    capHouse(b,s*1.53,.245,1.037,.762,s===1?2:1);
    capHouse(b,s*1.79,.26,-1.03,.66,0);
    petalCrown(b,s*.981,.36,1.425,.392,.548,'#cb5574',10)
   }
  }else if(id===4){
   b.cyl(0,.12,-.312,1.92,2.16,.796,stone,12);
   miniature(0,.489,-.56,.65,(m,g)=>wildLot(m,3,1,g));
   for(let j=0;j<=46;j++){
    const a=.424+j*(tau-.848)/46,h=.79+.31*cos(j*1.812);
    const x=2.082*sin(a),z=1.85*cos(a)-.04;
    b.cyl(x,h*.5-.025,z,.081,.144,h+.233,j%2?'#58321f':'#794124',7);
    b.cyl(x,h+.218,z,.001,.084,.26,'#bb905a',7)
   }
   for(const s of sides)hideLodge(b,s*1.472,.44,.989,.591,'#994220')
  }else{
   for(let j=0;j<36;j++){
    const a=tau*j/36,x=1.98*sin(a),z=1.61*cos(a),h=.72+.39*sin(3*a)**2;
    b.cyl(x,h*.39-.077,z,.218,.379,h,stone,6);
    b.cyl(x,h*.91-.11,z,.231,.229,.063,trim,6)
   }
   b.box(0,.275,-.22,3.72,1.129,2.85,stone);
   miniature(0,.74,-.625,.471,(m,g)=>netherLot(m,3,1,g,{}));
   for(const s of sides){
    miniature(s*1.745,.766,.955,.446,m=>ghostSpire(m,0,0,0,1.38,4));
    for(let j=0;j<19;j++){
     const t=j/18;
     b.rock(s*(1.74-.93*t),2.71+.394*t-.63*sin(t*PI),.953-.96*t,.053,.051,.061,bronze,1)
    }
    brazier(b,1.17*s,.876,1.35,.393)
   }
  }
  for(let j=0;j<6;j++)gate.box(0,-.035+.042*j,2.553-j*.133,1.197,.249,.157,stone);
  for(const s of sides){
   const x=s*.535;
   gate.box(x,.718,1.851,.165,1.465,.269,stone);
   for(const y of [.188,.34,1.194,1.37])gate.box(x,y,1.86,.245,.072,.304,trim);
   for(let j=0;j<5;j++){
    gate.box(s*(.047+.089*j),.737,1.884,.086,.979,.067,['#872315','#215b58','','#552438','#472a18','#39141d'][id]);
    for(let k=0;k<5;k++)gate.rock(s*(.047+.089*j),.428+.156*k,1.913,.016,.016,.014,bronze,1)
   }
   gate.rock(.101*s,.817,1.934,.045,.057,.024,gold,2);
   if(id!==4&&id!==5)lantern(gate,s*.654,1.11,1.995,.823)
  }
  gate.box(0,1.332,1.847,1.544,.239,.292,stone);
  if(id===4){
   for(const s of sides)horn(gate,s*.619,.84,1.95,s,1.092);
   gate.cyl(0,1.474,1.833,.09,.172,.243,bronze)
  }else if(id===3){
   plume(gate,[[-.86,.15,1.89,.108],[-.77,1.44,1.87,.131],[0,1.75,1.87,.156],[.77,1.44,1.87,.131],[.86,.15,1.89,.108]],'#562a37',9,1,6);
   petalCrown(gate,0,1.456,1.844,.401,.49,'#d66c87',12)
  }else{
   eaves(gate,0,1.456,1.857,.968,.344,.395,hamlets[id].roof);
   if(id===0)dharmaWheel(gate,0,1.479,2.253,.208,8,gold);
   if(id===5)for(const s of sides)brazier(gate,s*.817,.175,2.067,.392)
  }
 }
 if(b.p.length)city.add(b.mesh(surface('patina')));
 const portal=gate.mesh(surface('patina'));portal.userData.gate=true;city.add(portal);
 city.traverse(o=>{if(o.isSprite)o.raycast=()=>{}});
 city.userData.top=new T.Box3().setFromObject(city).max.y;
 return city
}

// Boundaries follow the terrain. Province identity belongs to the city's
// architecture, while the banner shows whoever controls it today.
const regions=[
 {soil:'#dfb75c',trees:[5,5,5,2],grass:['#c48a22','#e3cb5e'],flowers:'#fff0b3'},
 {soil:'#80bfa7',trees:[0,0,4,4],grass:['#537e78','#81af96'],flowers:'#c1fff4'},
 {soil:'#89ad56',trees:[1,1,2,2],grass:['#92a335','#598652'],flowers:'#ffac6a'},
 {soil:'#bc77a2',trees:[3,6,6,3],grass:['#ae6c9e','#915184'],flowers:'#ffbdde'},
 {soil:'#ce8541',trees:[2,1,1],grass:['#d99049','#dcbd67'],flowers:'#ffe58b'},
 {soil:'#805769',trees:[7,7,0],grass:['#712631','#944239'],flowers:'#f13d23'}
];
function provinceAt(x,z){
 const radius=land.district||8.35;
 let near=radius*radius,owner=-1;
 for(const c of G.cities){
  const h=land.pts[c.n],d=(h.x-x)**2+(h.z+.82-z)**2;
  if(d<near){near=d;owner=c.origin}
 }
 if(owner<0)return null;
 const a=Math.sqrt(near)/radius+.053*sin(x*1.18+z*.53)+.034*cos(z*.84);
 return {id:owner,strength:clamp((1-a)*2.17,0,1)}
}
function provinceScenery(clear,shade,plant,rockwork){
 const b=new Batch();
 for(const c of G.cities){
  const id=c.origin,theme=regions[id],p=land.pts[c.n];
  const occupied=[];
  function site(dx,dz,r){
   const x=p.x+dx,z=p.z+dz;
   if(!clear({x,z},r)||occupied.some(q=>dist(q,{x,z})<q.r+r))return;
   occupied.push({x,z,r});
   const y=ground(x,z);
   land.obstacles.push({x,z,r});shade(x,z,r*2.83);
   return [x,y,z]
  }
  for(const s of [-1,1]){
   const behind=site(s*3.83,-3.41,1.068);
   if(behind){
    const [x,y,z]=behind;
    if(id===0){
     b.cyl(x,y+.13,z,.734,.826,.46,'#b7a078',12);
     stupa(b,x,y+.328,z,.71,7)
    }else if(id===1){
     meadowStone(rockwork,x,z,.89,.83);
     plant(x+s*.5,ground(x+s*.5,z-.42),z-.42,1.54,0)
    }else if(id===2){
     pavilion(b,x,y,z,.967,.681,.735,'#354654',false);
     pavilion(b,x-s*.561,y,z+.802,.546,.437,.448,'#394649',false)
    }else if(id===3){
     for(let k=0;k<3;k++)capHouse(b,x+.617*sin(k*2.1),y,z+.527*cos(k*2.1),.64-k*.107,k)
    }else if(id===4){
     hideLodge(b,x,y,z,.918,'#a4512d');brazier(b,x+.64,y,z+.887,.481)
    }else{
     for(let j=0;j<8;j++){
      let a=j*2.4,h=3.93-.416*j;
      b.cyl(x+.58*sin(a),y+h*.45,z+.58*cos(a),.034,.478,h,'#382c3a',6)
     }
     brazier(b,x,y,z,.834)
    }
   }
   // Framing groves flank the courtyard but leave a clear sightline south.
   for(let k=0;k<24;k++){
    const t=site(s*(2.96+rand()*5.85),rand()*13-6.9,.39);
    if(!t)continue;
    const [x,y,z]=t,h=(1.41+rand()*1.79)*(z>p.z+2?.69:1);
    if(id===5&&k%3===1){
     b.cyl(x,y+.41,z,.178,.324,1.047,'#483444',6);
     brazier(b,x,y+.881,z,.404);continue
    }
    if(id===4&&k%2){
     meadowStone(rockwork,x,z,.46,.84);
     for(let j=0;j<5;j++)b.cyl(x+sin(j)*.27,y+.14,z+cos(j)*.264,.008,.079,.647,'#bb8f41',5);
     continue
    }
    if(id===2&&k%3!==0){
     for(let j=0;j<5;j++){
      const a=j*2.4,X=x+sin(a)*.214,Z=z+cos(a)*.214,H=h*(.74+rand()*.41);
      b.cyl(X,y+H*.5,Z,.018,.033,H,'#557538',6);
      for(let u=2;u<=8;u++){
       const Y=y+H*u*.116;
       b.cyl(X,Y,Z,.032,.032,.024,'#b6bd61',6);
       for(let m=0;m<4;m++){
        let v=u*1.76+m*.68,L=(.11+.272*rand())*u/8;
        b.tri([X,Y,Z],[X+.033,Y+.114,Z+.029],[X+L*cos(v),Y+.15*rand(),Z+L*sin(v)],m%2?'#44803d':'#889639')
       }
      }
     }
    }else plant(x,y,z,h,choose(theme.trees))
   }
   for(let k=0;k<3;k++){
    const at=site(s*(1.51+.294*k),2.83+k*1.38,.18);
    if(!at)continue;
    const [x,y,z]=at;
    if(id===0)stupa(b,x,y,z,.211,3);
    if(id===1){
     b.cyl(x,y+.47,z,.101,.176,.997,'#d8e1d7',8);
     b.rock(x,y+1.04,z,.106,.177,.106,'#55cdb9',2)
    }
    if(id===2){b.cyl(x,y+.58,z,.033,.055,1.26,timber);lantern(b,x,y+1.21,z,1.12)}
    if(id===3)petalCrown(b,x,y,z,.323,.493,'#fa88a7',12);
    if(id===4)horn(b,x,y,z,s,1.12);
    if(id===5)brazier(b,x,y,z,.471)
   }
  }
 }
 stage.add(b.mesh(surface('patina')))
}
