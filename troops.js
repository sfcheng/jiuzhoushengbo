'use strict';
// Ceremonial dress and rank insignia on articulated human figures.
const rankColors=[
 ['#b06b24','#8e3b17','#b38331','#be5d20','#c98f31','#e8c692','#eed998'],
 ['#527f77','#bbcabb','#887142','#6d959e','#425768','#80a79c','#c2ddd2'],
 ['#6e3626','#402334','#454347','#5b3728','#344454','#5c2622','#42251d'],
 ['#56445b','#627541','#8e5473','#442940','#57392b','#a47da1','#47716c'],
 ['#58574c','#874c26','#ad642b','#545955','#ad3b12','#b4532a','#296061'],
 ['#485064','#4a3150','#463438','#372e43','#7a7986','#532a3a','#2f263f']
];
function circlet(b,x,y,z,r,w,col,n=40){
 for(let i=0;i<n;i++){
  let p=j=>[x+r*sin(j*tau/n),y+r*cos(j*tau/n),z];b.bar(...p(i),...p(i+1),w,col)
 }
}
function dressRank(group,id,k){
 const {torso,arms}=group.rig,b=new Batch(),color=rankColors[id][k],trim=k<2?'#c29f65':'#e6bd6c',shade='#40291f',jade=colors[id];
 const heavy=(k===2||k===5)&&(id===2||id===5||k===2&&id<2),high=k>=4&&id!==3;
 // Overlapping lamellae on a contoured breastplate and skirt.
 if(heavy||id===5||id===2&&k===0){
  for(let row=0;row<8;row++)for(let j=-5;j<=5;j++){
   let a=j*.237,skirt=row>4,y=skirt?.958-(row-5)*.096:1.358-row*.062;
   let w=skirt?.204+.014*(row-5):.227-.011*row,x=sin(a)*w,z=cos(a)*(skirt?.189:.145)+.023;
   b.box(x,y,z,.054,skirt?.119:.076,.018,(j+row)%2?'#4d4541':color,a);
   b.box(x,y-.029,z+.009,.056,.009,.012,trim,a);
   if(row%2===0)b.rock(x,y+.014,z+.013,.005,.005,.006,trim)
  }
  for(let s of [-1,1])b.bar(0,1.153,.189,s*.181,1.36,.115,.019,trim)
 }else{
  for(let s of [-1,1])for(let j=0;j<10;j++){
   let x=s*(.082+.009*j),y=.973-j*.049;
   b.box(x,y,.167+.006*j,.043,.059,.011,color,0,s*.18);
   b.rock(x,y,.18+.006*j,.009,.013,.006,trim)
  }
 }
 if(k===0&&(id===1||id===2)||id===2&&k===3){
  b.cyl(0,1.779,-.019,.089,.302,.168,'#916135',36);
  for(let j=0;j<34;j++){
   let a=j*tau/34;b.bar(.089*cos(a),1.865,.089*sin(a)-.019,.303*cos(a),1.696,.303*sin(a)-.019,.006,'#d7ae6a')
  }
  b.cyl(0,1.695,-.019,.307,.311,.016,'#67452e',36);
  for(let s of [-1,1])b.bar(s*.16,1.695,.053,s*.045,1.51,.082,.008,shade)
 }else if(heavy||id===5&&k<4){
  b.rock(0,1.708,-.032,.134,.134,.15,color,3);
  for(let j=0;j<3;j++)b.cyl(0,1.678+j*.032,-.02,.137-j*.003,.142-j*.003,.014,trim,24);
  for(let s of [-1,1]){
   b.box(.116*s,1.609,-.01,.041,.17,.137,color,.21*s);
   for(let j=0;j<3;j++)b.box(.135*s,1.557+j*.042,.002,.018,.009,.131,trim,.21*s)
  }
  for(let j=-4;j<=4;j++)b.rock(.014*j,1.899,-.062,.022,.147,.029,silk[id],2,.32*j,.08*j)
 }else if(k===1){
  for(let j=0;j<12;j++){
   let a=tau*j/12;b.rock(.128*sin(a),1.455-.131*cos(a),.192*cos(a),.022,.026,.023,j%3?trim:jade,1)
  }
 }
 if(id===5&&k===4){
  b.cyl(0,1.876,-.01,.073,.124,.479,'#ddd4bd',12);
  b.box(0,1.919,.1,.046,.208,.021,'#634030')
 }
 if(id===5&&(k===2||k===3))for(let s of [-1,1]){
  b.rock(0,1.55,.119,.079,.069,k===3?.148:.092,'#694c3d',2);
  b.rock(.049*s,1.555,k===3?.249:.185,.018,.012,.018,shade,1);
  if(k===2)tailor(b,[[1.73,.061,.054,.083*s],[1.777,.048,.039,.184*s],[1.877,.031,.023,.249*s],[1.987,.002,.002,.222*s]],'#bca578')
 }
 if(high||id===1&&k===1){
  for(let j=-3;j<=3;j++){
   let h=.185-.017*Math.abs(j);
   b.rock(j*.033,1.756,.068,.022,h*.58,.027,j%2?trim:color,2,0,-j*.153)
  }
  b.rock(0,1.719,.101,.031,.049,.02,jade,2)
 }
 if(k>=5&&id!==3&&id!==2||id===0&&k>=3){
  circlet(b,0,1.612,-.196,.34,.015,trim);
  circlet(b,0,1.612,-.196,.378,.009,trim);
  for(let j=0;j<24;j++){
   let a=tau*j/24;b.rock(.365*sin(a),1.612+.365*cos(a),-.19,.017,j%3?.028:.075,.014,j%2?trim:jade,1,0,-a)
  }
 }
 if(id<2&&(k===6||id===0&&k===5))for(let j=0;j<12;j++){
  let a=j*tau/12;b.rock(.276*sin(a),.118,.276*cos(a),.101,.118,.167,j%2?trim:color,2,a)
 }
 courtDress(group,b,id,k,color);
 if(k===2&&id!==3&&id!==5){
  const arm=arms[0].lower,p=new Batch();
  p.rock(0,-.088,.128,.272,.333,.068,color,3);
  circlet(p,0,-.088,.175,.24,.023,trim);
  p.rock(0,-.088,.198,.079,.079,.041,trim,2);arm.add(p.mesh())
 }
 for(let {lower} of arms){
  let band=new Batch();
  for(let j=0;j<3;j++)band.cyl(0,-.053-j*.041,.018+j*.015,.075-j*.004,.073-j*.004,.014,j===1?color:trim,16);
  lower.add(band.mesh())
 }
 if(k===0||id===2&&(k===4||k===5)||id===1&&k===4){
  const wand=new Batch();
  wand.cyl(0,.018,0,.022,.021,1.736,shade,16);
  for(let j of [-1,1]){
   wand.cyl(0,.018+j*.829,0,.027,.027,.104,trim,16);
   for(let l=0;l<4;l++)wand.cyl(0,.018+j*(.611+l*.036),0,.024,.024,.012,l===2?trim:color,14)
  }
  if(id===0||id===1){circlet(wand,0,.926,0,.074,.013,trim);wand.rock(0,.926,0,.034,.052,.034,jade,2)}
  const staff=wand.mesh();staff.position.set(-.014,-.24,.083);staff.rotation.x=.695;staff.rotation.z=-.189;arms[1].lower.add(staff)
 }
 if(id===2&&k===1){
  let trimSet=new Batch();
  for(let j=-2;j<=2;j++){
   let h=j*.302;
   trimSet.rock(.228*sin(h),-.17+.238*cos(h),.146,.024,.099,.013,'#aabaca',2,0,-h);
   trimSet.rock(.132*sin(h),-.17+.137*cos(h),.146,.017,.052,.017,trim,2,0,-h)
  }
  arms[1].lower.add(trimSet.mesh())
 }else if(ranged(id,k)){
  const seal=new Batch();seal.rock(0,-.173,.133,.064,.064,.064,jade,3);
  circlet(seal,0,-.173,.133,.095,.009,trim,20);
  arms[1].lower.add(seal.mesh(new T.MeshBasicMaterial({vertexColors:true})))
 }
 for(let arm of arms){
  const raised=arm.s===1||k===2;
  arm.rest=raised?(k===2?-.64:ranged(id,k)?-.93:-.45):-.22;
  arm.lower.rotation.x=arm.rest;
  arm.upper.rotation.z=arm.s*.074
 }
 const clothes=b.mesh(surface('patina',{roughness:.58}));clothes.position.y=-.92;torso.add(clothes)
}
function beastBody(f,k){
 const b=new Batch(),group=new T.Group(),legs=[],torso=new T.Group();
 if(f===4&&(k===4||k===6))return skySpirit(k);
 const spider=f===3&&k===3,frog=f===3&&k===1,bear=f===3&&k===4,tiger=f===4&&k===2,rhino=f===4&&k===3,hydra=f===3&&k===6,qilin=f===4&&k===5;
 let fur=rankColors[f][k],pale=bear?'#9b8061':frog?'#c6c48d':'#d5c7a8',dark='#231e1b',trim='#bc873a';
 const hip=spider?.34:frog?.338:qilin?.713:rhino||bear?.638:.561,wide=rhino||bear?.37:spider?.307:.245;
 torso.position.y=hip;group.add(torso);
 if(k===0)wildHound(b,hip,f===3);
 else if(qilin)courser(b,hip,true);
 else if(rhino)wildRhino(b,hip);
 else if(tiger||bear)forestCat(b,hip,bear);
 else if(hydra)nineHeads(b,hip);
 else marshDemon(b,k,hip);
 if(k===0||bear)addCoat(b,k===0,hip,bear?.67:.75);
 let body=b.mesh(surface("hide"));body.position.y=-hip;torso.add(body);
 const tail=new T.Group();tail.position.set(0,.028,-.43);torso.add(tail);
 if(tiger||qilin||bear){
  const tassel=new Batch();
  plume(tassel,[[0,.146,-.085,.058],[.045,.034,-.337,.071],[.093,-.253,-.497,.051],[.228,-.317,-.651,.049],[.297,-.214,-.83,.003]],(t,k)=>tiger?(Math.floor(t*16)%2?'#262023':'#d58436'):bear?'#32251d':k<.27?trim:'#ab471c',13,1,6);
  tail.add(tassel.mesh())
 }else if(k===0){
  const brush=new Batch();
  for(let j=0;j<28;j++){
   let t=j/28,w=.084*(1-t*t)*(.64+.48*sin(t*PI));
   brush.rock(.043*sin(t*4),-.125*t-.168*t*t,-.63*t,w,w*1.16,.122*(1-t*.41),j>=24?pale:j%2?fur:'#514440',1)
  }
  tail.add(brush.mesh())
 }
 if(!hydra)for(let s of [-1,1])for(let z of spider?[-.589,-.192,.192,.589]:[-.335,.31]){
  const x=(spider?.694-Math.abs(z)*.271:frog?.37:wide*.72)*s,upper=new Batch(),lower=new Batch(),foot=new Batch(),a=(hip-.063)*.53,d=(hip-.063)*.47,r=spider?.035:rhino?.122:.076;
  if(spider){
   const X=-s*.065;
   plume(upper,[[-x*.748,.024,-z*.685,.057],[-x*.44,.216,-z*.284,.047],[X,.328,0,.044],[-X,.091,0,.034],[0,-a,0,.022]],(t,k)=>t>.477&&t<.575?'#bb6536':'#332131',9);
   lower.cyl(0,-d*.5,0,.024,.012,d,'#26161e',10);
   foot.rock(0,-.019,0,.014,.046,.023,dark,1)
  }else if(frog){
   upper.rock(-s*.046,-a*.43,0,.105,.127,.14,fur,2);
   lower.rock(0,-d*.5,0,.05,.102,.063,'#7b8a45',2);
   for(let j=-1;j<=1;j++)plume(foot,[[0,0,0,.026],[j*.048,-.037,.063,.021],[j*.092,-.049,.16,.009]],'#c6a33b',7)
  }else if(rhino){
   tailor(upper,[[-a-.069,.051,.059],[-a,.096,.119],[-a*.68,.112,.121],[-a*.27,.147,.174],[.038,.149,.18],[.134,.091,.129]],fur,.023);
   tailor(lower,[[-d,.115,.12],[-d+.046,.109,.106],[-d+.082,.091,.099],[-d*.38,.109,.116],[0,.098,.107],[.029,.071,.09]],[fur,'#ae8743',fur,fur,fur]);
   foot.rock(0,-.008,.014,.134,.063,.138,'#382e27',2);
   for(let j=-1;j<=1;j++)foot.rock(j*.068,-.026,.119-j*j*.022,.037,.032,.046,'#9f8868',1)
  }else{
   const back=z<0,thick=(bear?1.24:1)*(back?1.14:1),hue=k===0?(f===3?'#665879':'#6e6e69'):fur;
   const sock=k===0?'#b7b1a3':tiger?'#d2955b':fur;
   const joint=back?.051:-.019;
   tailor(upper,[[-a-.042,.012,.014,0,joint],[-a,.059,.066,0,joint],[-a*.72,.067*thick,.081*thick,0,joint*.74],[-a*.45,.09*thick,.115*thick,0,joint*.52],[-a*.19,.102*thick,.131*thick],[.054,.094*thick,.107*thick],[.126,.016,.027]],hue,.022);
   tailor(lower,[[-d-.02,.032,.034],[-d+.003,.047,.052],[-d*.83,.041,.046,0,-.011],[-d*.54,.044,.058,0,back?-.049:0],[-d*.38,.047,.056,0,back?-.029:0],[-.039,.056,.067,0,joint*.76],[0,.059,.066,0,joint],[.019,.035,.047,0,joint]],[sock,sock,sock,hue,hue,hue,hue],.014);
   if(k===0||bear){
    addCoat(upper,k===0,-a*.69,.46);
    addCoat(lower,k===0,-d*.44,.29)
   }
   if(qilin){
    for(let i=0;i<3;i++)lower.cyl(0,-d+.057+.027*i,-.017,.062,.058,.019,i%2?'#912d1b':'#cc9c5b',15);
    for(let j of [-1,1])tailor(foot,[[-.062,.036,.091,j*.031,.021],[-.039,.039,.087,j*.031,.021],[.027,.021,.041,j*.021,0]],['#44302b','#a8793e'],0,14);
   }else{
   foot.rock(0,-.012,.026,.067,.049,.089,sock,3);
   for(let j=0;j<4;j++){
    let X=(j-1.5)*.034,Z=.092-X*X*6;
    foot.rock(X,-.032,Z,.023,.03,.044,sock,2);
    foot.rock(X,-.042,Z+.035,.009,.014,.024,dark,1)
   }
  }
  }
  let leg={x,z,s,thigh:upper.mesh(),shin:lower.mesh(),foot:foot.mesh()};
  leg.thigh.position.set(x,hip,z);leg.shin.position.set(x,hip-a,z);leg.foot.position.set(x,.063,z);
  legs.push(leg);group.add(leg.thigh,leg.shin,leg.foot)
 }
 group.rig={legs,torso,hip,beast:true,tail};
 return group
}
function troop(f,k){
 let animal=f===4&&k!==1||f===3&&![2,5].includes(k);
 let model=animal?beastBody(f,k):traveler(f,true,k);
 model.rig.flying=fly(f,k);
 if(f===4&&k===1){
  const b=new Batch();b.rock(0,.69,.055,.149,.169,.146,'#99532d',3);
  for(let s of [-1,1]){b.rock(.143*s,.697,.014,.051,.071,.041,'#c77a4c',2);b.rock(.047*s,.724,.194,.023,.012,.015,'#251e1d',2)}
  b.rock(0,.657,.172,.073,.059,.05,'#c7986a',2);for(let s of [-1,1]){
   b.rock(.065*s,.749,.17,.068,.045,.03,'#c18a59',3,0,s*.31);
   b.rock(.059*s,.714,.201,.02,.014,.009,'#281b12',2);
   b.rock(.061*s,.742,.203,.053,.011,.011,'#493321',2,0,.26*s);
   b.rock(.022*s,.675,.221,.013,.009,.007,'#38241a',2);
   b.rock(.14*s,.689,.067,.032,.051,.023,'#a86843',2);
   for(let j=0;j<6;j++)b.rock((.103+.006*j)*s,.662+.016*j,.104,.021,.065,.033,'#63391f',2,0,.48*s)
  }
  b.rock(0,.631,.217,.042,.004,.008,'#452617',2);
  b.cyl(0,.779,.034,.158,.158,.021,'#c29241',30);
  for(let s of [-1,1]){
   for(let j=0;j<16;j++){
    let h=.712-.01*j,x=.106+j*.001;
    plume(b,[[s*x,h,.141,.021],[s*(x+.029),h-.033,.113,.024],[s*(x+.073),h-.071,.082-j*.004,.001]],j%3?'#633113':'#af6938',7,.56,2)
   }
   plume(b,[[s*.011,.788,.178,.012],[s*.094,.834,.126,.011],[s*.162,.865,.01,.009],[s*.207,.824,-.104,.001]],'#f2bc5a',8)
  }
  plume(b,[[0,.134,-.105,.042],[-.184,-.193,-.431,.04],[-.338,-.331,-.664,.035],[-.386,.02,-.864,.031],[-.343,.222,-.779,.023],[-.317,.161,-.685,.002]],'#794221',11,1,5);
  b.rock(0,.791,.181,.027,.031,.017,'#53ab8f',2);
  model.rig.torso.add(b.mesh())
 }
 return polish(model)
}
// A snout, chest and haunches built as cross-sections along the spine.
// Each row contains the position, oval radii and local crest colour.
function contours(b,sections,n=28){
 let prev;
 for(let [z,y,w,h,back,belly] of sections){
  const ring=[];
  for(let i=0;i<n;i++){let a=tau*i/n;ring.push([w*sin(a),y+h*cos(a),z])}
  if(prev)for(let i=0;i<n;i++){
   let j=(i+1)%n,t=cos(tau*(i+.5)/n);
   b.quad(prev[i],ring[i],ring[j],prev[j],t<-.47?belly:back,.83+.15*t+.075*sin(i*4.64))
  }
  prev=ring
 }
}
function wildHound(b,hip,demon){
 const c=demon?'#665879':'#686b68',p=demon?'#bbb4c6':'#c3bcb1',d=demon?'#362a48':'#393939',chest='#99958c';
 contours(b,[[-.672,hip+.13,.005,.008,d,p],[-.591,hip+.128,.157,.17,c,p],[-.426,hip+.076,.22,.247,c,p],[-.246,hip+.115,.179,.172,c,chest],[-.072,hip+.088,.196,.205,c,chest],[.185,hip+.061,.238,.288,c,p],[.315,hip+.081,.227,.29,c,p],[.43,hip+.117,.174,.252,c,p],[.515,hip+.175,.069,.133,chest,p],[.534,hip+.197,.006,.008,p,p]]);
 tailor(b,[[hip+.013,.197,.196,0,.291],[hip+.192,.247,.219,0,.275],[hip+.338,.159,.171,0,.389],[hip+.402,.096,.12,0,.436]],[chest,c,c],.049,36);
 const y=hip+.383;
 contours(b,[[.19,y-.07,.022,.039,d,p],[.265,y-.033,.151,.144,c,p],[.362,y,.19,.179,c,p],[.459,y+.005,.171,.174,c,p],[.541,y-.014,.145,.125,c,p],[.571,y-.029,.103,.096,chest,p],[.682,y-.047,.084,.079,chest,p],[.772,y-.048,.067,.052,d,p],[.789,y-.039,.021,.017,d,p]]);
 b.rock(0,y-.031,.776,.054,.034,.035,'#262423',3);
 b.rock(0,y-.109,.668,.084,.022,.125,'#352224',3);
 b.rock(0,y-.126,.664,.073,.031,.114,p,3);
 for(let s of [-1,1]){
  tailor(b,[[y+.073,.086,.055,s*.112,.37],[y+.17,.076,.052,s*.127,.361],[y+.291,.031,.027,s*.163,.335],[y+.342,.003,.005,s*.181,.331]],d);
  b.tri([s*.105,y+.162,.421],[s*.181,y+.169,.405],[s*.172,y+.309,.345],'#986859');
  b.rock(s*.105,y+.014,.541,.043,.023,.024,'#292422',3,s*.54,s*.25);
  b.rock(s*.108,y+.015,.557,.021,.014,.011,demon?'#c54e20':'#bc8530',2,s*.54);
  b.rock(s*.107,y+.015,.563,.007,.011,.007,'#181513',2);b.rock(s*.111,y+.022,.569,.003,.003,.003,'#f0e6c2',1);
  b.rock(s*.108,y+.052,.527,.062,.024,.032,d,2,s*.41,s*.269);
  b.rock(.027*s,y-.032,.802,.014,.007,.008,'#120f0e',2,0,s*.23);
  for(let j=0;j<4;j++){
   let x=s*(.098+j*.012),z=.447-j*.047;
   tailor(b,[[y-.183-j*.039,.002,.004,x*1.71,z-.118],[y-.066-j*.021,.064,.083,x*1.28,z-.045],[y+.019-j*.028,.056,.076,x,z],[y+.064-j*.033,.018,.047,x,z]],j%2?c:chest,.07,16)
  }

  for(let i=0;i<6;i++)b.bar(s*.063,y-.063+.008*i,.69,s*.211,y-.087+.014*i,.746-.016*i,.002,p)
 }
}
function polish(model){
 // Smooth rounded sections while retaining hard edges on raised ornament.
 model.traverse(o=>{
  const g=o.geometry;if(!g||g.index||g.attributes.position.count<150)return;
  const p=g.attributes.position.array,n=g.attributes.normal.array,buckets=new Map(),refs=[];
  for(let j=0;j<p.length;j+=3){
   let key=Math.round(p[j]*5000)+','+Math.round(p[j+1]*5000)+','+Math.round(p[j+2]*5000);
   let set=buckets.get(key);if(!set)buckets.set(key,set=[]);
   let v=set.find(v=>v.x*n[j]+v.y*n[j+1]+v.z*n[j+2]>.675);
   if(!v){v=vec(n[j],n[j+1],n[j+2]);set.push(v)}
   else v.add(vec(n[j],n[j+1],n[j+2])).normalize();
   refs.push(v)
  }
  refs.forEach((v,j)=>v.toArray(n,j*3));g.attributes.normal.needsUpdate=true
 });
 return model
}
function addCoat(b,hound,hip,length=1){
 const r=seed(426);let end=b.p.length;
 for(let i=0;i<end;i+=9){
  let a=vec().fromArray(b.p,i),u=vec().fromArray(b.p,i+3).sub(a),v=vec().fromArray(b.p,i+6).sub(a);
  let normal=u.clone().cross(v),area=normal.length()*.5;
  if(a.z>.537||area<.00011)continue;
  normal.normalize();
  if(normal.dot(vec(a.x,a.y-hip-.137,a.z*.29))<0)normal.negate();
  let n=Math.min(64,Math.floor(area*2200+r()));
  for(let k=0;k<n;k++){
   let x=r(),y=r();if(x+y>1){x=1-x;y=1-y}
   let root=a.clone().addScaledVector(u,x).addScaledVector(v,y),w=.003+.008*r();
   let tip=root.clone().addScaledVector(normal,(.012+r()*.018)*length);
   tip.y-=.025*r()+(1-length)*.021;tip.z-=(.048+.06*r())*length;
   let col=hound?(root.y<hip?'#a49f91':r()<.45?'#575757':'#797771'):'#3b2a25';
   b.tri([root.x-w,root.y-w,root.z],[root.x+w,root.y+w,root.z],tip.toArray(),col,.69+r()*.69)
  }
 }
}
