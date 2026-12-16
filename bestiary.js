'use strict';
// A tapered loft along a curved spine. Each control is [x,y,z,radius].
// A transported cross-section keeps the colour bands continuous on tight bends.
function plume(b,controls,paint,n=9,flat=1,steps=3,up=[1,0,0]){
 const line=new T.CatmullRomCurve3(controls.map(p=>vec(...p))),N=(controls.length-1)*steps;
 const points=line.getPoints(N),basis=vec(...up);
 let last;
 for(let i=0;i<=N;i++){
  const t=i/N,p=points[i],v=points[Math.min(N,i+1)].clone().sub(points[Math.max(i-1,0)]).normalize();
  if(Math.abs(basis.dot(v))>.999)basis.set(0,1,0);
  let cross=v.clone().cross(basis).normalize();
  basis.crossVectors(cross,v).normalize();
  const j=Math.min(controls.length-2,Math.floor(i/steps)),a=i/steps-j;
  let w=controls[j][3]*(1-a)+controls[j+1][3]*a,ring=[];
  for(let k=0;k<n;k++){
   let angle=tau*k/n;
   ring.push(p.clone().addScaledVector(basis,w*cos(angle)).addScaledVector(cross,w*flat*sin(angle)).toArray())
  }
  if(last)for(let k=0;k<n;k++){
   const next=(k+1)%n,c=typeof paint==='function'?paint(t,k/n):paint;
   b.quad(last[k],last[next],ring[next],ring[k],c,.92+.079*cos(k*2.4))
  }
  last=ring
 }
}
function pearlEye(b,x,y,z,s,size=1,hue='#ffb638'){
 const o=(dx,dy,dz,a,c,d,col)=>b.rock(s*(x+size*dx),y+dy*size,z+size*dz,a*size,c*size,d*size,col,2,s*.61,s*.28);
 o(0,0,0,.042,.023,.023,'#211b1b');
 o(.004,.001,.009,.025,.017,.02,hue);
 o(.011,.001,.021,.007,.014,.009,'#191519');
 o(.014,.01,.027,.005,.004,.006,'#fffadc')
}
function stagCrown(b,x,y,z,s,w=1){
 const branch=(p,r)=>plume(b,p.map(([a,h,d,l])=>[s*(x+w*a),y+w*h,z+w*d,w*l]),r,9,1,3);
 const ivory=(t,k)=>t>.83?'#f0d291':k<.38?'#ae6631':'#c7954a';
 branch([[0,0,0,.048],[.042,.149,-.087,.032],[.105,.275,-.201,.028],[.167,.326,-.343,.016],[.18,.465,-.439,.001]],ivory);
 branch([[.047,.145,-.083,.027],[.018,.235,-.048,.019],[.027,.358,-.055,.001]],ivory);
 branch([[.099,.264,-.192,.023],[.087,.341,-.179,.015],[.108,.442,-.211,.001]],ivory);
 branch([[.162,.324,-.34,.017],[.214,.381,-.327,.009],[.262,.412,-.359,.001]],ivory)
}
function featherWing(s,red){
 const p=new Batch(),wing=new T.Group();
 const colors=red?['#5c161e','#8a1921','#cc3922','#e45d18','#fbb341']:['#123135','#125050','#24736a','#3aa18a','#dfaf57'];
 // Curled flight feathers. The inner vanes catch warm light.
 for(let layer=0;layer<3;layer++)for(let j=0;j<15;j++){
  const t=j/14,u=1-layer*.242,x=.08+.58*t,y=.11+.42*sin(t*1.59),z=.12-.11*t;
  const reach=.72*u*(1-.28*t),end=x+(.112+.448*t)*u;
  let path=[[s*.04,.01,.09,.018],[s*x*.68,y*.82,z+.045*layer,.067],
   [s*(x+(end-x)*.45),y-.031+layer*.047,z-reach*.35+layer*.051,.091-layer*.009],
   [s*end,y+.03+.23*t-layer*.019,z-reach+.055*layer,.002]];
  plume(p,path,(q,k)=>q>.935||k===0&&q>.58?colors[4]:colors[layer+(q>.56?1:0)],8,.28,3,[s*.74,.68,0])
 }
 plume(p,[[0,0,.084,.094],[s*.351,.374,.193,.114],[s*.623,.566,.076,.058],[s*.853,.688,-.16,.002]],colors[3],12);
 for(let j=0;j<16;j++){
  let t=j/16;
  p.rock(s*(.117+t*.52),.101+.469*t,.243-.071*t*t,.051,.081,.023,j%3?colors[3]:colors[4],1,0,-s*.86)
 }
 // Small coverts overlap the roots of the broad flight feathers.
 for(let row=0;row<3;row++)for(let j=0;j<13;j++){
  const t=(j+row*.32)/14,u=.13+t*.545,h=.13+t*.436-row*.046,z=.246-t*.06;
  plume(p,[[s*(u-.037),h+.035,z-.021,.015],[s*u,h,z+.012,.038],
   [s*(u+.071),h-.051,z,.039],[s*(u+.132),h-.08,z-.06,.001]],
   (v,k)=>v>.76?colors[4]:colors[1+(j+row)%3],7,.48,2,[s*.65,.71,0])
 }
 wing.add(p.mesh(surface('hide')));return wing
}
function imperialFace(b,y,z,dragon){
 const base=dragon?'#205a54':'#65281c',jade=dragon?'#308779':'#ac5123',gold='#cb893b',bone='#efcc84',ink='#291513';
 const q=(x,h,d,w)=>[x,y+h,z+d,w];
 plume(b,[q(0,-.07,-.212,.062),q(0,.021,-.114,.168),q(0,0,.015,.184),q(0,-.037,.122,.124),q(0,-.017,.274,.105),q(0,-.02,.305,.012)],(t,k)=>k>.53?base:jade,22,.87);
 plume(b,[q(0,-.074,.028,.122),q(0,-.117,.154,.117),q(0,-.099,.263,.104),q(0,-.082,.285,.019)],(t,k)=>k<.51?ink:bone,15,.35);
 for(let s of [-1,1]){
  pearlEye(b,.125,y+.029,z+.124,s,1.21);
  b.rock(s*.066,y+.019,z+.271,.041,.034,.047,gold,2);
  b.rock(s*.071,y+.031,z+.307,.017,.01,.012,ink,2);
  if(dragon)stagCrown(b,.097,y+.109,z-.079,s,.91);
  else{
   plume(b,[q(s*.085,.033,-.083,.068),q(s*.195,.136,-.152,.061),q(s*.247,.219,-.223,.002)],gold,11,.53);
   for(let j=0;j<13;j++){
    let u=j/13;
    plume(b,[q(s*.119,.096-.42*u,-.114-.147*u,.05),q(s*(.17+.05*sin(j)),.113-.42*u,-.264-.145*u,.061),q(s*.19,.191-.4*u,-.453-.03*cos(j),.002)],j%2?'#bb4021':'#ef8320',8)
   }
  }
  for(let j=0;j<3;j++)plume(b,[q(s*.033,.051+j*.008,.164,.014),q(s*.136,.086+j*.016,.083,.027),q(s*.233,.099+j*.041,-.015,.015),q(s*.274,.17+j*.04,-.129,.001)],j?gold:bone,8);
  for(let j=0;j<4;j++)plume(b,[q(s*.152,.019-j*.027,.073,.049),q(s*.204,.017-j*.047,.011,.04),q(s*.241,.045-j*.077,-.179,.001)],j%2?gold:bone,8);
  plume(b,[q(s*.073,-.013,.256,.009),q(s*.26,-.039,.354,.009),q(s*.416,.052,.277,.006),q(s*.49,.14,.341,.003),q(s*.461,.141,.386,.001)],bone,7,1,5);
  for(let j=0;j<3;j++)plume(b,[q(s*.08,-.052,.159+.039*j,.015),q(s*.084,-.11,.171+.039*j,.001)],'#f5edd1',8)
 }
 for(let j=-3;j<=3;j++)plume(b,[q(j*.016,-.111,.218,.026),q(j*.026,-.201,.179,.026),q(j*.044,-.314+.025*cos(j),.259,.001)],j%2?bone:gold,8);
 if(!dragon)plume(b,[q(0,.11,.032,.061),q(0,.24,.035,.042),q(0,.374,-.016,.028),q(0,.55,-.147,.002)],(t,k)=>k<.34?'#e9c481':'#cb8332',14);
 b.rock(0,y+.147,z+.031,.045,.044,.053,'#df5324',2)
}
function skySpirit(k){
 const red=k===4,root=new T.Group(),torso=new T.Group(),b=new Batch(),wings=[],tail=new T.Group();
 const hip=.81;
 torso.position.y=hip;root.add(torso);torso.add(tail);
 if(red){
  const gold='#feb932',umber='#68152a',red='#b52b1b';
  plume(b,[[0,.661,-.511,.028],[0,.726,-.238,.151],[0,.818,.019,.214],[0,.856,.21,.158],[0,1.057,.308,.093],[0,1.246,.284,.109],[0,1.312,.341,.083],[0,1.283,.409,.038]],(t,k)=>k>.55?red:'#e35320',20,1.19);
  b.rock(0,1.288,.359,.12,.124,.145,red,3);
  plume(b,[[0,1.268,.44,.071],[0,1.269,.541,.043],[0,1.205,.599,.003]],gold,13,1.04);
  for(let j=0;j<8;j++)for(let i=-4;i<=4;i++){
   const a=i*.234,h=1.19-j*.044,z=.301-j*.008,r=.105+j*.006;
   const x=sin(a)*r;
   plume(b,[[x,h,z+cos(a)*r,.021],[x*1.12,h-.034,z+cos(a)*(r+.038),.034],[x*1.26,h-.083,z+cos(a)*(r+.058),.001]],
    (v,k)=>v>.78?'#e69529':j%2?'#bb3518':'#dd5220',7,.49,2)
  }
  for(let s of [-1,1]){
   pearlEye(b,.078,1.311,.451,s,.641);
   plume(b,[[s*.014,1.341,.482,.012],[s*.084,1.348,.441,.015],[s*.155,1.379,.351,.015],[s*.195,1.448,.169,.001]],gold,7);
   for(let j=0;j<6;j++){
    let x=s*(.038+j*.013);
    plume(b,[[x*.5,1.354,.386,.017],[x,1.444,.269,.038],[x*1.45,1.433+.019*j,.116,.021],[x*1.67,1.532+.023*j,.013,.001]],j%2?gold:'#db401c',9,.59)
   }
   plume(b,[[s*.093,.742,.032,.067],[s*.123,.582,.102,.038],[s*.147,.533,-.046,.024],[s*.141,.387,.063,.02]],gold,9);
   for(let t=-1;t<2;t++)plume(b,[[s*.141,.387,.063,.021],[s*.14+t*.044,.378,.137,.012],[s*.14+t*.047,.323,.165,.001]],umber,8);
   for(let j=0;j<10;j++)plume(b,[[s*.075,1.238-j*.032,.33,.036],[s*.164,1.108-j*.018,.214,.035],[s*.193,.974-j*.02,.147,.001]],j%3?red:gold,7)
  }
  const fan=new Batch();
  for(let j=-6;j<=6;j++){
   let t=j/6,h=.239*t*t;
   let end=-1.071+.324*t*t;
   plume(fan,[[0,0,-.19,.046],[t*.309,-.047,-.49,.085],[t*.483,-.323+h,-.773,.078],[t*.68,-.379+h,end,.054],[t*.742,-.218+h,end-.136,.003]],(v,r)=>v>.89||r===0?gold:j%3?red:'#ef641c',9,.46,4);
   fan.rock(.68*t,-.365+h,end,.038,.025,.059,j%2?gold:'#264f51',1)
  }
  tail.add(fan.mesh())
 }else{
  // Looped, tapered body with belly plates, lateral scales and a continuous dorsal crest.
  const knots=[[-.56,.45,-.812,.003],[-.351,.237,-.701,.061],[.258,.198,-.572,.099],[.417,.478,-.281,.134],[.193,.597,-.165,.164],[-.187,.622,-.333,.178],[-.212,.912,-.408,.177],[.026,1.189,-.197,.156],[0,1.361,.147,.125],[0,1.353,.365,.139]];
  plume(b,knots,(t,k)=>k>.56&&k<.933?(Math.floor(t*56)%2?'#b08345':'#d09c56'):k<.2?'#215355':'#217369',24,1,6);
  const line=new T.CatmullRomCurve3(knots.map(p=>vec(...p)));
  for(let i=1;i<47;i++){
   let t=i/48,p=line.getPoint(t),w=.105+.076*sin(t*PI),r=i<10?i*.1:1;
   plume(b,[[p.x,p.y+w*r*.53,p.z,.036*r],[p.x-.022,p.y+w*r*1.16,p.z-.067,.049*r],[p.x-.008,p.y+w*r*1.64,p.z-.153,.001]],i%3?'#c17936':'#e7b554',7,.56,2);
   for(let s of [-1,1])for(let j=-2;j<=2;j++){
    let h=j*.382;
    b.rock(p.x+s*cos(h)*w*r*.96,p.y+sin(h)*w*r,p.z,.034*r,.042*r,.055*r,(j+i)%3?'#377d71':'#5b9b83',1,.32*s,-.42*s)
   }
  }
  imperialFace(b,1.384,.413,true);
  for(let s of [-1,1])for(let j of [0,1]){
   let y=.463+j*.547,z=-.22+j*.365;
   plume(b,[[.04*s,y+.06,z-.19,.084],[.267*s,y-.114,z-.126,.063],[.28*s,y-.209,z+.109,.039],[.32*s,y-.26,z+.198,.045]],'#286e64',11);
   for(let k=-1;k<2;k++)plume(b,[[.316*s,y-.25,z+.178,.023],[(.324+.054*k)*s,y-.267,z+.249,.016],[(.327+.074*k)*s,y-.339,z+.272,.001]],'#f1cd8e',8)
  }
 }
 const body=b.mesh(surface('hide'));body.position.y=-hip;torso.add(body);
 for(let s of [-1,1]){
  const wing=featherWing(s,red);wing.position.set(s*.083,red?.03:.211,red?-.061:-.314);torso.add(wing);wings.push(wing)
 }
 root.rig={beast:true,torso,tail,legs:[],hip,fly:(phase,w)=>{wings.forEach((m,j)=>m.rotation.z=(j?1:-1)*.448*sin(phase)*w)},hover:true};
 return root
}
// A common equine body for the commanders' mounts and the sacred qilin.
function courser(b,hip,q,coat='#553326',cloth='#983426'){
 const c=q?'#bc6432':coat,shade=q?'#9c421b':'#29201e',mane=q?'#a13916':'#211918',gold='#cd9442';
 contours(b,[[-.726,hip+.103,.017,.039,shade,c],[-.642,hip+.11,.176,.229,shade,c],[-.49,hip+.119,.254,.293,c,c],[-.25,hip+.09,.239,.266,c,c],[.081,hip+.078,.247,.304,c,c],[.293,hip+.13,.265,.329,c,c],[.427,hip+.133,.191,.258,c,shade],[.499,hip+.126,.036,.106,c,shade]]);
 plume(b,[[0,hip+.097,.215,.209],[0,hip+.347,.325,.195],[0,hip+.572,.425,.141],[0,hip+.702,.497,.105]],c,21,1.25);
 const y=hip+.693;
 if(q)imperialFace(b,y,.568,false);
 else{
  plume(b,[[0,y+.048,.414,.033],[0,y,.505,.141],[0,y-.066,.626,.123],[0,y-.207,.751,.089],[0,y-.266,.811,.075],[0,y-.292,.827,.008]],(t,k)=>t>.736?'#42312b':c,19,1.18);
  for(let s of [-1,1]){
   pearlEye(b,.111,y-.041,.637,s,.62,'#935329');
   b.rock(s*.051,y-.233,.863,.023,.012,.013,'#201715',1);
   plume(b,[[s*.065,y+.086,.467,.053],[s*.091,y+.176,.483,.037],[s*.109,y+.254,.496,.002]],c,10,.74);
   b.bar(.118*s,y+.018,.592,.084*s,y-.224,.791,.025,shade);
   b.bar(.091*s,y-.202,.739,.006*s,y-.145,.804,.024,gold);
   plume(b,[[.081*s,y-.229,.77,.014],[.154*s,y-.198,.519,.012],[.171*s,y-.173,.31,.011],[.108*s,y-.036,.095,.011]],shade,7);
   for(let j=0;j<12;j++){
    const z=-.539+j*.068;
    b.rock(s*.236,hip+.11,z,.041,.223,.063,cloth,1,0,-s*.05);
    b.rock(s*.238,hip-.05,z,.043,.076,.058,gold,1);
    b.rock(s*.239,hip-.04,z,.045,.066,.058,cloth,1)
   }
  }
  b.rock(0,hip+.334,-.093,.258,.094,.313,shade,3)
 }
 for(let j=0;j<30;j++){
  let t=j/30,s=j%2?1:-1,h=y+.121-t*.45,z=.448-.269*t;
  plume(b,[[0,h,z,.048],[s*.056,h+.026,z-.109,.046],[s*(.133+.036*cos(j*2)),h-.183,z-.177,.001]],q?(j%3?mane:gold):mane,7,.75,2)
 }
 if(q)for(let s of [-1,1]){
  for(let j=0;j<11;j++)for(let i=0;i<6;i++){
   let a=i*.303-.305,z=-.49+j*.078+(i%2)*.039,color=(i+j)%4?'#ce7938':'#ffbd51';
   const x=s*.244*cos(a),h=hip+.12+.277*sin(a);
   plume(b,[[x,h,z+.056,.029],[x*1.032,h,z+.026,.056],[x*1.052,h,z-.036,.044],[x*1.091,h-.016,z-.099,.001]],
    (t,k)=>t>.76?'#f3b54f':color,8,.41,2,[-sin(a)*s,cos(a),0])
  }
  for(let i=0;i<8;i++){
   let z=.3-.106*i;
   plume(b,[[0,hip+.302,z,.051],[.054*s,hip+.448,z-.074,.05],[.03*s,hip+.57+.04*cos(i),z-.163,.003]],i%2?gold:mane,8)
  }
 }
}
function ride(id){
 const root=new T.Group(),b=new Batch(),hip=.825,trim=silk[id],coat=['#794027','#9e907e','#5b3423','#352434','#452a24','#27252a'][id];
 courser(b,hip,false,coat,trim);
 for(let s of [-1,1])for(let back of [true,false]){
  const x=.161*s,z=(back?-.453:.316)+s*.059;
  plume(b,[[x,.999,z,.133],[x,.76,z,.124],[x,.581,z+(back?.091:-.012),.092],[x,.377,z+(back?-.075:.012),.052],[x,.158,z,.036],[x,.075,z+.033,.052]],(t,k)=>t>.734?'#2a201d':coat,14,1.29);
  b.rock(x,.049,z+.054,.064,.057,.093,'#211c19',2);
  b.cyl(x,.169,z,.043,.048,.035,'#c78931',13)
 }
 for(let j=-6;j<=6;j++)plume(b,[[0,1.123,-.583,.067],[j*.011,.984,-.758,.052],[j*.015,.591,-.834,.044],[j*.025,.299+.034*sin(j),-.971,.003]],j%2?'#21181a':'#342622',7);
 root.add(b.mesh());
 const rider=traveler(id);
 for(let leg of rider.rig.legs){
  leg.thigh.rotation.z=.519*leg.s;
  leg.thigh.rotation.x=-.98;
  leg.thigh.position.x=.141*leg.s;
  leg.shin.position.set(.333*leg.s,.695,.31);
  leg.shin.rotation.x=.251;leg.foot.position.set(.333*leg.s,.335,.221);
 }
 for(let arm of rider.rig.arms){arm.upper.rotation.x=-.3;arm.lower.rotation.x=-1.08}
 rider.position.set(0,.389,-.111);
 root.add(rider);return polish(root)
}
function forestCat(b,hip,bear){
 const fur=bear?'#382d2b':'#b96623',pale=bear?'#8e694a':'#f0dec0',dark='#211c1b',w=bear?1.27:1;
 contours(b,[[-.696,hip+.087,.021,.029,fur,fur],[-.571,hip+.109,.203*w,.206*w,fur,fur],[-.397,hip+.084,.233*w,.266*w,fur,pale],[-.148,hip+.087,.224*w,.211*w,fur,pale],[.141,hip+.075,.254*w,.261*w,fur,pale],[.313,hip+.131,.253*w,.29*w,fur,pale],[.474,hip+.133,.202*w,.202*w,fur,pale],[.535,hip+.123,.013,.094,fur,pale]]);
 const y=hip+.27;
 b.rock(0,y,.423,.228*w,.212*w,.226*w,fur,4);
 b.rock(0,y-.109,.648,.116,.065,.095,pale,3);
 for(let s of [-1,1]){
  b.rock(s*.157*w,y+.157*w,.344,.074,.079,.041,fur,3,s*.49);
  b.rock(s*.163*w,y+.163*w,.378,.052,.051,.017,dark,2,s*.49);
  b.rock(s*.109*w,y+.058*w,bear?.673:.601,.079,.026,.031,bear?fur:pale,2,s*.35,.297*s);
  pearlEye(b,.103*w,y+.022,bear?.681:.636,s,1.01);
  b.rock(s*.059,y-.073,bear?.711:.669,.074,.056,.078,pale,3);
  for(let j=0;j<6;j++)plume(b,[[s*.08,y-.077+.011*j,.697,.0025],[s*.151,y-.064+.017*j,.74,.002],[s*.244,y-.099+.022*j,.73,.001]],pale,5,1,2);
  if(!bear){
   for(let j=0;j<10;j++){
    let z=.324-j*.099,X=.24-.032*sin(j*1.04),t=.04*cos(j*4),d=.02*sin(j*5);
    plume(b,[[0,hip+.316+d,z,.023],[s*X*.65,hip+.275,z+.03,.031],[s*X,hip+.17,z,.026],[s*X,hip+.071+t,z-.033,.017],[s*.184,hip-.013+t,z+.014,.001]],dark,8,.59,3,[0,0,1])
   }
   for(let j=0;j<5;j++){
    let h=y+.116-.054*j;
    plume(b,[[s*.211,h,.398,.026],[s*.206,h-.031,.489,.024],[s*.155,h-.069,.587,.001]],dark,7);
    b.rock(s*(.191+.007*j),h-.082,.494,.043,.086,.048,j<2?fur:pale,2,0,s*.53)
   }
   for(let j=0;j<3;j++)b.rock(s*.06,y+.074+j*.037,.603-.015*j,.063,.012,.014,dark,1,.35*s,s*.27)
  }
 }
 b.rock(0,y-.027,bear?.772:.717,.057,.031,.04,dark,2);
 b.rock(0,y-.108,bear?.755:.724,.074,.009,.013,dark,2);
 if(bear)for(let s of [-1,1])plume(b,[[0,hip+.01,.502,.034],[s*.15,hip+.086,.47,.051],[s*.299,hip+.176,.305,.013]],'#e3c99c',8)
}
function wildRhino(b,y){
 const iron='#515956',hide='#5a564f',brass='#b78e52';
 contours(b,[[-.751,y+.1,.02,.03,hide,hide],[-.601,y+.14,.293,.262,iron,hide],[-.291,y+.117,.353,.34,iron,hide],[.163,y+.127,.385,.394,iron,hide],[.344,y+.158,.363,.389,iron,hide],[.486,y+.101,.245,.255,iron,hide]]);
 plume(b,[[0,y+.121,.294,.277],[0,y+.095,.529,.231],[0,y-.061,.764,.169],[0,y-.063,.892,.123],[0,y-.052,.92,.03]],hide,20,1.13);
 for(let s of [-1,1]){
  pearlEye(b,.184,y+.083,.651,s,.849);
  plume(b,[[s*.166,y+.235,.492,.07],[s*.263,y+.369,.45,.053],[s*.296,y+.408,.413,.002]],hide,9);
  b.rock(s*.097,y-.052,.878,.029,.013,.022,'#28231f',2)
 }
 for(let i=0;i<2;i++){
  let z=.798-i*.167,h=y+.057+i*.121;
  plume(b,[[0,h,z,.111-i*.021],[0,h+.17-i*.049,z,.067-i*.013],[0,h+.312-i*.099,z+.071,.032],[0,h+.48-i*.219,z+.173,.001]],'#d3b384',16)
 }
 for(let i=0;i<6;i++){
  const z=.305-i*.155,r=i<3?.38:.337;
  for(let j=-5;j<=5;j++){
   let t=j*.327;
   b.box(r*sin(t),y+.163+r*cos(t),z,.129,.039,.148,j%2?'#394443':iron,0,-t);
   b.box(r*sin(t),y+.163+r*cos(t),z+.071,.131,.054,.011,brass,0,-t);
   b.rock((r+.026)*sin(t),y+.163+(r+.026)*cos(t),z,.015,.015,.015,brass,1)
  }
 }
}

