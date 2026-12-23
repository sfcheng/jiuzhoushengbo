'use strict';
// The main mesh of each district stays in local space so construction,
// pointer selection, roof labels and camera transitions use one transform.
function realmBuilding(t,i,done){
 const [x,z,y,a,r]=t.plan.sites[i],group=new T.Group(),b=new Batch();
 group.position.set(x,y,z);group.rotation.y=a;group.userData.lot=i;
 const previous=rand;rand=seed(7281+79*t.id+143*i);
 const palette=[
  ['#c5a06a','#f1dbb2','#ab702b'],['#9eb9c1','#e9f6ee','#5d9794'],null,
  ['#523635','#925349','#e8ac70'],['#7d563b','#b58555','#523328'],['#39303c','#584553','#b07441']
 ][t.id];
 const n=[24,8,0,16,12,8][t.id];
 for(let j=0;j<3;j++){
  const radius=r*(j===1?1.035:1);
  b.cyl(0,[-.255,-.148,-.057][j],0,radius,radius,.113,palette[j===1?2:j===2?1:0],n)
 }
 for(let j=0;j<n;j++){
  const a=(j+.5)*tau/n;
  b.box(r*.919*sin(a),.009,r*.919*cos(a),r*4.88/n,.019,.055,palette[2],a);
  b.box(r*.921*sin(j*tau/n),.01,r*.921*cos(j*tau/n),.074,.021,.074,palette[2],j*tau/n+.785)
 }
 if(!done)foundation(b,t,i,r,group);
 else [templeLot,immortalLot,null,spiritLot,wildLot,netherLot][t.id](b,i,r,group,t);
 cityMesh(b,group);
 rand=previous;
 return group
}
// An unfinished site shows the first stage of its own building, plus trestles,
// sawn planks and a hanging roll of canvas. It stays usable before construction.
function foundation(b,t,i,r,group){
 const id=t.id;
 // The natural landmark predates the upgrade. It is visible on the first turn.
 if(i===3){
  const core=new Batch(),shrine=new T.Group();
  if(id===0)buddha(core);
  if(id===1)jadeSpire(core,0,0,0,2.32,2);
  if(id===3)spiritTree(core,shrine);
  if(id===4)wildLot(core,i,r,shrine);
  if(id===5)netherLot(core,i,r,shrine,t);
  cityMesh(core,shrine);
  shrine.scale.setScalar(id===3?.83:.73);shrine.position.z=-.48;group.add(shrine)
 }else if(i===4){
  if(id===0)stupa(b,0,0,0,1,2);
  if(id===1)b.rock(0,1.49,0,.46,.46,.46,'#88f0de',4);
  if(id===5)dharmaWheel(b,0,1.49,0,1.21,6,'#df6c30');
  if(id===4){
   b.cyl(0,.414,0,.669,1.02,.828,'#723827',8);
   b.rock(0,1.345,0,.486,.732,.473,'#55bdba',1)
  }
  if(id===1||id===5){
   b.cyl(0,.19,0,1.34,1.65,.38,t.theme.stone,12);
   circlet(b,0,1.49,0,1.22,.113,bronze);
   for(let s of [-1,1])b.cyl(s,1,0,.08,.27,2.09,t.theme.tile,8)
  }
  if(id===3)petalCrown(b,0,0,0,1.96,1.53,'#e76b8c');
  if(id===4)for(let s of [-1,1])horn(b,s*1.13,0,0,s,2.76)
 }else if(i===1){
  b.cyl(0,.068,0,r*.65,r*.71,.131,t.theme.tile,16);
  b.cyl(0,.138,0,r*.572,r*.565,.02,t.theme.stone,16);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   const x=.769*r*sin(a),z=.769*r*cos(a);
   b.cyl(x,.469,z,.061,.099,.94,t.theme.tile,8);
   if(id===5||id===4)brazier(b,x,0,z,.61);
   else lantern(b,x,.948,z)
  }
 }else{
  if(id===0)pavilion(b,0,0,-.57,r*.64,.83,r*.43,t.theme.roof);
  if(id===1)jadeSpire(b,0,0,-.5,r*.61,1);
  if(id===3)capHouse(b,0,0,-.31,r*.52,i%3);
  if(id===4)hideLodge(b,0,0,-.48,r*.58,'#b87845');
  if(id===5)ghostSpire(b,0,0,-.49,r*.51,1);
  if(!i)realmMarket(b,id,0,1.06);
  else for(let j=-1;j<=1;j++){
   b.box(j*.73,.13,1,.67,.27,.653,'#723c27');
   for(let k=0;k<6;k++)b.rock(j*.73+.182*sin(k),.325,1+.18*cos(k),.137,.223,.122,k%2?'#4d8833':'#a1c85b',1)
  }
 }
 for(let s of [-1,1]){
  const x=r*.637*s,z=r*.479;
  for(let k=0;k<3;k++)b.box(x,.065+.121*k,z,.42,.107,.79,timber);
  b.bar(x,0,z,x,1.55,z,.064,timber);
  b.box(x,1.47,z,.53,.042,.046,bronze);
  b.box(x,1.136,z,.391,.633,.024,t.theme.accent)
 }
}
function petalCrown(b,x,y,z,r,h,tint,n=16){
 for(let j=0;j<n;j++){
  const a=j*tau/n;
  const point=(u,v)=>[x+r*u*sin(a)+v*r*cos(a),y+h*u*u,z+r*u*cos(a)-v*r*sin(a)];
  const l=point(.69,2.28/n),k=point(.69,-2.28/n),tip=point(1,0),base=point(.1,0),heart=point(.67,0);
  heart[1]-=.21*h;
  for(let [p,q,m] of [[l,base,.79],[base,k,.66],[k,tip,.94],[tip,l,1.18]])b.tri(p,q,heart,tint,m)
 }
 b.cyl(x,y+h*.24,z,r*.31,r*.24,h*.49,bronze,14)
}
// One small vendor on day one, two specialised stalls once the market is built.
function realmMarket(b,id,x,z){
 const timber=id===1?'#5d9488':'#6c3223';
 if(id===0){
  b.box(x,.259,z,1.38,.478,.53,timber);
  b.box(x,.517,z,1.44,.082,.63,bronze);
  for(let i=-2;i<3;i++){
   const u=x+i*.247;
   b.cyl(u,.65,z,.071,.052,.208,'#ffc350',8);
   b.rock(u,.787,z,.034,.063,.034,'#ff6926',1)
  }
  for(let s of [-1,1])b.cyl(x+s*.59,.65,z-.211,.041,.05,1.28,vermilion);
  eaves(b,x,1.27,z,.842,.412,.539,'#ab5623')
 }else if(id===1){
  for(let j=0;j<2;j++){
   b.box(x,.392+j*.282,z-j*.28,1.47,.072,.341,timber);
   for(let k=-2;k<3;k++){
    const u=x+k*.253,h=.524+j*.282;
    b.rock(u,h,z-j*.28,.112,.131,.11,k%2?'#eaac46':'#61c6c6',2);
    b.cyl(u,h+.117,z-j*.28,.059,.047,.106,bronze)
   }
  }
  for(let s of [-1,1])b.cyl(x+s*.639,.422,z-.182,.051,.083,.845,'#d8cb9e',8)
 }else if(id===3){
  b.cyl(x,.616,z,.044,.11,1.27,timber);
  b.cyl(x,.36,z,.681,.32,.32,'#723952',12);
  for(let j=0;j<6;j++){
   petalCrown(b,x+.447*sin(j),.53,z+.414*cos(j),.207,.251,j%2?'#fab7ce':'#eb7387',8)
  }
  petalCrown(b,x,1.23,z,.945,.387,x>0?'#e78683':'#d05987',12)
 }else if(id===4){
  for(let s of [-1,1])b.cyl(x+s*.75,.768,z,.057,.086,1.53,timber,7);
  b.bar(x-.867,1.43,z,x+.867,1.43,z,.084,timber);
  for(let j=0;j<11;j++){
   const u=x+(j-5)*.134;
   b.cyl(u,1.064+.071*cos(j),z,.066,.013,.731+.11*sin(j),'#d3b384',8);
   b.rock(u,1.34,z,.072,.111,.084,j%2?'#926143':'#784025',1)
  }
  for(let j=-1;j<=1;j++)b.cyl(x+j*.487,.205,z+.23,.186,.226,.399,'#965732',10)
 }else{
  b.box(x,.29,z,1.55,.555,.61,'#462431');
  for(let s of [-1,1])b.cyl(x+s*.68,.771,z,.049,.058,1.55,'#781c1e',8);
  b.box(x,1.498,z,1.819,.121,.157,'#3a1c2c');
  for(let j=-2;j<=2;j++){
   const u=x+j*.249,v=1.025+.073*j*j;
   b.bar(u,1.52,z,u,v,z,.014,bronze);
   lantern(b,u,v,z,.97)
  }
 }
}
// Fluted octagonal roofs. Each hip sweeps upward and finishes in a pendant.
function crownRoof(b,x,y,z,r,h,color,n=8,trim='#d7af60'){
 for(let j=0;j<n;j++){
  const a=tau*j/n,span=tau/n;
  const pt=(u,v)=>{
   const m=r*(1-v*.93),U=sin(a)*(1-u)+sin(a+span)*u,V=cos(a)*(1-u)+cos(a+span)*u;
   return [x+U*m,y+h*(.29*v+.71*v*v+.36*(1-v)**3*(u*2-1)**6),z+V*m]
  };
  for(let k=0;k<10;k++){
   let u=k/10,U=u+.1;
   for(let i=0;i<5;i++){
    let v=i/5,V=v+.2;
    b.quad(pt(u,v),pt(U,v),pt(U,V),pt(u,V),color,k%2?.87:1.13);
    if(!k)b.bar(...pt(u,v),...pt(u,V),.044,trim)
   }
   b.bar(...pt(u,0),...pt(U,0),.054,trim)
  }
  const [X,Y,Z]=pt(0,0);
  b.cyl(X,Y-.117,Z,.014,.014,.236,trim,5);
  b.cyl(X,Y-.249,Z,.034,.068,.092,bronze,8);
  b.rock(X,Y-.322,Z,.024,.042,.024,'#c6311c',1)
 }
 b.cyl(x,y+h,z,.034,.126*r,.22,trim,12)
}
function drumHall(b,x,y,z,r,h,post,window,n=12){
 b.cyl(x,y+h*.49,z,r*.94,r*.94,h,'#382020',n);
 for(let j=0;j<n;j++){
  const a=j*tau/n,u=a+PI/n;
  const w=r*2*sin(PI/n),d=.96*r*cos(PI/n);
  const box=(q,v,t,W,H,C)=>b.box(x+sin(u)*t+cos(u)*q,y+v,z+cos(u)*t-sin(u)*q,W,H,.038,C,u);
  box(0,h*.548,d,w*.89,h*.59,window);
  for(let k=-2;k<=2;k++)box(k*w*.18,h*.535,d+.026,.024,h*.612,post);
  for(let k of [.29,.62,.804])box(0,h*k,d+.044,w,.029,post);
  b.cyl(x+r*sin(a),y+h*.49,z+r*cos(a),.064,.082,h,post,8);
  for(let k of [.13,.84,.92])b.cyl(x+r*sin(a),y+h*k,z+r*cos(a),.094,.092,.048,bronze,8)
 }
 b.cyl(x,y+h,z,r*1.18,r*1.05,.13,post,n)
}
function stupa(b,x,y,z,r,n){
 const pale='#ecd8ac',brass='#d79a3e';
 b.cyl(x,y+.103,z,r,r*1.081,.206,brass,16);
 b.cyl(x,y+.399*r,z,r*.84,r,.648*r,pale,24);
 b.rock(x,y+.764*r,z,.852*r,.795*r,.852*r,brass,5);
 petalCrown(b,x,y+.199*r,z,r*1.11,.626*r,'#edbd66');
 for(let v=0;v<n+2;v++){
  const q=.48-v*.035;
  b.cyl(x,y+(1.46+v*.131)*r,z,r*q,r*q*.64,.136*r,v%2?brass:pale,24)
 }
 const high=y+(1.74+n*.131)*r;
 b.cyl(x,high+.19*r,z,.009,.18*r,r*.45,brass,12);
 b.rock(x,high+.43*r,z,.088*r,.128*r,.088*r,pale,2)
}
function dharmaWheel(b,x,y,z,r,n,color){
 for(let k of [.25,.906,1])circlet(b,x,y,z,r*k,.032*r,color,64);
 for(let j=0;j<n;j++){
  const a=j*tau/n;
  const at=u=>[x+u*r*sin(a),y+u*r*cos(a),z];
  b.bar(...at(.09),...at(.98),.026*r,color);
  b.rock(...at(.72),r*.041,r*.12,r*.034,color,1,0,-a);
  b.box(...at(1.034),.069*r,.069*r,.051*r,color,0,-a+.785)
 }
}
function buddha(b){
 const metal='#e4a648',high='#ffce73',fold='#ba6c27',hair='#774423';
 for(let j=0;j<4;j++)b.cyl(0,.154+j*.281,0,2.72-.18*j,2.83-.18*j,.287,j%2?metal:'#b47d45',32);
 petalCrown(b,0,.85,0,2.59,.949,metal,24);
 petalCrown(b,0,1.15,0,2.31,.844,high,18);
 b.rock(0,1.908,0,2.126,.521,1.484,metal,6);
 b.rock(0,3.14,-.16,1.216,1.588,.885,metal,6);
 for(let s of [-1,1]){
  b.rock(s*1.12,2.137,.55,.932,.492,.823,metal,5,0,s*.12);
  plume(b,[[.74*s,3.984,-.19,.471],[1.267*s,3.521,.03,.43],[1.41*s,2.84,.42,.423],[s*.947,2.517,.89,.351],[s*.257,2.53,1.16,.194]],metal,16);
  b.rock(s*.242,2.55,1.17,.367,.128,.254,high,3);
  b.rock(s*.585,4.934,-.122,.144,.39,.191,metal,3);
  for(let j=0;j<2;j++){
   plume(b,[[s*.05,5.012+j*.13,.558,.014],[s*.229,4.98+j*.179,.544,.027],[s*.42,5.016+j*.13,.44,.004]],'#824824',8)
  }
 }
 for(let j=0;j<7;j++){
  let v=j*.12;
  plume(b,[[-1.04,4.1-v,-.04,.043],[-.76,3.75-v*.62,.51,.039],[-.23,3.25-v*.59,.78,.052],[.62,2.931-v*.55,.614,.054],[1.23,2.85-v*.37,.33,.02]],j%2?high:fold,8)
 }
 b.cyl(0,4.35,-.15,.429,.544,.6,metal,24);
 b.rock(0,5.03,-.139,.595,.823,.719,metal,9);
 for(let s of [-1,1]){
  b.rock(.586*s,4.83,-.074,.114,.324,.16,high,4);
  b.rock(.583*s,4.906,.053,.065,.168,.049,fold,3);
  for(let j=0;j<9;j++){
   const u=j*.061;
   plume(b,[[1.13*s,3.87-u*.47,.236,.063],[1.48*s,3.319-u*.41,.276,.056],[1.427*s,2.788-u*.415,.581,.056],[.83*s,2.588-u*.56,1.081,.028]],j%3?metal:fold,7)
  }
 }
 b.rock(0,5.21,.577,.049,.049,.038,high,3);
 b.rock(0,5.02,.548,.074,.227,.069,metal,4);
 b.rock(0,4.731,.544,.172,.048,.042,metal,3);
 b.rock(0,4.95,.563,.093,.154,.076,metal,4);
 b.rock(0,4.735,.583,.13,.014,.018,fold,3);
 b.rock(0,5.56,-.177,.659,.536,.739,hair,5);
 b.rock(0,6,-.178,.292,.256,.312,hair,4);
 for(let j=0;j<6;j++)for(let k=0;k<22;k++){
  const a=k*tau/22+.11*j,r=.633*Math.sqrt(1-((j-1)/5)**2);
  b.rock(sin(a)*r,5.44+j*.113-.19*(1-cos(a)),-.152+cos(a)*r,.113,.114,.116,'#97612b',1)
 }
 dharmaWheel(b,0,4.29,-1.18,2.48,40,'#efb34d');
 circlet(b,0,4.99,-.916,1.42,.092,high,72);
 circlet(b,0,4.99,-.916,1.28,.029,high,72)
}
function templeLot(b,i,r,group){
 if(i===3){
  buddha(b);
  spiritLight(group,0,5,-.78,6.81,'#ffb527',.75);
  for(let s of [-1,1])stupa(b,s*2.68,0,1.06,.589,4)
 }else if(i===4){
  stupa(b,0,0,0,1.46,5);
  for(let k=0;k<8;k++){let a=k*PI/4;stupa(b,1.87*sin(a),0,1.87*cos(a),.266,2)}
 }else if(i===1||i===2){
  drumHall(b,0,0,0,1.46,1.47,vermilion,'#ffaf54',8);
  crownRoof(b,0,1.48,0,2.5,1.07,'#b56d21');
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   b.cyl(1.07*sin(a),2.8,1.07*cos(a),.076,.095,1.52,crimson,10)
  }
  if(i===1){
   b.cyl(0,2.954,0,.461,.633,.976,'#9f773c',24);
   for(let j of [2.48,2.62,3.271,3.43])b.cyl(0,j,0,j<3?.66:.49,j<3?.69:.49,.081,bronze,24)
  }else petalCrown(b,0,2.37,0,.913,.832,'#f09987');
  crownRoof(b,0,3.55,0,1.86,1.04,'#be7e27');
  b.cyl(0,4.88,0,.014,.139,.628,bronze,16)
 }else if(i===6){
  for(let s of [-1,1])for(let j of [0,1]){
   const x=s*(1.63-.827*j);
   b.cyl(x,1,0,.091,.12,2.11,vermilion);
   b.cyl(x,.197,0,.189,.227,.391,bronze);
   if(!j)eaves(b,x*.74,1.631,0,.837,.437,.689,'#ac6923')
  }
  b.box(0,1.735,0,3.62,.294,.24,vermilion);
  eaves(b,0,2.082,0,1.294,.634,.76,'#c48926');
  dharmaWheel(b,0,1.926,.169,.38,8,'#ffcf6a')
 }else{
  pavilion(b,0,0,-.52,1.711,1.17,1.04,'#bd7622');
  for(let s of [-1,1]){
   if(i===0)realmMarket(b,0,s*.849,.889);
   else stupa(b,s*1.34,0,.79,.499,3)
  }
  if(i===5)eaves(b,0,1.67,-.52,1.26,.667,.839,'#de9831')
 }
}

