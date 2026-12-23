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
function workModel(kind){
 const b=new Batch(),wood='#804424',oak='#55301e',stone='#857868';
 const snow=land.map===8||land.map===11;
 b.cyl(0,-.139,0,.85,1.05,.38,'#786448',14);
 for(let i=0;i<22;i++){
  const a=i*2.4,r=.83+.09*sin(9*a);
  b.rock(r*cos(a),-.025,r*sin(a),.157,.098+.055*cos(a*4),.12,
   snow?'#dbdfdd':i%3?stone:'#605953',0,a)
 }
 if(kind===1){
  // Threshing floor, standing rice and a raised granary.
  pavilion(b,-.22,.1,-.29,.59,.76,.43,'#956332',false);
  for(let i=0;i<5;i++)for(let j=0;j<8;j++){
   const x=j*.169-.65,z=.17+i*.127,h=.31+.08*sin(j*7+i);
   b.bar(x,.04,z,x+.035,h,z,.024,'#b18d30');
   b.rock(x+.055,h,z,.058,.105,.066,(j+i)%2?'#ffd162':'#dea12f',1)
  }
  for(const h of [.19,.52]){
   b.cyl(.53,h,-.15,.175,.19,.32,'#cda253',12);
   b.cyl(.53,h,-.15,.19,.2,.04,wood,12)
  }
 }else if(kind===2){
  // Open saw shed, drying racks and split logs.
  for(const s of [-1,1])for(const z of [-.61,.06])b.box(s*.66,.61,z,.09,1.25,.09,wood);
  eaves(b,0,1.18,-.28,.91,.44,.63,'#4e6960',false);
  for(let i=0;i<4;i++)b.box(0,.15+.115*i,-.36,1.41,.086,.42,'#b77b44');
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
   const x=(j-1+i*.5)*.32;
   const y=.23+i*.27;
   b.cyl(x,y,.397,.157,.157,.726,oak,12,PI/2,PI/2);
   b.cyl(x,y,.766,.129,.129,.015,'#e7b878',12,PI/2,PI/2);
   b.cyl(x,y,.775,.076,.076,.013,'#c38a4b',10,PI/2,PI/2)
  }
  b.bar(-.73,.15,.59,-.63,1.15,.39,.04,wood);
  b.box(-.51,1.04,.4,.29,.24,.087,'#afbfbd')
 }else if(kind===3){
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
   const x=(j-1+i*.5)*.51;
   b.box(x,.25+.36*i,-.36,.49,.33,.52,i%2?'#aaa193':'#908b85')
  }
  b.box(-.65,.97,.21,.11,1.9,.12,oak);
  b.box(-.04,1.81,.21,1.7,.11,.13,wood);
  b.bar(-.65,.98,.21,.27,1.82,.21,.06,wood);
  b.bar(.52,1.81,.21,.52,.57,.21,.025,timber);
  b.box(.52,.57,.21,.46,.34,.48,'#c1b6a3');
  for(const i of [-1,1])b.box(.52+i*.13,.57,.21,.035,.38,.51,oak)
 }else{
  const ore=kind===0?'#cb7030':kind===4?'#7893a4':'#39c39e';
  const glint=kind===0?'#ffd08a':kind===4?'#d1e1e6':'#b3ffe0';
  for(let i=0;i<11;i++){
   const a=i*PI/10;
   const x=.69*cos(a),z=-.55*sin(a),h=.53+sin(a)*.82+.085*cos(i*1.56);
   b.rock(x,.44,z,.37,h,.47,i%2?stone:'#605959',1,i,.12*sin(i));
   if(snow)b.rock(x,.44+.81*h,z,.28,.165*h,.32,'#e2e7e4',1,i);
   for(let j=0;j<4;j++){
    const r=.9+.066*sin(i+j),y=.1+j*.168;
    b.rock(r*cos(a),y,-r*sin(a),.112+.067*sin(a),.15,.21,j%2?'#554d4a':'#8b8278',0,j+i)
   }
  }
  b.box(0,.54,.281,.79,1,.08,'#241e1c');
  for(let j=0;j<5;j++)b.box(0,.073,.4+.14*j,.57,.039,.075,oak);
  for(const s of [-1,1]){
   for(const y of [.27,.85,1.04])b.box(s*.421,y,.39,.156,.059,.169,'#463e35');
   b.cyl(s*.421,.18,.39,.115,.146,.31,stone,8);
   b.cyl(s*.17,.14,.68,.105,.105,.073,'#242527',10,0,PI/2);
   b.box(s*.189,.306,.686,.04,.257,.39,'#534036')
  }
  for(const s of [-1,1]){
   b.box(s*.421,.54,.39,.14,1.06,.15,wood);
   b.bar(s*.43,.71,.4,s*.19,1.02,.4,.058,oak);
   b.box(s*.17,.1,.61,.05,.07,.76,'#aea28f')
  }
  b.box(0,1.07,.38,1.19,.16,.22,wood);
  eaves(b,0,1.146,.356,.69,.26,.297,kind===5?'#2c6961':slate,false);
  lantern(b,-.46,.94,.55,.74);
  for(let j=0;j<10;j++){
   const a=j*2.4;
   b.rock(.56+.205*sin(a),.54+.047*j,.21+.17*cos(a),.098,kind===5?.46:.18,.128,ore,1,j,.57*sin(a))
  }
  for(let j=0;j<3;j++)b.box(0,.26+j*.087,.67,.462,.082,.414,wood);
  for(const s of [-1,1])b.box(s*.184,.353,.882,.047,.27,.023,'#483828');
  for(let j=0;j<12;j++){
   const x=.147*cos(j*2.4),y=.48+.034*sin(j*3),z=.67+.116*sin(j*2.4);
   b.rock(x,y,z,.079,.091,.087,j%3?ore:glint,0,j)
  }
 }
 return b.mesh(surface('patina'))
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
 const works=stage.userData.workModels={};
 for(const [n,w] of Object.entries(G.works)){
  const {x,z,r,angle}=land.plots[n];
  shade(x,z,1.42*r);
  const m=works[n]=put(workModel(w.kind),x,height(x,z),z);
  m.rotation.y=angle;m.scale.setScalar(r);
  m.userData={node:+n,landmark:true,top:2.13*r,owner:-1};structures.push(m)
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
function copperPile(b){
 const rim='#ffcf61',shadow='#8c4519';
 function stack(x,z,n,r){
  const y=n*.049;
  b.cyl(x,y/2,z,r,r,y,shadow,16);
  for(let i=0;i<n;i++)b.cyl(x,i*.049+.029,z,r+.006,r+.006,.038,i%2?'#e39328':'#ffb538',16);
  b.cyl(x,y,z,r*.89,r*.89,.009,rim,16);
  b.box(x,y+.006,z,r*.6,.008,r*.6,'#542b17',.28)
 }
 stack(-.16,.006,6,.153);stack(.106,-.14,8,.14);stack(.225,.115,4,.126);
 stack(-.27,.221,1,.097);stack(.18,.31,1,.082);
 // A tilted cash coin with a pierced square centre and raised lip.
 const point=(i,r,d,square=false)=>{
  const a=i*PI/8,u=cos(a),v=sin(a),l=square?r/Math.max(Math.abs(u),Math.abs(v)):r;
  return [l*u-.035,.206+.91*v*l+.415*d,.202-.415*v*l+.91*d]
 };
 for(let i=0;i<16;i++){
  const ring=(r,R,d,D,color,hole=false)=>b.quad(point(i,r,d,hole),point(i+1,r,d,hole),point(i+1,R,D),point(i,R,D),color);
  ring(.059,.186,.019,.019,'#e9a337',true);
  ring(.186,.207,.025,.025,rim);ring(.207,.207,.025,-.022,'#be701b');
  ring(.059,.207,-.022,-.022,shadow,true);
  b.quad(point(i,.059,.019,true),point(i+1,.059,.019,true),point(i+1,.059,-.022,true),point(i,.059,-.022,true),shadow)
 }
}
function lacquerChest(b){
 const gilt='#ffce60',edge='#a25219',red='#b51d19',black='#391b17',jade='#15b99e';
 b.box(0,.22,0,.91,.35,.595,red);
 for(const y of [.057,.375,.417]){
  b.box(0,y,0,.958,.044,.635,black);
  b.box(0,y+.013,0,.963,.018,.64,gilt)
 }
 const arc=(x,j,r)=>[x,.43+.69*r*sin(j*PI/16),r*cos(j*PI/16)];
 for(let i=0;i<16;i++){
  const strip=(x,w,r,c)=>b.quad(arc(x-w,i,r),arc(x+w,i,r),arc(x+w,i+1,r),arc(x-w,i+1,r),c);
  strip(0,.455,.302,i%2?'#db3020':red);
  for(const s of [-1,1]){
   b.tri([s*.455,.43,0],arc(s*.455,i,.302),arc(s*.455,i+1,.302),red);
   for(const x of [.275,.437]){
    strip(s*x,.029,.318,edge);strip(s*x,.019,.324,gilt)
   }
  }
 }
 for(const s of [-1,1]){
  for(const x of [.275,.437])b.box(s*x,.226,0,.049,.34,.63,gilt);
  for(const t of [-1,1]){
   b.box(s*.429,.099,t*.289,.106,.126,.08,edge);
   for(let j=0;j<3;j++)b.rock(s*.437,.12+j*.11,t*.33,.018,.018,.012,gilt);
   b.box(s*.171,.226,t*.301,.078,.078,.019,gilt,0,PI/4);
   b.box(s*.171,.226,t*.315,.042,.042,.015,red,0,PI/4)
  }
  b.box(0,.36,s*.336,.234,.234,.042,gilt,0,PI/4);
  b.box(0,.36,s*.363,.163,.163,.02,black,0,PI/4);
  b.rock(0,.36,s*.39,.076,.094,.044,jade,1);
  b.box(0,.178,s*.35,.034,.114,.033,gilt)
 }
 b.box(0,.64,0,.214,.045,.214,gilt,PI/4);
 b.rock(0,.67,0,.107,.06,.107,jade,1)
}
function hoard(k){
 let b=new Batch(),iron='#463b32',brass='#b58744',oak='#713e26';
 if(k===0||k===9){
  if(k===0)copperPile(b);else lacquerChest(b);
  return b.mesh(surface('patina',{roughness:.38,metalness:.19}))
 }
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