// Demons of the marsh. Limb meshes share the existing support and swing timing.
function marshDemon(b,k,y){
 const spider=k===3,ink='#241826',moss='#596932',mint='#95b45d',gold='#cb8a35',ruby='#db4035';
 if(spider){
  contours(b,[[-.789,y+.176,.02,.02,ink,ink],[-.63,y+.161,.239,.271,ink,ink],[-.409,y+.157,.368,.334,'#4c2434',ink],[-.221,y+.101,.322,.279,ink,ink],[-.041,y+.031,.147,.154,ink,ink],[.212,y+.051,.258,.195,'#513544',ink],[.422,y+.053,.177,.139,'#58313c',ink],[.469,y+.037,.041,.05,ink,ink]]);
  for(let s of [-1,1]){
   for(let i=0;i<4;i++){
    const a=i*.303,x=s*(.045+.044*i),z=.461-.126*a*a;
    b.rock(x,y+.083+.03*a,z,.052-.008*i,.054-.008*i,.032,ruby,2);
    b.rock(x,y+.1+.033*a,z+.028,.011,.009,.009,'#fff0ab',1);
    plume(b,[[s*.04,y+.478,-.461,.028],[s*.213,y+.396,-.482+.038*i,.047],[s*.327,y+.24,-.528+.073*i,.004]],i%2?ruby:gold,7)
   }
   plume(b,[[s*.092,y+.006,.37,.066],[s*.141,y-.044,.514,.057],[s*.118,y-.135,.578,.031],[s*.058,y-.192,.571,.002]],(t,k)=>t>.65?'#f1d698':ink,10);
   plume(b,[[s*.178,y-.008,.25,.048],[s*.295,y+.053,.432,.038],[s*.27,y-.096,.599,.022],[s*.175,y-.097,.686,.001]],ink,8)
  }
  for(let i=0;i<7;i++)b.rock(0,y+.486-.014*(i-3)**2,-.631+.064*i,.042,.034,.06,i%2?gold:ruby,1)
 }else{
  b.rock(0,y+.009,-.073,.427,.332,.521,moss,4);
  b.rock(0,y-.024,.287,.403,.271,.308,'#c5be79',3);
  b.rock(0,y+.143,.242,.401,.193,.365,moss,4);
  for(let s of [-1,1]){
   b.rock(s*.217,y+.284,.352,.135,.129,.137,moss,3);
   b.rock(s*.218,y+.297,.422,.108,.105,.095,gold,3);
   b.rock(s*.219,y+.311,.499,.083,.024,.041,'#21191b',2);
   b.rock(s*.231,y+.337,.525,.018,.015,.012,'#f7f3df',1);
   b.rock(s*.063,y+.196,.593,.016,.009,.011,'#33281c',1);
   for(let i=0;i<5;i++)for(let j=0;j<6;j++){
    let a=.27*i,t=j*.363-1.22;
    b.rock(s*.429*sin(a)*cos(t),y+.33*cos(a)*cos(t),-.073+.529*sin(t),.027,.03,.038,(i+j)%3?mint:gold,1)
   }
   for(let j=0;j<14;j++)b.rock(s*.362*cos(j*.098),y+.024-.248*sin(j*.098),.347+.251*sin(j*.098),.039,.038,.039,j%3?'#873f26':gold,1)
  }
  plume(b,[[-.38,y+.102,.304,.012],[-.29,y+.069,.505,.012],[0,y+.086,.607,.01],[.29,y+.069,.505,.012],[.38,y+.102,.304,.012]],ink,7,1,5,[0,1,0])
 }
}
function nineHeads(b,y){
 const ink='#153e40',jade='#367469',gold='#b89559';
 for(let i=0;i<9;i++){
  let s=i%2?1:-1,j=Math.ceil(i/2),a=s*j*.332,h=y+1.019-.031*j*j-.103*(j%2),x=.796*sin(a),z=.29-.108*j;
  const c=j%2?ink:jade;
  plume(b,[[0,y-.086,-.238,.137],[x*.52,y+.183,-.111,.106],[x*1.02,h-.208,z-.166,.063],[x,h,z,.079],[x,h-.021,z+.204,.053],[x,h-.031,z+.226,.006]],(t,k)=>k<.6||k>.905?c:(Math.floor(t*25)%2?'#8c7f52':'#c0ae6f'),14,1.19,6);
  for(let d of [-1,1]){
   b.rock(x+d*.056,h+.021,z+.114,.015,.011,.013,'#ffb323',2);
   plume(b,[[x+d*.037,h+.046,z+.065,.025],[x+d*.063,h+.073,z+.024,.018],[x+d*.083,h+.138,z-.062,.001]],gold,8);
   plume(b,[[x+d*.031,h-.051,z+.161,.013],[x+d*.038,h-.11,z+.179,.001]],'#fff6d2',6)
  }
  plume(b,[[x,h-.056,z+.02,.054],[x,h-.1,z+.123,.063],[x,h-.082,z+.194,.012]],'#682031',9,.46)
 }
 for(let i=0;i<3;i++){
  const pts=[];
  for(let j=0;j<=18;j++){
   const a=PI+j*tau/17;
   pts.push([(.603-.117*i)*sin(a),.131+i*.144+.045*sin(3*a+i),(.5-i*.11)*cos(a),.116])
  }
  plume(b,pts,(t,k)=>k>.22&&k<.32?gold:i%2?jade:ink,11,1,2)
 }
}
const stillFigures=matchMedia('(prefers-reduced-motion: reduce)');
function idlePose(model,t){
 if(stillFigures.matches)return;
 const r=model.rig,u=sin(t*2.17);
 r.torso.position.y=(r.hip||.92)+(r.hover?.064:.009)*u;
 r.torso.rotation.x=r.hover?.057*sin(t*1.91):.014*u;
 if(r.hover)r.fly(t*3.43,.627);
 if(r.tail)r.tail.rotation.y=.24*sin(t*2.41);
 if(r.arms)for(let a of r.arms)a.upper.rotation.x=-.056+a.s*.033*u
}

