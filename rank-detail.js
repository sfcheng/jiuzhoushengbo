'use strict';
// These attachments live in the parent bone's coordinates, including in previews.
function arsenal(group,f,k){
 const {torso,arms}=group.rig,r=seed(f*101+31*k),edge='#f3ce7d',bronze='#b28038',iron='#28303a',silver='#d5e5e4';
 const dye=rankColors[f][k],jade=['#54ac89','#3bada4','#b72716','#cb6793',null,'#9b453b'][f];
 const pole=(f===2&&k===5)||(f===5&&[0,1,2,3].includes(k));
 const form=[
  ['rod','scroll','mace','fist','lotus','vase','lotus'],
  ['rod','seal','mace','sword','rod','fan','sword'],
  ['rod','knives','saber','bow','sword','spear','fan'],
  ['','','fan','','','lotus',''],[],
  ['spear','fork','axe','fork','banner','brush','tablet']
 ][f][k];
 const b=new Batch(),hand=new Batch();
 function jewel(m,x,y,z,w){
  m.rock(x,y,z,w*1.25,w*1.55,w*.61,bronze,2);
  m.rock(x,y,z+w*.42,w,w*1.21,w*.46,jade,2);
  m.rock(x-w*.26,y+w*.52,z+w*.83,w*.17,w*.21,w*.1,'#fff9e0',1)
 }
 function cords(m,x,y,z,n=8){
  for(let j=0;j<n;j++){
   const dx=(j/n-.5)*.046;
   plume(m,[[x,y,z,.004],[x+dx*.65,y-.065,z+.003,.005],[x+dx,y-.141-.058*r(),z+.021*r(),.001]],j%3?silk[f]:edge,5,1,2)
  }
 }
 function blade(m,x,h,w,sweep=0){
  const rows=[[0,.71],[.09,1],[.64,.83],[.83,.73],[1,.004]];
  const point=([t,a],i)=>[x+sweep*t*t+[0,-1,0,1][i]*w*a,t*h,[1,0,-1,0][i]*w*.37*a];
  for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++){
   const a=rows[i-1],b=rows[i],l=(j+1)%4;
   m.quad(point(a,j),point(b,j),point(b,l),point(a,l),[silver,'#788794','#bccdd3','#627789'][j])
  }
  m.bar(x,0,w*.39,x+sweep*.15,h*.38,w*.33,.006,edge)
 }
 if(pole||['sword','saber','mace','brush','banner'].includes(form)){
  const reach=pole?.83:form==='mace'?.46:form==='banner'?.69:form==='brush'?.326:.139;
  const base=pole?-.79:form==='banner'?-.46:-.192;
  hand.cyl(0,(base+reach)/2,0,.019,.023,reach-base,form==='brush'?'#902d16':'#4a281b',16);
  for(let i=0;i<12;i++)hand.cyl(0,-.125+.019*i,0,.025,.025,.015,i%4?iron:bronze,12);
  for(const y of [base,.1,reach-.036,reach])hand.cyl(0,y,0,.032,.031,.029,edge,16);
  if(form==='mace'){
   for(let j=0;j<8;j++){
    const a=j*tau/8;
    hand.rock(.073*sin(a),reach+.113,.073*cos(a),.032,.159,.067,j%2?bronze:edge,2,a)
   }
   hand.cyl(0,reach+.124,0,.029,.058,.324,iron)
  }else if(form==='axe'){
   hand.cyl(0,reach+.072,0,.034,.039,.245,iron,12);
   hand.box(0,reach+.08,0,.236,.109,.051,iron);
   jewel(hand,0,reach+.08,.03,.041);
   for(const s of [-1,1])for(let i=0;i<18;i++){
    const p=(j,w)=>[s*(.051+w*.192)*cos(j*.121-1.09),reach+.08+(.06+w*.18)*sin(j*.121-1.09),0];
    for(const [a,c,h] of [[0,.7,iron],[.7,.77,bronze],[.77,1,silver]])hand.quad(p(i,a),p(i+1,a),p(i+1,c),p(i,c),h)
   }
  }else if(form==='brush'){
   tailor(hand,[[reach,.034,.034],[reach+.077,.053,.053],[reach+.191,.018,.018],[reach+.238,.001,.001,.028]],['#ece6ce','#937763',iron],.11)
  }else if(form==='banner'){
   for(let i=0;i<16;i++)for(let s=0;s<2;s++){
    const p=(j,v)=>[v*.115+.04*sin(j*.47),reach-.04-j*.033,.054*cos(j*.44)];
    hand.quad(p(i,s-1),p(i,s),p(i+1,s),p(i+1,s-1),i%5===0?bronze:'#e6deca')
   }
   hand.bar(-.148,reach,0,.148,reach,0,.021,edge)
  }else{
   const tip=new Batch();
   blade(tip,0,pole?.365:.827,pole?.064:.046,form==='saber'?.172:0);
   if(form==='fork')for(let s of [-1,1]){
    tip.bar(0,.012,0,.123*s,.04,0,.027,bronze);blade(tip,s*.123,.27,.028,-s*.028)
   }
   if(!pole)for(const s of [-1,1])plume(tip,[[0,0,0,.029],[s*.098,.016,0,.026],[s*.157,.069,0,.004]],edge,9);
   const head=tip.mesh();head.position.y=reach;
   const grip=hand.mesh();grip.add(head);equip(grip,pole?.5:.83);
  }
 }else if(['fan','scroll','seal','tablet'].includes(form)){
  if(form==='fan'){
   const pos=(a,w)=>[sin(a)*w,cos(a)*w,.015*sin(a*29)];
   for(let j=-10;j<10;j++){
    const a=j*.102;
    hand.quad(pos(a,.106),pos(a+.102,.106),pos(a+.102,.346),pos(a,.346),j%2?dye:'#f3daa1');
    hand.bar(0,0,0,...pos(a,.355),.008,bronze)
   }
  }else{
   const w=form==='scroll'?.159:.058;
   hand.box(0,.108,0,w*2,.32,.016,form==='tablet'?iron:'#f6ce7b');
   for(const s of [-1,1])hand.cyl(w*s,.108,0,.014,.014,.384,bronze);
   for(let j=0;j<7;j++)hand.bar(-w*.7,.217-j*.031,.014,w*.57,.202-j*.031,.014,.009,form==='tablet'?edge:'#973c28')
  }
 }else if(form==='lotus'){
  for(let i=0;i<15;i++){
   let a=i*tau/15;
   plume(hand,[[0,0,0,.014],[.084*sin(a),.085,.084*cos(a),.042],[.117*sin(a),.17+.048*(i%2),.117*cos(a),.001]],i%2?'#db8867':edge,8)
  }
  hand.rock(0,.107,0,.056,.078,.056,edge,3)
 }else if(form==='vase'){
  tailor(hand,[[-.046,.043,.043],[.063,.077,.077],[.14,.027,.027],[.209,.031,.031],[.226,.056,.056]],['#ffefc8','#eee6dc','#71a693',edge],0,32)
 }
 function equip(m,lean){
  m.position.set(-.021,-.226,.079);m.rotation.set(lean,form==='axe'||form==='fork'||form==='fan'?-.47:.14,-.21);
  arms[1].lower.add(m);
  if(pole||['saber','sword','mace'].includes(form))arms[1].grip={mesh:m,lean}
 }
 if(hand.p?.length)equip(hand.mesh(),pole?.48:.58);
 // Rank-specific sashes and a raised cloud-knot closure.
 const robe=f<2||f===3||f===5&&k>=4;
 for(const s of [-1,1]){
  const x=s*.143;
  for(let i=0;i<13;i++){
   const a=i*.215;
   b.rock(s*(.159-.055*cos(a)),1.075-.093*sin(a),.10+.065*cos(a),.012,.012,.011,i%3?bronze:jade,1)
  }
  cords(b,x,.959,.163);
  if(f===2||f===5){
   const shoulder=new Batch(),arm=arms[s===1?1:0];
   const raised=k===2||k===5;
   for(let row=0;row<(raised?4:2);row++){
    const y=.031-.045*row,x=s*(.055+row*.013);
    for(let j=-4;j<=4;j++){
     const a=j*.267;
     const pos=(da,h)=>[x+s*cos(a+da)*(.087-h*.34),y+h-.043*cos(a),sin(a+da)*(.146-h*.36)];
     shoulder.quad(pos(-.136,0),pos(.136,0),pos(.136,.058),pos(-.136,.058),row%2?dye:iron);
     shoulder.bar(...pos(-.136,0),...pos(.136,0),.008,bronze);
     if(!(j%2))shoulder.rock(...pos(0,.013),.007,.007,.007,edge,1)
    }
   }
   arm.upper.add(shoulder.mesh())
  }
  for(let j=0;j<3;j++){
   const p=i=>[s*(.084+.008*j+.067*i),1.412-.157*i+.014*j,.105+.017*i];
   b.bar(...p(0),...p(1),.007,j===1?edge:bronze)
  }
 }
 jewel(b,0,1.041,.191,.038);
 const panels=robe?26:18;
 if(f===0||f===1||f===3){
  // Embroidered flower or eight trigrams on the front tabard.
  for(let j=0;j<8;j++){
   const a=j*tau/8;
   if(f===1){
    for(let i=0;i<3;i++){
     const d=.042+.011*i;
     for(const side of [-1,1]){
      const at=w=>[d*sin(a)+w*cos(a),.827+d*cos(a)-w*sin(a),.192-.021*cos(a)];
      b.bar(...at(j>>i&1?side*.006:0),...at(side*.016),.006,edge)
     }
    }
   }else b.rock(.041*sin(a),.821+.041*cos(a),.188-.015*cos(a),.01,.033,.008,j%2?bronze:edge,1,0,-a)
  }
  jewel(b,0,.822,.196,.016)
 }
 if(f===0&&k===3){
  for(const arm of arms){
   const fist=new Batch();
   for(let j=0;j<4;j++)fist.rock(.019*(j-1.5),-.232,.121,.013,.028,.014,bronze,1);
   arm.lower.add(fist.mesh())
  }
 }
 if(f===2&&k===3){
  const arrows=new Batch();
  for(let i=0;i<4;i++){
   const x=.041+i*.012;
   arrows.bar(x,-.229,.074,x,-.229,.61,.006,'#e6b367');
   arrows.rock(x,-.229,.618,.009,.019,.044,silver,1)
  }
  arms[1].lower.add(arrows.mesh())
 }
 for(let i=0;i<panels;i++){
  const a=tau*i/panels,x=.172*sin(a),z=.16*cos(a);
  b.rock(x,1.061,z,.012,.012,.012,edge,1)
 }
 if(k===2&&f<3){
  const shield=new Batch();
  for(let i=0;i<24;i++){
   let a=i*tau/24;
   shield.rock(.217*sin(a),-.088+.217*cos(a),.19,.011,.011,.009,edge,1);
   if(i%2===0)shield.rock(.143*sin(a),-.088+.143*cos(a),.191,.019,.062,.014,i%4?bronze:edge,2,0,-a)
  }
  jewel(shield,0,-.088,.238,.048);arms[0].lower.add(shield.mesh())
 }
 if(f===2&&k===3){
  b.cyl(.198,1.187,-.229,.106,.069,.567,'#573527',22,0,-.31);
  for(let j=0;j<7;j++){
   const x=.253+.019*j,h=1.72+.059*sin(j*7),z=-.221+.031*cos(j*3);
   b.bar(.196,1.175,z,x,h,z,.009,'#cc9861');
   for(const s of [-1,1])b.tri([x,h,z],[x+s*.026,h-.055,z],[x-.031,h-.136,z],s===1?edge:'#99341d')
  }
 }

 if(f===0&&k===6){
  // A high, tightly curled ushnisha.
  for(let j=0;j<7;j++)for(let i=0;i<18;i++){
   const a=(i+j*.5)*tau/18,r=.111*cos(j*.217);
   b.rock(r*sin(a),1.667+.024*j,r*cos(a)-.012,.024,.026,.024,i%3?'#382320':'#513323',1)
  }
  b.rock(0,1.65,.104,.012,.012,.01,edge,2)
 }else if(f===1&&[3,5,6].includes(k)){
  const y=1.817;
  for(const s of [-1,1]){
   plume(b,[[0,y,0,.018],[s*.105,y+.044,0,.037],[s*.158,y+.14,-.045,.003]],k===6?edge:jade,9);
   b.bar(0,y,0,.19*s,y+.029,-.033,.011,edge)
  }
  jewel(b,0,y,.051,.038)
 }else if(f===5&&k===6){
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
   const z=s*.14;
   for(let j=0;j<8;j++)b.rock(.035*i,1.92-j*.037,z,.011,.015,.012,j%3?edge:jade,1)
  }
 }else if(f===3&&k===2){
  for(let j=0;j<8;j++){
   const a=j*tau/8;b.rock(.101+.03*sin(a),1.712+.03*cos(a),.072,.017,.031,.015,'#ae3354',2,0,-a)
  }
 }else if(f===0&&k===3||f===2&&k===6){
  for(let i=-5;i<=5;i++)plume(b,[[i*.009,1.551,.089,.012],[i*.011,1.494,.112,.017],[i*.014,1.428+Math.abs(i)*.012,.157,.001]],f===0?'#41241a':'#9c9483',7)
 }
 if(f===0&&k>=5){
  for(let i=0;i<21;i++){
   const a=i*tau/21;
   plume(b,[[.12*sin(a),.04,.12*cos(a),.024],[.32*sin(a),.085,.32*cos(a),.084],[.47*sin(a),.206,.47*cos(a),.001]],i%2?edge:'#ba6830',10,.61)
  }
 }
 const suit=b.mesh();suit.position.y=-.92;torso.add(suit)
}
// Lay short clumps in the coat's growth direction. Roots follow the actual
// triangles on the muzzle, flanks and limbs so the gait also carries the fur.
function groomCoat(mesh,random,density,length){
 const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color;
 const b=new Batch(),A=vec(),B=vec(),C=vec(),N=vec(),P=vec();
 for(let i=0;i<p.count;i+=3){
  A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1).sub(A);C.fromBufferAttribute(p,i+2).sub(A);
  N.crossVectors(B,C);
  const count=Math.min(90,Math.floor(random()+N.length()*.5*density));
  if(!count||A.z>.535||c.getX(i)<.009)continue;
  N.normalize();
  if(N.x*A.x+N.z*A.z*.24<0)N.negate();
  for(let j=0;j<count;j++){
   let x=random(),y=random();if(x+y>1){x=1-x;y=1-y}
   P.copy(A).addScaledVector(B,x).addScaledVector(C,y);
   let s=length*(.43+random()*.78),w=.14*s,shade=.67+random()*.52;
   b.p.push(P.x-w,P.y,P.z-w,P.x+w,P.y+.002,P.z+w,
    P.x+N.x*s*.46,P.y+N.y*s*.46-.65*s,P.z+N.z*s*.46-.63*s);
   for(const bright of [.67,.94,1.46])b.c.push(c.getX(i)*shade*bright,c.getY(i)*shade*bright,c.getZ(i)*shade*bright)
  }
 }
 if(b.p.length)mesh.add(b.mesh())
}
function animalDetail(group,f,k){
 const {torso,hip,legs}=group.rig,random=seed(631+f*20+k);
 const p=new Batch(),edge='#ebc788',gold='#bd8a44';
 const body=torso.children.find(m=>m.isMesh);
 if(f===3&&[0,4].includes(k)||f===4&&k===2){
  groomCoat(body,random,2650,f===4?.029:.046);
  for(const l of legs){
   groomCoat(l.thigh,random,1750,.027);groomCoat(l.shin,random,1500,.016);
   if(f===4){
    const b=new Batch();
    for(let i=0;i<4;i++)plume(b,[[l.s*.041,-.036-i*.054,-.064,.004],[l.s*(.102-.011*i),-.058-i*.052,0,.016],[l.s*.039,-.077-i*.052,.081,.001]],'#311f1a',6);
    l.thigh.add(b.mesh())
   }
  }
  for(let s of [-1,1]){
   const y=hip+(f===4?.194:k===4?.195:.265),z=f===4?.728:k===4?.768:.709;
   plume(p,[[.061*s,y,z,.016],[.056*s,y-.041,z+.008,.012],[.045*s,y-.069,z+.027,.001]],'#f7e1b5',8);
   if(f===3&&k===0)plume(p,[[s*.104,hip+.49,.418,.037],[s*.167,hip+.629,.363,.026],[s*.206,hip+.696,.249,.001]],gold,10)
  }
 }else if(f===3&&k===1){
  for(let i=0;i<160;i++){
   const a=random()*tau,h=random()*1.34,r=.006+.021*random();
   p.rock(.424*sin(a)*cos(h),hip+.012+.333*sin(h),-.074+.523*cos(a)*cos(h),r,r*.71,r,i%5?'#82934c':gold,1)
  }
 }else if(f===3&&k===3){
  for(const l of legs){
   const bristles=new Batch();
   for(let j=0;j<16;j++){
    const y=.052+random()*.202;
    bristles.tri([0,y,.017],[0,y+.016,.014],[l.s*(.067+.04*random()),y+.044,.039],'#a36644')
   }
   l.thigh.add(bristles.mesh())
  }
 }else if(f===3&&k===6){
  for(let i=0;i<9;i++){
   const s=i%2?1:-1,j=Math.ceil(i/2),x=.796*sin(s*j*.332),y=hip+1.019-.031*j*j-.103*(j%2),z=.29-.108*j;
   for(let h=0;h<6;h++)p.rock(x,y+.078-h*.024,z+.063-h*.039,.019,.067-h*.004,.045,h%2?gold:'#468c75',1)
  }
 }else if(f===4&&k===3){
  for(const l of legs){
   const band=new Batch();
   for(let j=0;j<12;j++){
    const a=j*tau/12;
    band.box(.108*sin(a),-.078,.112*cos(a),.052,.105,.017,j%2?'#414545':'#5c5041',a);
    band.rock(.121*sin(a),-.058,.122*cos(a),.009,.009,.009,edge,1)
   }
   l.shin.add(band.mesh())
  }
 }else if(f===4&&(k===4||k===6)){
  // Splayed primary feathers, each with a lighter central shaft. These attach
  // to the existing wing pivots, not the root, and follow every flight pose.
  const red=k===4;
  for(const wing of torso.children.filter(c=>c.isGroup&&c!==group.rig.tail)){
   const s=Math.sign(wing.position.x),fan=new Batch();
   for(let j=0;j<14;j++){
    const a=j/13,x=.18+.49*a,y=.18+.44*a,z=.11-.17*a;
    const tip=[s*(x+.18+.39*a),y+.34*a-.16,z-.76+.23*a];
    plume(fan,[[s*x,y,z,.027],[s*(x+.067),y+.07*a,z-.28,.074],
     [s*(x+.12+.21*a),y+.24*a-.117,z-.56+.16*a,.062], [...tip,.002]],
     (t,u)=>t>.82?edge:u<.4?(red?'#cc321c':'#246c72'):(red?'#ff821a':'#48a690'),9,.32,3);
    fan.bar(s*x,y,z,...tip,.005,red?'#ffbb44':'#96cbb4')
   }
   wing.add(fan.mesh())
  }
  if(red)for(let j=-3;j<=3;j++){
   const t=j/3;
   plume(p,[[0,1.37,.301,.012],[t*.093,1.498,.236,.022],[t*.217,1.57,.055,.027],[t*.257,1.61-.061*t*t,-.159,.002]],j%2?'#bc3821':gold,8)
  }
 }else if(f===4&&k===5){
  for(let i=0;i<28;i++){
   const a=i*tau/28;
   p.rock(.226*sin(a),hip+.203+.131*cos(a),.343+.213*cos(a),.024,.027,.026,i%3?gold:'#4d9585',1)
  }
 }
 if(p.p.length){const o=p.mesh();o.position.y=-hip;torso.add(o)}
}

