'use strict';
// Width and depth are half extents. Four tiled slopes meet at a ridge, with upturned hips.
const timber='#60291c',vermilion='#883622',bronze='#bc8c46',slate='#344650';
function eaves(b,x,y,z,w,h,d,c=slate,fine=true){
 const ridge=Math.max(.025,w-d*.86),step=fine?5:3;
 for(let face=0;face<4;face++){
  let side=face%2,s=face<2?1:-1,n=fine?Math.ceil((side?d:w)*21):7;
  function at(a,t){
   const u=side?s:a,v=side?a:s;
   return [x+u*(w+(ridge-w)*t),y+h*(.46*t+.54*t*t+.35*Math.pow(Math.abs(a),6)*(1-t)*(1-t)),z+v*d*(1-t)]
  }
  for(let j=0;j<n;j++){
   let A=j*2/n-1,B=(j+1)*2/n-1;
   for(let k=0;k<step;k++){
    let t=k/step,q=(k+1)/step,L=at(A,t),R=at(B,t),U=at(A,q);
    b.quad(L,R,at(B,q),U,c,(j%2?.92:1.06)*(1-k*.06));
    if(!side&&!j||!side&&j===n-1)b.bar(...(!j?L:R),...(!j?U:at(B,q)),.036,'#ab8753');
    if(fine&&j){
     let dx=.013;
     b.quad(L,U,[U[0]+(side?0:dx),U[1]+.012,U[2]+(side?dx:0)],[L[0]+(side?0:dx),L[1]+.012,L[2]+(side?dx:0)],c,1.52)
    }
    if(!k){
     b.bar(...L,...R,.035,'#9f7944');
     b.quad(L,R,[R[0],R[1]-.051,R[2]],[L[0],L[1]-.051,L[2]],timber)
    }
   }
   if(j===0&&!side||j===n-1&&!side){
    let p=at(j?1:-1,0);
    b.bar(...p,p[0]+(j?1:-1)*.049,p[1]+.097,p[2]+s*.051,.027,bronze)
   }
  }
 }
 b.box(x,y+h,z,ridge*2+.084,.059,.066,'#90755a');
 for(let q of [-1,1]){
  let X=x+q*ridge;
  b.cyl(X,y+h+.041,z,.014,.038,.103,bronze,7);
  b.bar(X,y+h+.03,z,X+.068*q,y+h+.096,z,.026,bronze)
 }
}
function pavilion(b,x,y,z,w,h,d,c,detail=true){
 let oak='#46201a',cream='#dac29b',a=w*.735,l=d*.72;
 b.box(x,y+.035,z,a*2.39,.083,l*2.38,'#9a9180');
 b.box(x,y+h*.5,z,a*2,h,l*2,oak);
 for(let k of [-1,1]){
  for(let side of [0,1]){
   let radius=side?l:a,m=Math.max(2,Math.round(radius*5.2));
   const beam=(u,v,j,r,s,t,color)=>b.box(x+(side?k*(a+j):u),y+v,z+(side?u:k*(l+j)),side?t:r,s,side?r:t,color);
   beam(0,h*.475,.006,1.96*radius,h*.49,.02,detail?'#d99f56':cream);
   for(let j=0;j<=m;j++){
    let u=(j*2/m-1)*radius;
    beam(u,h*.5,.042,.048,h,.059,vermilion);
    beam(u,h-.072,.069,.081,.055,.087,bronze);
    if(detail){
     beam(u,h-.035,.096,.141,.046,.137,timber);
     if(j>0)for(let n=1;n<4;n++)beam(u-n*radius*.5/m,h*.485,.026,.012,h*.53,.014,oak)
    }
   }
   for(let q of [.22,.7,.86])beam(0,h*q,.039,2*radius+.026,.025,.026,timber);
   if(detail)beam(0,h*.53,.026,2*radius,.012,.016,oak)
  }
 }
 b.box(x,y+h,z,w*1.8,.063,d*1.84,oak);
 eaves(b,x,y+h+.036,z,w,.16+w*.2,d,c,detail)
}
function martialFort(){
 const b=new Batch(),c='#344450',rock='#726e65';
 b.box(0,.022,0,4.29,.832,3.14,rock);
 b.box(0,.442,0,4.06,.053,3.11,'#ae9f82');
 for(let side of [0,1])for(let s of [-1,1]){
  let gate=s===1&&!side,len=side?1.78:2.18;
  function wall(u,y,offset,w,h,d,mat){
   let r=s*((side?2.066:1.66)+offset);
   b.box(side?r:u,y,side?u:r,side?d:w,h,side?w:d,mat)
  }
  for(let q of [-1,1])wall(q*(len+(gate?.395:0))*.5,.307,0,len-(gate?.395:0),1.33,.32,rock);
  for(let j=0;j<11;j++){
   const count=Math.ceil(2*len/.239),l=len*2/count;
   for(let i=0;i<count;i++){
    let u=-len+(i+(j%2?.26:.74))*l;
    if(gate&&Math.abs(u)<.49)continue;
    wall(u,-.119+j*.106,.16,l-.007,.101,.026,choose(['#858276','#78786f','#6d6963','#8d877b']))
   }
  }
  wall(0,1.018,0,len*2,.074,.393,'#a19b89');
  for(let i=-len+.12;i<len;i+=.218){
   if(gate&&Math.abs(i)<.76)continue;
   wall(i,1.127,.12,.15,.19,.107,rock);
   wall(i,1.233,.12,.162,.032,.13,'#a59b86')
  }
 }
 for(let s of [-1,1]){
  for(let t of [-1,1]){
   let x=1.928*s,z=1.501*t;
   b.box(x,.632,z,.572,.985,.553,rock);
   pavilion(b,x,1.122,z,.459,.33,.435,c,false);
  }
  for(let k=0;k<3;k++)pavilion(b,1.474*s,.69,.81-k*.82,.441,.492,.399,c,false);
  pavilion(b,.81*s,.498,.72,.42,.423,.356,c,false);
  b.box(.96*s,.524,-.891,.288,.89,.737,'#a59981')
 }
 b.box(0,.683,-.471,2.08,1.055,1.64,'#958a78');
 for(let j=0;j<11;j++)b.box(0,.523+j*.065,1.18-j*.079,.84,.103,.119,'#baa88c');
 for(let q of [-1,1]){
  b.bar(q*.461,.582,1.194,q*.461,1.265,.329,.073,'#d9c5a2');
  for(let j=-4;j<=4;j++)b.cyl(q*1.019,1.32,-.471+j*.186,.025,.029,.254,'#cbb998',6)
 }
 const levels=3;
 for(let j=0;j<levels;j++){
  let w=1.26-j*.213;
  pavilion(b,0,1.228+j*.624,-.51,w,.485-j*.034,w*.739,c);
  if(j===levels-1){
   let y=1.228+j*.624+.485-j*.034+.16+w*.2;
   b.cyl(0,y+.14,-.51,.012,.051,.32,bronze);
   for(let k=0;k<3;k++)b.rock(0,y+.094+k*.069,-.51,.069-.014*k,.034,.069-.014*k,bronze,1)
  }
 }
 return b.mesh(surface('patina'))
}
function martialGate(b){
 const c=slate;
 // Arched portal, voussoirs and recessed double doors.
 for(let i=0;i<17;i++){
  let xy=(q,r,t)=>[r*cos(PI*q/17),.664+r*sin(PI*q/17),t];
  b.quad(xy(i,.351,1.87),xy(i+1,.351,1.87),xy(i+1,.47,1.87),xy(i,.47,1.87),i%2?'#b8aa90':'#948876');
  b.quad(xy(i,.35,1.87),xy(i+1,.35,1.87),xy(i+1,.35,1.68),xy(i,.35,1.68),'#4e4541');
  b.tri(xy(i,.36,1.69),xy(i+1,.36,1.69),[0,.664,1.69],timber)
 }
 b.box(0,.372,1.676,.758,.666,.05,timber);
 for(let s of [-1,1]){
  b.box(s*.412,.392,1.78,.12,.584,.18,'#ae9a82');
  for(let i=0;i<4;i++){
   b.box(s*(.043+.085*i),.414,1.698,.079,.691,.021,'#522121');
   for(let j=0;j<6;j++)b.rock(s*(.043+.085*i),.204+.092*j,1.715,.013,.013,.013,bronze)
  }
  lantern(b,s*.562,.922,1.97,.62);
  b.bar(s*.49,1.023,1.846,s*.562,1.067,1.97,.026,timber)
 }
 for(let i=0;i<6;i++)b.box(0,-.091-.021*i,1.873+.115*i,.915,.516-.032*i,.135,'#ac9e87');
 pavilion(b,0,1.075,1.632,.828,.415,.433,c);
}
function causeways(b){
 decks.length=0;
 for(let link of land.links){
  let road=link.map(k=>mapSites[k]);
  for(let j=1;j<road.length;j++){
   let a=road[j-1],v=road[j],l=dist(a,v);
   if(Math.min(bank(a.x,a.z),bank(v.x,v.z))>.48)continue;
   let angle=Math.atan2(a.z-v.z,v.x-a.x),n=Math.ceil(l/.127);
   decks.push({a,c:cos(angle),s:sin(angle),l});
   for(let [u,delta] of [[a,-1],[v,1]]){
    if(bank(u.x,u.z)<-.17)continue;
    for(let k=0;k<6;k++){
      let t=.069+.136*k,x=u.x+cos(angle)*delta*t,z=u.z-sin(angle)*delta*t,y=(.622+(ground(x,z)-.602)*k/5);
      b.box(x,(y-.19)*.5,z,.148,y+.19,1.306,'#827b6e',angle)
    }
   }
   function loc(t,d,h){return [a.x+(v.x-a.x)*t+sin(angle)*d,h,a.z+(v.z-a.z)*t+cos(angle)*d]}
   for(let i=0;i<n;i++)b.box(...loc((i+.5)/n,0,.571),l/n-.006,.115,1.29,choose(['#a47b54','#80634b','#937458']),angle);
   for(let s of [-1,1]){
    for(let t of [0,.5]){
     b.box(...loc(t,s*.596,.419),.082,1.192,.082,timber,angle);
     b.box(...loc(t,s*.596,1.013),.122,.055,.122,bronze,angle)
    }
    for(let y of [.449,.742,.883])b.box(...loc(.5,s*.596,y),l+.021,y<.5?.192:.043,.069,y<.5?'#45332a':timber,angle);
    b.bar(...loc(0,s*.59,.101),...loc(.5,s*.59,.517),.091,timber)
   }
  }
 }
}
function landmarks(shade){
 const b=new Batch();causeways(b);
 const structures=stage.userData.landmarks=[];
 for(const [i,n] of land.forks.entries()){
  let {x,z}=land.pts[n],y=height(x,z);
  const id=G.cities[i].origin;
  if(id!==2){
    const plot=land.verges[i];if(!plot)continue;
    const X=plot.x,s=X<x?-1:1;
    z=plot.z;y=ground(X,z);
    shade(X,z,plot.r*2);
    if(id===0)stupa(b,X,y,z,.364,4);
    if(id===1){
     b.cyl(X,y+.623,z,.092,.199,1.696,'#c1deda',8);
     b.cyl(X,y-.037,z,.238,.286,.322,'#89958d',8);
     b.cyl(X,y+1.471,z,.184,.178,.094,bronze,8);
     b.rock(X,y+1.661,z,.103,.222,.103,'#6bc8c0',2)
    }
    if(id===3){
     plume(b,[[X,y,z,.143],[X+.183*s,y+.903,z,.092],[X-.144*s,y+1.535,z,.052],[X-.246*s,y+1.39,z,.011]],'#662d45');
     lantern(b,X-.246*s,y+1.207,z,1.073);
     petalCrown(b,X,y,z,.378,.388,'#e689a0',10)
    }
    if(id===4)horn(b,X,y,z,s,1.59);
    if(id===5)brazier(b,X,y,z,.917)
   continue
  }
  for(let j of [-1,1]){
   b.cyl(x+j*.764,y+.511,z,.053,.071,1.61,timber);
   b.cyl(x+j*.764,y+.021,z,.101,.169,.287,'#837c72');
   lantern(b,x+j*.522,y+1.091,z,.71)
  }
  b.box(x,y+1.287,z,1.925,.15,.175,vermilion);eaves(b,x,y+1.364,z,1.114,.312,.318)
 }
 for(let c of G.cities){
  let {x,z}=land.pts[c.n];shade(x,z,3.68,.91);
  let city=put(capital(c.origin),x,height(x,z)-.021,z);
  city.userData={node:c.n,landmark:true,top:city.userData.top};structures.push(city)
 }
 for(let n in G.shrines){
  let {x,z}=land.pts[n],y=height(x,z);shade(x,z,1.5);
  const tower=new Batch();
  for(let j=0;j<4;j++){let w=.82-j*.107;pavilion(tower,0,j*.483,0,w,.351,w*.869,'#715134',false)}
  tower.cyl(0,2.225,0,.012,.083,.435,bronze);
  const shrine=put(tower.mesh(surface('patina')),x,y,z);
  shrine.userData={node:+n,landmark:true,top:2.5};structures.push(shrine)
 }
 stage.add(b.mesh(surface('patina')))
}
function pennant(b,id){
 const h=1.855;
 b.cyl(0,.935,0,.019,.032,h,timber,10);
 b.cyl(0,h+.037,0,.004,.047,.132,bronze,8); b.rock(0,h-.036,0,.041,.052,.041,bronze,2);
 function at(i,k){
  let u=i/22,v=k/29;
  return [.018+.681*u,1.705-.438*v-.081*u+.044*sin(u*6+v*3)-Math.max(0,u-.72)*.54*cos(v*PI),.105*sin(u*8+v*2)*u+.071*u]
 }
 for(let i=0;i<22;i++)for(let k=0;k<29;k++){
  let r=Math.abs(i-10)+Math.abs(k-14)*.67;
  let edge=i===1||i===20||k===1||k===27;
  b.quad(at(i,k),at(i+1,k),at(i+1,k+1),at(i,k+1),edge||r<2||Math.abs(r-5)<.54?'#e4c27c':silk[id],.64+.13*sin(i*.4+k*.21))
 }
}
function hoard(k){
 let b=new Batch(),iron='#463b32',brass='#b58744',oak='#713e26';
 if(k===2){
  for(let j=0;j<6;j++){
   let y=.08+Math.floor(j/3)*.146,z=(j%3-1)*.16;
   b.cyl(0,y,z,.082,.081,.825,j%2?'#774c2c':'#57402d',10,0,PI/2);
   for(let s of [-1,1])b.cyl(s*.413,y,z,.065,.067,.007,'#c09761',12,0,PI/2)
  }
  for(let s of [-1,1])for(let j=-1;j<=1;j++)b.box(s*.237+j*.016,.151,0,.014,.328,.508,'#b28a59')
 }else if([3,4,5].includes(k)||k>=12){
  for(let j=0;j<11;j++){
   let a=j*2.4,w=.12+rand()*.087,r=j*.021;
   if(k===3)b.rock(sin(a)*r,.07+.01*j,cos(a)*r,w,w*.74,w,'#afa38e',1,a);
   else b.cyl(sin(a)*r,.176,cos(a)*r,.013,.099,.352+.38*rand(),k===4?'#524b50':k===5?'#61d6be':'#a668bd',6,a,.86*r)
  }
 }else{
  b.box(0,.157,0,.685,.285,.47,oak);
  for(let i=0;i<4;i++)for(let s of [-1,1])b.box(0,.058+i*.067,.237*s,.69,.062,.019,i%2?'#7d4024':oak);
  for(let j=-1;j<=1;j++)b.box(0,j===-1?.033:j?.303:.274,0,.705,.023,.515,iron);
  const point=(x,i,r)=>[x,.304+sin(i*PI/12)*r*.48,cos(i*PI/12)*r];
  for(let i=0;i<12;i++){
   b.quad(point(-.338,i,.231),point(.338,i,.231),point(.338,i+1,.231),point(-.338,i+1,.231),i%2?'#874932':oak);
   for(let q of [-1,1])b.tri([q*.338,.302,0],point(q*.338,i,.231),point(q*.338,i+1,.231),oak);
   for(let q of [-.306,-.19,.19,.306])b.quad(point(q-.016,i,.243),point(q+.016,i,.243),point(q+.016,i+1,.243),point(q-.016,i+1,.243),brass)
  }
  for(let q of [-.306,-.19,.19,.306]){
   b.box(q,.16,0,.032,.292,.512,brass);
   for(let j=0;j<3;j++)b.rock(q,.066+j*.09,.26,.007,.007,.007,iron)
  }
  b.box(0,.257,.261,.083,.105,.025,brass);b.rock(0,.263,.275,.012,.019,.014,iron,1)
 }
 return b.mesh(surface('patina'))
}