// Rank-specific silhouettes and embroidery on top of the jointed garment.
function courtDress(model,b,f,k,color){
 const gold='#d99e4b',edge='#f9d58a',dark='#261c22',jade='#48aa95',wine='#941e19',white='#f6e8cf';
 const robe=f<2||f===3||f===5&&k>=4||f===2&&k===6;
 const cord=(points,col,w=.009)=>plume(b,points.map(p=>[...p,w]),col,6,1,2);
 if(robe){
  const fabric=[k===3?'#a7341a':'#df771b',k>3?'#337c82':'#bed1c0',dark,k===5?'#ab3655':'#493b68','#314c42','#4d2434'][f];
  for(let s of [-1,1]){
   const rows=18;
   const hem=(j,i)=>{
    let t=j/rows,u=i/14,a=.55+u*1.84+.32*t;
    let width=.197+.208*t*t+.018*sin(i*2.4)*t;
    return [s*width*sin(a),1.091-t*(.718+.112*sin(u*PI))+.019*sin(i*2)*t,width*cos(a)-.113*t*t]
   };
   for(let j=0;j<rows;j++)for(let i=0;i<14;i++){
    let col=j===17||i===0?gold:j===15&&i%2?edge:fabric;
    b.quad(hem(j,i),hem(j+1,i),hem(j+1,i+1),hem(j,i+1),col,.79+.2*cos(i*2.39))
   }
   for(let j=0;j<7;j++){
    let x=s*(.081+.017*j),y=.965-.07*j;
    b.rock(x,y,.18+j*.006,.015,.018,.009,j%3?gold:jade,1);
    if(j===6)for(let i=-3;i<=3;i++)cord([[x,y,.185],[x+i*.009,y-.132,.21],[x+.011*i,y-.221,.198]],fabric,.006)
   }
  }
 }
 if(f===0){
  if(k>=3)for(let j=0;j<9;j++)for(let s of [-1,1]){
   let a=j*.34;
   plume(b,[[s*.055,1.006,-.1,.031],[s*.236*sin(a),1.38+.018*j,.156*cos(a),.055],[s*.271*sin(a),1.511+.016*j,.17*cos(a),.001]],j%2?gold:'#bc5825',7)
  }
  for(let i=0;i<19;i++){
   let t=i/18,x=-.182+.352*t,y=1.39-.337*t;
   b.rock(x,y,.203-.043*(x/.182)**2,.018,.018,.016,i%5?'#613520':edge,1)
  }
 }
 if(f===1||f===5&&k>=4){
  const c=f===5?'#a8312b':'#476c75';
  for(let s of [-1,1]){
   cord([[s*.12,1.45,.091],[s*.22,1.302,-.044],[s*.309,1.306,-.24],[s*.443,1.23,-.319],[s*.509,.85,-.467]],c,.022);
   for(let j=0;j<2;j++){
    let x=s*(.104+j*.044);
    const P=(i,u)=>[x+u+.035*s*sin(i*.52),1.114-.043*i,.172+.011*i];
    for(let i=0;i<12;i++){
     b.quad(P(i,-.026),P(i+1,-.026),P(i+1,.026),P(i,.026),i===10?gold:c);
     if(i>0&&i<8)b.bar(...P(i,-.015),...P(i+.51,.009),.006,edge)
    }
   }
  }
 }
 if(f===3&&k===5){
  for(let j=-4;j<=4;j++){
   let a=j*.327,x=sin(a),h=cos(a),z=-.452-.191*h;
   const path=[[.009*j,.82,-.141,.069],[.394*x,.69+.179*h,-.406,.112],[.823*x,.843+.321*h,z,.143],[1.029*x,1.045+.468*h,z-.131,.145],[1.071*x,1.273+.473*h,z-.102,.093],[.95*x+.113*cos(j),1.466+.483*h,z+.072,.001]];
   plume(b,path,(t,k)=>t>.754?(k<.3?'#db8275':'#a93752'):k<.39?'#d7ad9d':'#f4dfca',17,1,5);
   for(let v=-1;v<2;v++)plume(b,[[1.02*x,1.046+.463*h,z-.072,.037],[1.019*x+.058*v,1.234+.492*h,z-.039,.061],[1.159*x+.055*v,1.321+.49*h,z+.059,.001]],v?'#e0988f':'#f2cbb5',8)
  }
  for(let s of [-1,1]){
   plume(b,[[s*.066,1.683,.038,.052],[s*.123,1.809,-.01,.045],[s*.174,1.943,-.059,.003]],(t,k)=>k<.51?'#fff1d8':'#95303c',12,.67);
   cord([[s*.102,1.593,.013],[s*.13,1.527,.062],[s*.148,1.437,.13]],gold,.006);
   b.rock(.148*s,1.431,.132,.013,.036,.013,'#d44537',2)
  }
 }
 if(f===3&&k===2){
  // A divided porcelain mask with long locks and a veil.
  for(let s of [-1,1]){
   b.rock(.039*s,1.588,.076,.061,.087,.042,s===1?'#ece2d1':'#664049',3,.43*s);
   b.rock(.041*s,1.603,.121,.027,.006,.005,'#812721',1,.226*s,s*.31);
   for(let i=0;i<7;i++)plume(b,[[s*.093,1.703,.041,.021],[s*(.11+i*.009),1.493,.012*i,.032],[s*(.154+i*.02),1.269,.014*i,.021],[s*(.214+i*.024),.955+.114*cos(i),-.066,.001]],i%2?'#20151e':'#362335',9)
  }
 }
 if(f===2){
  if(k===1||k===4){
   const hue=k===1?'#211e29':'#244355';
   tailor(b,[[1.518,.077,.071,0,.043],[1.551,.091,.098,0,.029],[1.58,.089,.104,0,.023],[1.59,.088,.098,0,.017]],[hue,hue,'#4c4540'],.019,32);
   for(let s of [-1,1])for(let j=0;j<3;j++){
    plume(b,[[s*.046,1.465,-.1,.031],[s*.16,1.38,-.296,.042],[s*(.29+j*.04),1.39-.119*j,-.596,.034],[s*(.371+j*.03),1.57-.24*j,-.71,.002]],j===1?wine:hue,9,.37,4)
   }
  }
  if(k===3){
   const arc=new Batch();
   plume(arc,[[0,-.869,.221,.004],[0,-.711,.342,.029],[0,-.439,.227,.025],[0,-.232,.079,.018],[0,.015,.202,.026],[0,.276,.359,.022],[0,.413,.183,.004]],'#924c25',12);
   arc.bar(0,-.869,.221,0,.413,.183,.006,edge);
   model.rig.arms[1].lower.add(arc.mesh())
  }
  if(k===5)for(let s of [-1,1]){
   plume(b,[[s*.047,1.822,-.036,.019],[s*.094,2.107,-.103,.034],[s*.138,2.203,-.443,.03],[s*.185,2.09,-.776,.024],[s*.188,1.802,-.951,.001]],(t,k)=>k<.17?gold:t>.59?'#aa261e':'#402129',9,.44,6);
   for(let j=0;j<5;j++)b.rock(s*(.22+.032*j),1.413+.019*j,-.061,.067,.119,.128,j%2?gold:'#75301c',2,0,-.914*s)
  }
 }
 if(f===5&&(k===2||k===3)){
  const horse=k===3;
  for(let s of [-1,1]){
   b.rock(s*.078,1.623,.068,.061,.063,.084,'#533630',2);
   pearlEye(b,.096,1.62,.134,s,.606,'#f76632');
   plume(b,[[s*.082,1.685,0,.041],[s*.122,1.762,-.041,.034],[s*.15,1.901,-.021,.001]],horse?'#513829':'#ad8356',9)
  }
  if(horse)plume(b,[[0,1.741,-.011,.08],[0,1.659,.047,.111],[0,1.606,.161,.08],[0,1.552,.227,.04]],'#795341',15)
 }
}