// Body-space weave, grain and scales stay attached during a pose. Derivative
// fades keep close-up detail from flickering on the strategy map.
function rankFinish(model,f,k){
 const animal=model.rig.beast,mode=!animal?'brocade':f===3?['fur','toad','','shell','fur','','scales'][k]:['','','fur','hide','feather','scales','scales'][k];
 if(animal)animalDetail(model,f,k);else arsenal(model,f,k);
 model.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial)return;
  const m=o.material,base=m.onBeforeCompile,baseKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>baseKey+'-rank-'+mode;
  m.onBeforeCompile=function(shader,renderer){
   base.call(this,shader,renderer);
   shader.vertexShader='varying vec3 garment;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngarment=position;');
   const materials={
    brocade:`
     vec2 cloth=st*51.;
     float tile=sin(cloth.x+cloth.y)*sin(cloth.x-cloth.y);
     float knots=smoothstep(.47,.51,tile)*(1.-smoothstep(.59,.63,tile));
     float silk=1.-smoothstep(1.42,1.50,garment.y);
     relief=(.13*sin(st.y*485.)+.14*sin(st.x*394.)+.86*knots)*silk;
     float gilded=smoothstep(.36,pow(.89,2.),tint.r)*smoothstep(.08,.31,tint.g)*(1.-smoothstep(.23,.36,tint.b));
     float silver=smoothstep(.28,.65,tint.b)*smoothstep(.22,.5,tint.r)*smoothstep(-.018,.07,tint.b-tint.r);
     alloy=max(gilded*smoothstep(.45,.72,tint.r-tint.b),silver)*silk;
     diffuseColor.rgb*=.92+.09*fleck+.27*relief*detail;
     diffuseColor.rgb+=vec3(.031,.014,.004)*knots*silk*detail;
    `,
    fur:`
     vec2 coat=vec2(garment.z-.78*garment.y+garment.x,.64*garment.z+garment.y+.25*garment.x);
     relief=rankNoise(coat*vec2(24.,305.)+fleck*2.);
     diffuseColor.rgb*=.64+.23*fleck+.52*relief;
    `,
    scales:`
     vec2 cell=st*vec2(17.,23.);
     cell.x+=.5*mod(floor(cell.y),2.);
     vec2 uv=fract(cell)-.5;
     float rim=uv.y+.97*uv.x*uv.x;
     relief=1.-smoothstep(.31,.43,rim);
     diffuseColor.rgb*=.79+.26*fleck+detail*(.54*relief-.33);
     diffuseColor.rgb+=vec3(.09,.057,.018)*detail*(1.-smoothstep(.02,.088,abs(rim-.295)));
     alloy=.27;
    `,
    feather:`
     relief=sin(229.*(st.x+st.y*.52)+3.*fleck)*.42;
     diffuseColor.rgb*=.92+.28*detail*relief+.24*fleck;alloy=.17;
    `,
    shell:`
     relief=rankNoise(st*110.);alloy=.39;diffuseColor.rgb*=.71+.52*fleck;
    `,
    hide:`
     relief=abs(rankNoise(st*52.)-.52);diffuseColor.rgb*=.66+.57*relief+.29*fleck;
    `,
    toad:`
     relief=smoothstep(.39,.8,rankNoise(st*79.));diffuseColor.rgb*=.72+.36*fleck+.24*relief;
    `
   };
   shader.fragmentShader=`
    varying vec3 garment;
    float rankHash(vec2 p){vec3 t=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
    float rankNoise(vec2 p){
     vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
     return mix(mix(rankHash(a),rankHash(a+vec2(1,0)),b.x),mix(rankHash(a+vec2(0,1)),rankHash(a+1.),b.x),b.y);
    }
   `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    vec2 st=garment.xy+garment.z*vec2(.76,.39);
    vec3 tint=vColor.rgb;
    float detail=1.-smoothstep(.004,.024,length(fwidth(st)));
    float fleck=rankNoise(st*19.),alloy=0.,relief=0.;
    ${materials[mode]}
    #include <roughnessmap_fragment>
    roughnessFactor=mix(${mode==='toad'||mode==='shell'?'.43':'.78'},.31,min(1.,alloy*1.6));
   `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor=alloy*.76;
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.)*detail*.28);
   `)
  }
 });
 return model
}