function jadeSpire(b,x,y,z,r,n){
 for(let k=0;k<n;k++){
  const w=r*(1-.132*k),h=(k===0?1.19:.883)*Math.min(1,r);
  drumHall(b,x,y,z,w*.61,h,'#e3ebd7','#308684',8);
  crownRoof(b,x,y+h,z,w,w*.43,k%2?'#3a978d':'#246c72',8,'#f7db96');
  y+=h+w*.266
 }
 b.cyl(x,y+.472,z,.022,.142,.97,bronze,8);
 for(let k=0;k<3;k++)b.rock(x,y+.42+.165*k,z,.172-.034*k,.051,.172-.034*k,'#f1d395',1)
}
function immortalLot(b,i,r,group,t){
 if(i===4){
  b.cyl(0,.3,0,.672,1.28,.6,'#45777b',12);
  for(let j=0;j<3;j++){
   let wheel=new Batch(),a=j*1.01;
   const size=1.93-.204*j;
   circlet(wheel,0,0,0,size,.082,j%2?'#347682':'#e6ac58',72);
   circlet(wheel,0,0,0,size-.124,.029,'#ffde96',72);
   for(let k=0;k<24;k++){
    let u=k*tau/24;
    wheel.box(size*sin(u),size*cos(u),0,.087,.22,.087,bronze,0,-u);
    if(k%6===0)wheel.rock(size*sin(u),size*cos(u),0,.151,.156,.147,'#7affe2',2)
   }
   const part=cityMesh(wheel,group);part.position.y=2.59;
   part.rotation.set(.27+j*.62,a,0);
   t.motion.push(time=>{if(part.parent)part.rotation.z=time*.116*(j===1?-1:1)})
  }
  b.rock(0,2.59,0,.73,.73,.73,'#80f7eb',6);
  spiritLight(group,0,2.6,.63,4,'#5fffee')
 }else if(i===1){
  b.cyl(0,.085,0,2.03,2.18,.17,'#245057',32);
  for(let j=0;j<80;j++){
   const pt=a=>[1.46*sin(a),.178,1.46*cos(a)];
   b.tri([0,.178,0],pt(j*tau/80),pt((j+1)*tau/80),j<40?'#20434b':'#e3ede1')
  }
  for(let s of [-1,1]){
   b.cyl(0,.188,s*.73,.731,.731,.022,s>0?'#20434b':'#e3ede1',40);
   b.cyl(0,.209,s*.73,.172,.172,.026,s<0?'#20434b':'#e3ede1',20)
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   for(let k=0;k<3;k++){
    let d=1.62+k*.13;
    for(let s of [-1,1]){
     const split=(j>>k)&1?.181:.144;
     b.box(d*sin(a)+s*split*cos(a),.19,d*cos(a)-s*split*sin(a),.292,.038,.076,'#f7d197',a)
    }
   }
   b.cyl(2.14*sin(a),.52,2.14*cos(a),.065,.115,1.09,'#f3edcd',8);
   b.rock(2.14*sin(a),1.12,2.14*cos(a),.089,.24,.089,'#53d8ca',1)
  }
 }else if(i===2){
  for(let s of [-1,1])jadeSpire(b,s*1.09,0,-.5,.934,1);
  b.rock(0,.81,.47,.826,.839,.826,'#53817c',4);
  for(let j of [.43,1.32,1.53])b.cyl(0,j,.47,.734,.64,.093,bronze,20);
  for(let s of [-1,1])circlet(b,s*.794,1.216,.44,.245,.046,bronze);
  b.cyl(0,1.682,.47,.065,.692,.348,'#496e65',20)
 }else{
  jadeSpire(b,0,0,-.13,r*.87,i===3?3:i===6?2:1);
  for(let s of [-1,1]){
   const x=s*r*.67;
   if(i===0)realmMarket(b,1,s*.94,1.159);
   else{
    b.cyl(x,1.04,.74,.081,.194,2.12,'#d3eadb',10);
    for(let j=0;j<5;j++)b.cyl(x,1.79+j*.109,.74,.25-j*.037,.196-j*.028,.09,bronze,10);
    b.rock(x,2.422,.74,.096,.267,.096,'#4fdacf',2)
   }
  }
 }
}
function capHouse(b,x,y,z,r,k){
 const c=['#ab456b','#704489','#327579'][k],trim=['#ffb59d','#bd92df','#87dcc5'][k];
 drumHall(b,x,y,z,r*.65,.886*r,'#6a3544','#ffa353',10);
 for(let j=0;j<36;j++){
  const at=(u,v)=>{
   const a=u*tau/36,q=v*PI/2,w=r*(1+.07*sin(6*a))*cos(q);
   return [x+w*sin(a),y+r*(.82+.742*sin(q)**1.57+.08*sin(a*6+.68)*cos(q)+v*.13),z+w*cos(a)]
  };
  for(let l=0;l<7;l++){
   const q=l/7,Q=q+1/7;
   b.quad(at(j,q),at(j+1,q),at(j+1,Q),at(j,Q),c,.68+.4*Q+(j%6)*.069);
   if(j%6===1)b.bar(...at(j,q),...at(j,Q),.026,trim)
  }
  b.bar(...at(j,0),...at(j+1,0),.051,trim);
  if(j%6===1){
   const [X,Y,Z]=at(j,0);
   lantern(b,X,Y-.19,Z,.914*r)
  }
  if(j%3===2)b.rock(...at(j,.231),.062*r,.054*r,.061*r,trim,1)
 }
 b.cyl(x,y+1.778*r,z,.027,.126*r,.323*r,bronze);
 b.rock(x,y+1.99*r,z,.083*r,.137*r,.083*r,trim,2)
}
function spiritTree(b,group){
 const sprays=[];
 const bark=(v,k)=>k<.3?'#522939':k<.69?'#774040':'#532639';
 for(let i=0;i<13;i++){
  const a=i*2.4,l=2.43+rand()*1.65;
  const root=(d,h,q,w)=>[d*sin(a+q),h,d*cos(a+q),w];
  plume(b,[root(3.68,-.69,0,.13),root(2.5,.31,.15,.38),root(.71,1.68,.5,.61),root(.423,3.39,1.19,.628),root(1.6,4.78,1.25,.45),root(l,5.71+rand()*1.44,.45,.053)],bark,11,1,5);
  const X=l*sin(a+.45),Z=l*cos(a+.45),H=6.6+.74*sin(a*4);
  for(let j=0;j<9;j++){
   const u=j*2.4,h=H+rand()*.914,d=.66+rand();
   const x=X+sin(u)*d,z=Z+cos(u)*d;
   plume(b,[[X*.68,H-1.25,Z*.68,.144],[X,H-.42,Z,.102],[x,h,z,.022]],'#683148',6);
   sprays.push([x,h,z]);
   if(j%3===1){
    const n=8+Math.floor(rand()*14);
    for(let k=0;k<n;k++)b.rock(x+.078*sin(k),h-.15*k,z,.113,.18,.142,k<n*.5?'#bd4380':'#f293c5',0);
    if(j===4){b.bar(x,h,z,x,h-n*.15-.52,z,.019,bronze);lantern(b,x,h-n*.15-.62,z,1.19)}
   }
  }
 }
 const [branches,flowers]=plantForm(3,0);
 branches.material.dispose();branches.geometry.dispose();
 const crown=new T.InstancedMesh(flowers.geometry,flowers.material,sprays.length),pose=new T.Object3D();
 sprays.forEach(([x,y,z],i)=>{
  pose.position.set(x,y-1.55,z);pose.scale.set(2.68,2.15+rand()*.58,2.71);pose.rotation.y=rand()*tau;
  pose.updateMatrix();
  crown.setMatrixAt(i,pose.matrix);crown.setColorAt(i,c3(choose(['#ff689d','#ee609e','#ffddd9','#ffafc7'])))
 });
 crown.castShadow=crown.receiveShadow=true;group.add(crown);
 capHouse(b,0,1.06,1.28,1.65,0);
 for(let s of [-1,1])capHouse(b,s*1.66,2.29,.14,1.13,1);
 for(let k=0;k<54;k++){
  const p=k*.142,r=1.77;
  b.box(r*sin(p),.89+.063*k,r*cos(p),.283,.109,.699,'#915641',p)
 }
 spiritLight(group,0,3.9,1.51,4.21,'#f2459e')
}
function spiritLot(b,i,r,group){
 if(i===3)spiritTree(b,group);
 else if(i===4){
  // Two offset arcs form a solid crescent, leaving the middle genuinely open.
  for(let j=0;j<56;j++){
   const at=(k,d,z)=>{
    const a=(k/56-.5)*4.92,l=1.792-d*.73*sin(PI*k/56);
    return [l*-cos(a)+.64,2.61+l*sin(a),z]
   };
   for(let s of [-.164,.164])b.quad(at(j,0,s),at(j,1,s),at(j+1,1,s),at(j+1,0,s),'#ffdf92');
   for(let d of [0,1])b.quad(at(j,d,-.164),at(j,d,.164),at(j+1,d,.164),at(j+1,d,-.164),bronze)
  }
  petalCrown(b,0,0,0,2.34,1.41,'#dd6794');
  b.rock(.61,2.63,.014,.504,.508,.51,'#ffd6ef',4);
  spiritLight(group,.61,2.63,.39,3.4,'#ff93ec')
 }else if(i===1){
  petalCrown(b,0,.01,0,r,1.17,'#d75c77',14);
  drumHall(b,0,.49,0,1.194,1.347,'#78506c','#ffd480');
  crownRoof(b,0,1.85,0,2.1,1.08,'#6f3564',6,'#ffb187')
 }else{
  capHouse(b,0,0,-.4,i===6?1.5:1.28,i%3);
  for(let s of [-1,1]){
   if(i===0)realmMarket(b,3,s*1.093,1.15);
   else capHouse(b,s*r*.565,0,.61,.637,i===2?2:0)
  }
  if(i===6)capHouse(b,0,2.24,-.4,.91,1)
 }
}

function horn(b,x,y,z,s,h){
 const at=(d,v,q,w)=>[x+s*d*h,y+v*h,z+q*h,w*h];
 plume(b,[at(0,0,0,.125),at(.113,.27,-.064,.103),at(.145,.57,-.09,.081),at(.035,.86,.059,.049),at(-.148,1.01,.16,.004)],(u,k)=>u<.27?'#604334':u<.31?'#db903a':k<.48?'#d5b681':'#f0d29e',12,1,5)
}
function hideLodge(b,x,y,z,r,c){
 const n=20;
 for(let k=0;k<n;k++){
  const point=(j,w,v)=>[x+r*w*sin(j*tau/n),y+r*v,z+r*w*cos(j*tau/n)];
  if(k>0&&k<n-1)b.quad(point(k,1,0),point(k+1,1,0),point(k+1,.78,.724),point(k,.78,.724),c,k%2?.79:1);
  b.quad(point(k,1.04,.695),point(k+1,1.04,.695),point(k+1,.28,1.176),point(k,.28,1.176),k%2?'#743625':c);
  b.tri(point(k,.94,.78),point(k+1,.94,.78),point(k+.5,1.03,.65),k%2?'#edc782':'#382923');
  if(k%2===0){
   b.bar(...point(k,1.03,0),...point(k,.78,.743),.066,timber);
   b.bar(...point(k,1.11,.657),...point(k,.13,1.37),.057,'#503021')
  }
  for(let v of [.154,.59])b.bar(...point(k,1.02-v*.32,v),...point(k+1,1.02-v*.32,v),.049,'#5f3225')
 }
 b.cyl(x,y+r*1.212,z,.164*r,.286*r,r*.13,'#432623',12);
 for(let s of [-1,1])horn(b,x+s*r*.53,y,z+.73*r,s,r*.84)
}
function wildLot(b,i,r,group){
 if(i===3){
  hideLodge(b,0,0,-.62,2.67,'#b5632d');
  // A long aurochs skull, with paired horn cores and a deep, open lodge doorway.
  const bone='#e6cca0',shade='#92704b',cavity='#271e19';
  b.box(0,1.246,1.79,1.94,2.49,.16,'#281912');
  for(let s of [-1,1]){
   horn(b,2.29*s,0,.44,s,4.82);
   b.bar(1.04*s,0,1.92,.93*s,3.33,1.63,.216,'#674021');
   for(let j=0;j<6;j++)b.cyl(1.02*s,.25+j*.311,1.933,.163,.174,.064,bronze,9);
   plume(b,[[s*.521,3.921,1.724,.33],[s*1.284,3.89,1.68,.261],[s*1.767,4.31,1.523,.207],[s*1.733,5.16,1.38,.113],[s*1.54,5.73,1.85,.005]],(t,k)=>t<.24?'#c89c62':t<.32?bronze:t>.87?'#4c3427':bone,16,1,5);
   plume(b,[[s*.08,3.37,2.05,.226],[s*.72,3.65,1.981,.194],[s*.721,3.33,2.067,.13],[s*.26,2.94,2.272,.068]],bone,13,.95,4);
   b.rock(s*.531,3.42,2.144,.21,.282,.102,cavity,3,0,-s*.47);
   b.rock(s*.114,2.49,2.576,.055,.195,.074,cavity,3,0,s*.11);
   for(let j=0;j<7;j++){
    let x=s*(1.038+.183*j),v=2.88-.36*cos(j*.83),z=1.869-j*.087;
    b.bar(x,v,z,x,3.61,z,.022,bronze);
    b.cyl(x,v,z,.049,.084,.243,j%2?'#e48a46':'#598678',8);
    b.cyl(x,v-.374,z,.092,.009,.516,bone,9)
   }
   brazier(b,s*1.719,0,1.677,.94)
  }
  plume(b,[[0,4.341,1.64,.25],[0,4.12,1.684,.628],[0,3.8,1.77,.783],[0,3.5,1.94,.533],[0,3.05,2.232,.311],[0,2.65,2.39,.264],[0,2.25,2.5,.178]],(t,k)=>k>.3&&k<.68?shade:bone,18,.703,4);
  for(let k=0;k<6;k++)b.box(0,3.99-k*.166,2.244+k*.059,.113,.113,.021,k%2?'#774031':bronze,0,PI/4)
 }else if(i===1){
  for(let j=0;j<4;j++){
   let r=2.19+.246*j;
   for(let k=0;k<36;k++){
    if(k%9===0||k%9===8)continue;
    const a=k*tau/36;
    b.box(r*sin(a),.075+.092*j,r*cos(a),.169*r,.145+.171*j,.302,k%2?'#a16642':'#73432e',a)
   }
  }
  b.cyl(0,.021,0,2.08,2.11,.04,'#d4a26e',48);
  for(let k=0;k<14;k++){
   const a=k*tau/14;
   b.tri([0,.049,0],[1.44*sin(a),.049,1.44*cos(a)],[.716*sin(a+.393),.049,.716*cos(a+.393)],'#793522')
  }
  for(let s of [-1,1])brazier(b,s*1.991,.32,-1.73,.77)
 }else if(i===4){
  const statue=wildUnit('rank45',true);
  statue.scale.setScalar(3.27);statue.rotation.y=-.56;statue.position.y=.79;group.add(statue);
  b.cyl(0,.41,0,1.7,2.1,.81,'#86492b',10);
  for(let s of [-1,1])horn(b,s*1.61,0,-.47,s,3.86)
 }else if(i===6){
  for(let s of [-1,1])for(let q of [-1,1]){
   b.bar(1.33*s,0,1.33*q,.744*s,3.16,.744*q,.186,'#5f3326');
   horn(b,.81*s,1.787,.81*q,s,1.53)
  }
  for(let k=0;k<19;k++)b.box(0,1.78,-1.39+k*.154,2.92,.197,.152,'#813f24');
  hideLodge(b,0,1.87,0,1.09,'#b57239')
 }else{
  hideLodge(b,0,0,-.34,r*.77,i===2?'#e2b87f':'#bd6126');
  for(let s of [-1,1]){
   if(i===0)realmMarket(b,4,s*1.043,1.38);
   else if(i===5)hideLodge(b,s*1.26,.009,.989,.669,'#ce8635');
   else brazier(b,s*1.64,0,1.09,.94)
  }
 }
}
function brazier(b,x,y,z,s){
 b.cyl(x,y+.323*s,z,.274*s,.403*s,.66*s,'#43313a',8);
 b.cyl(x,y+.761*s,z,.517*s,.237*s,.237*s,'#a16738',10);
 b.cyl(x,y+.867*s,z,.548*s,.548*s,.093*s,bronze);
 for(let j=0;j<9;j++){
  const a=j*2.4,d=j*.04*s;
  const X=x+d*sin(a),Z=z+d*cos(a);
  plume(b,[[X,y+.87*s,Z,s*.102],[X+.041,y+1.13*s,Z,.14*s],[X-.112,y+(1.91-j*.093)*s,Z+.041,.004]],u=>u<.48?'#ffb537':'#ff4010',6,1,2)
 }
}
function ghostSpire(b,x,y,z,r,n){
 for(let j=0;j<n;j++){
  const w=r*(1-j*.087),h=j?.714:1.071;
  drumHall(b,x,y,z,w*.58,h,'#372333','#ff541d',6);
  crownRoof(b,x,y+h,z,w,.658,'#2a2031',6,'#9e5340');y+=h+.302
 }
 b.cyl(x,y+.712,z,.012,.319,1.417,'#3e2631',8);
 for(let k=0;k<5;k++)b.cyl(x,y+.398+k*.171,z,.29-.046*k,.34-.046*k,.089,bronze)
}
function netherLot(b,i,r,group,t){
 if(i===4){
  // Six separate paths around a revolving wheel of judgement.
  const gate=new Batch();
  dharmaWheel(gate,0,0,0,2.48,6,'#f0762c');
  for(let k=0;k<48;k++){
   const a=k*tau/48;
   gate.box(2.2*sin(a),2.2*cos(a),0,.241,.42,.281,k%8?'#813424':'#fda13f',0,-a);
   gate.box(2.2*sin(a),2.2*cos(a),.153,.041,.248,.045,'#ff8421',0,-a)
  }
  for(let k=0;k<6;k++){
   const a=(k+.5)*tau/6,x=1.31*sin(a),y=1.31*cos(a);
   circlet(gate,x,y,0,.479,.052,bronze,20);
   gate.box(x,y,0,.417,.417,.245,'#ff611d',0,.785)
  }
  const wheel=cityMesh(gate,group);wheel.position.y=3.08;
  t.motion.push(time=>wheel.rotation.z=time*.087);
  b.rock(0,3.08,0,.626,.628,.52,'#ff7913',4);
  spiritLight(group,0,3.08,.61,4.94,'#ff4211');
  for(let s of [-1,1]){
   b.cyl(s*1.97,.812,0,.16,.61,1.77,'#322736',8);
   brazier(b,s*1.61,0,1.27,.84)
  }
 }else if(i===3){
  b.box(0,.44,0,5.67,.886,3.64,'#352636');
  for(let j=0;j<8;j++)b.box(0,.061+.11*j,2.84-j*.16,2.56,.111+.22*j,.182,'#685057');
  for(let k=0;k<3;k++){
   let y=.86+k*1.385,w=3.46-k*.57;
   b.box(0,y+.634,0,w*1.52,1.3,w*.84,'#291c2b');
   for(let j=-5;j<=5;j++){
    const x=w*.132*j;
    b.box(x,y+.679,w*.429,.191,.83,.088,'#fd5522');
    for(let k=0;k<4;k++)b.box(x,y+.357+k*.203,w*.453,.21,.029,.044,'#392123');
    b.box(x,y+.679,w*.45,.034,.824,.053,'#4f2227')
   }
   for(let s of [-1,1]){
    b.cyl(w*.79*s,y+.77,w*.45,.137,.158,1.55,'#771b19');
    lantern(b,w*.856*s,y+.96,w*.523,1.32)
   }
   eaves(b,0,y+1.3,0,w,1.06,w*.646,'#241f31')
  }
  for(let s of [-1,1]){
   b.cyl(s*2.68,2.97,.68,.061,.424,5.737,'#372734',7);
   brazier(b,s*2.51,.38,1.687,1.041);
   spiritLight(group,s*2.51,1.686,1.69,2.28,'#ff4418')
  }
 }else if(i===1||i===5){
  for(let s of [-1,1]){
   const x=s*r*.61;
   b.cyl(x,1.41,0,.297,.36,2.84,'#402534',8);
   b.cyl(x,3.151,0,.022,.332,.796,'#a76a3c',8);
   for(let j=0;j<6;j++)b.cyl(x,2.42-j*.414,0,.404,.397,.061,bronze,8);
   brazier(b,x,0,1.15,.736)
  }
  b.box(0,2.17,0,3.79,.373,.367,'#8f2823');
  eaves(b,0,2.41,0,r*.98,.81,1.03,'#2b2432');
  for(let j=-4;j<=4;j++)lantern(b,j*.262,1.967-.37*cos(j*.312),0,.89);
  if(i===1)b.cyl(0,.13,.41,1.216,1.32,.267,'#853329',16)
 }else if(i===0){
  ghostSpire(b,0,0,-.89,1.66,1);
  for(let s of [-1,1])realmMarket(b,5,1.016*s,1.018)
 }else{
  ghostSpire(b,0,0,-.224,1.78,i===6?2:3);
  for(let s of [-1,1])brazier(b,1.221*s,0,.977,.637)
 }
}
