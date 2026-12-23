'use strict';
// Cross sections [height, width, depth, x, z]. The same tailoring code is used for
// sleeves, hair and footwear. Garments have real pleats, with thin contrasting hems.
function tailor(b,sections,dye,pleats=0,n=24){
 let last;
 for(let j=0;j<sections.length;j++){
  let [y,w,d,x=0,z=0]=sections[j],ring=[];
  for(let k=0;k<n;k++){
   let a=k*tau/n,q=1+pleats*(sin(9*a+.41*y)+.51*sin(13*a+y));
   ring.push([x+sin(a)*w*q,y,z+cos(a)*d*q])
  }
  if(last)for(let k=0;k<n;k++){
   let m=(k+1)%n;b.quad(last[k],last[m],ring[m],ring[k],Array.isArray(dye)?dye[j-1]:dye,.968+.032*cos(k*7))
  }
  last=ring
 }
}
// Continuous face surface. Eyelids follow the same contours as the sockets.
function portraitHead(b,id,tier,skin,hair){
 const fine=id===3,age=id===1||id===5&&tier>3;
 const jaw=fine?.88:tier===2||tier===5?1.1:1;
 const rings=[
  [1.507,.012,.018,.06],[1.514,.039*jaw,.038,.051],[1.526,.053*jaw,.059,.037],
  [1.541,.067*jaw,.081,.017],[1.554,.074*jaw,.09,.009],[1.567,.079,.093,.005],
  [1.579,.084,.097,.001],[1.588,.09,.098,0],[1.598,.092,.097,0],
  [1.605,.093,.095,0],[1.612,.094,.096,0],[1.62,.094,.099,0],
  [1.628,.095,.101,0],[1.646,.096,.101,-.002],[1.67,.093,.099,-.005],
  [1.702,.086,.095,-.013],[1.729,.07,.077,-.014],[1.749,.045,.053,-.016],[1.76,.002,.004,-.016]
 ];
 function faceZ(x,y){
  const i=Math.max(1,rings.findIndex(r=>r[0]>=y)),a=rings[i-1],u=rings[i],t=(y-a[0])/(u[0]-a[0]);
  const mix=k=>a[k]+(u[k]-a[k])*t;
  let X=Math.abs(x),q=X/mix(1),z=mix(3)+mix(2)*Math.sqrt(Math.max(0,1-q*q));
  const mound=(dx,dy,w,h)=>Math.exp(-(((X-dx)/w)**2+((y-dy)/h)**2));
  return z+(.01*mound(.048,1.586,.033,.026)-.006*mound(.036,1.605,.03,.009)+
   .007*mound(.036,1.62,.03,.009)+.006*mound(.025,1.55,.021,.021)+
   .023*mound(0,1.581,.012,.031)+.006*mound(.012,1.575,.009,.012))*Math.max(0,1-q**6)
 }
 let prev;
 for(let [y,w,d,z] of rings){
  const row=[];
  for(let i=0;i<64;i++){
   const a=i*tau/64,x=w*sin(a);
   row.push([x,y,cos(a)>0?faceZ(x,y):z+d*cos(a)])
  }
  if(prev)for(let i=0;i<64;i++){
   let j=(i+1)%64,eye=y>1.596&&y<1.617&&Math.abs(row[i][0])>.015;
   b.quad(prev[i],prev[j],row[j],row[i],skin,(eye?.776:y<1.54?.848:1)*(.942+.055*cos(i*tau/64)))
  }
  prev=row
 }
 for(let s of [-1,1]){
  b.rock(.092*s,1.586,-.006,.017,.035,.02,skin,2,0,-s*.18);
  b.rock(.101*s,1.59,.004,.007,.023,.013,'#91563b',1);
  b.rock(.095*s,1.572,.01,.009,.012,.01,skin,1);
  const eye=(i,h,offset)=>{
   const t=i/10,x=s*(.015+.04*t),y=1.601+.004*t+h*sin(t*PI);
   return [x,y,faceZ(x,y)+offset]
  };
  const brow=(i,h)=>{
   const t=i/10,x=s*(.012+.056*t),y=1.615+.009*t+.003*sin(t*PI)+h*(.92-.82*t*t);
   return [x,y,faceZ(x,y)+.002]
  };
  for(let i=0;i<10;i++){
   b.quad(eye(i,-.004,.001),eye(i+1,-.004,.001),eye(i+1,.005,.001),eye(i,.005,.001),'#d9bc9a');
   b.quad(eye(i,.004,.002),eye(i+1,.004,.002),eye(i+1,.007,.002),eye(i,.007,.002),'#442620');
   b.quad(brow(i,-.004),brow(i+1,-.004),brow(i+1,.004),brow(i,.004),age?hair:'#30211e')
  }
  let z=faceZ(.035,1.603);
  b.rock(.035*s,1.603,z+.002,.0059,.0051,.0026,'#261815',2,s*.28);
  b.rock(.034*s,1.605,z+.004,.0013,.0012,.001,'#f3dfba',1);
  b.rock(.01*s,1.572,.11,.0038,.0018,.002,'#703e31',1);
  const lip=(i,h)=>{
   const t=i/10,x=.022*t*s,y=1.549-.0018*t*t+(1-t*t)*h;
   return [x,y,faceZ(x,y)+.0015+.003*(1-t*t)]
  };
  for(let i=0;i<10;i++){
   b.quad(lip(i,.001),lip(i+1,.001),lip(i+1,.005),lip(i,.005),fine?'#a24237':'#864333');
   b.quad(lip(i,-.005),lip(i+1,-.005),lip(i+1,-.001),lip(i,-.001),fine?'#b45947':'#ae6f56');
   b.quad(lip(i,-.001),lip(i+1,-.001),lip(i+1,.001),lip(i,.001),'#4b281e')
  }
 }
}
function traveler(id,hero=true,tier=-1,regalia=false,mounted=false){
 const group=new T.Group(),b=new Batch(),legs=[],arms=[],dark='#241e20',ink='#17181e',brass='#ba8843',trim='#e7c78a';
 const mantle=['#b65018','#94b8b4','#651718','#582f69','#21524a','#2f2848'][id],
 robe=['#d38a24','#dfddcf','#26252a','#735282','#345349','#312e41'][id],
 hair=[dark,'#d3cdbd','#19161a','#e2d6d0','#382421','#18161d'][id],
 skin=['#cc8a5b','#c89575','#c69371','#e1b79f','#a86c48','#be9787'][id],lining=colors[id];
 const broad=(id===4?1.13:id===3?.88:1)*(tier===2||tier===5?1.14:tier===0?.955:1);
 const torso=new T.Group();torso.position.y=.92;group.add(torso);
 function mount(batch,x,y,z,parent,material){
  const mesh=regalia?smoothHero(batch):batch.mesh(material);mesh.geometry.translate(-x,-y,-z);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 for(let s of [-1,1]){
  const boot=new Batch(),shin=new Batch(),thigh=new Batch(),x=.123*s;
  tailor(boot,[[0,.065,.128,x,.037],[.027,.071,.135,x,.037],[.065,.067,.129,x,.037],[.108,.058,.076,x,.008],[.134,.052,.058,x]],[ink,dark,'#442a1d',dark],.023);
  boot.rock(x,.119,0,.056,.059,.065,dark,2);
  tailor(shin,[[.117,.057,.066,x],[.218,.059,.062,x],[.36,.073,.078,x],[.408,.079,.08,x],[.424,.08,.081,x],[.49,.078,.079,x]],[dark,dark,'#553828',brass,ink],.03);
  for(let j=0;j<4;j++)shin.bar(x-.048,.145+j*.058,.044,x+.048,.175+j*.058,.051,.014,'#745840');
  thigh.rock(x,.49,0,.081,.079,.084,ink,2);
  tailor(thigh,[[.487,.077,.083,x],[.557,.079,.092,x],[.777,.092,.109,x],[.951,.096,.102,x*.83]],dark,.026);
  legs.push({s,x,foot:mount(boot,x,.117,0,group),shin:mount(shin,x,.49,0,group),thigh:mount(thigh,x,.92,0,group)})
 }
 const hem=tier>=0?(tier===0?.64:tier%2?.515:.423):id===2||id===4?.535:.295;
 tailor(b,[[hem,.267,.205,0,-.026],[hem+.019,.27,.207,0,-.026],[hem+.044,.267,.205,0,-.022],[hem+.057,.265,.205,0,-.022],[.855,.215,.162],[1.013,.158,.121],[1.082,.155,.118],[1.238,.188*broad,.129],[1.36,(regalia?.19:.218)*broad,regalia?.112:.134],[1.42,(regalia?.107:.202)*broad,regalia?.073:.102],[regalia?1.424:1.492,regalia?.078:.088,regalia?.067:.072]],[brass,mantle,trim,robe,robe,robe,robe,robe,robe,mantle],.048,48);
 // Split silk panels taper from shoulder to calf. Each side has a woven gold border.
 function panel(back){
  const rows=24,cols=32;
  function point(i,j){
   let t=i/rows,u=j*2/cols-1,ripple=sin(u*12+t*2.8)*.024+sin(26*u-t*6)*.007;
   let v=back?.274+.136*t:.084+.04*t;
   if(regalia&&back)v-=.068*Math.max(0,1-t*4);
   if(regalia&&back&&!mounted){
    // Standing cloak falls clear of the belt and skirt.
    return [u*v+.061*t*t,1.365-t*1.064+t*t*(.043*cos(u*6)+.057*u),
     -.161-.167*(1-(1-t)**3)+ripple*(.31+t*.68)+u*u*.071+.028*t*t*sin(u*4)]
   }
   if(mounted&&back){
    // Fold over the saddle and follow the horse's croup below the belt.
    const f=clamp((t-.25)/.68,0,1),d=f*f*(3-2*f);
    return [u*v+.052*t*t,1.365-t*.956+d*.22+t*t*(.041*cos(u*6)+.049*u),
     -.161-.164*sin(t*PI)-.673*d+ripple*(.41+t)+u*u*.065+.048*t*t*sin(u*4)]
   }
   return [u*v+(back?.11*t*t:.012*t),back?1.39-t*1.064+t*t*(.043*cos(u*6)+.087*u):1.016-t*(1.026-hem)-.061*(1-Math.abs(u))*t,
    back?-.122-.19*t*t+ripple*(.4+t)+u*u*.067+.067*t*t*sin(u*4):.148+.094*t+ripple*.54-.041*u*u]
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   let edge=Math.min(j,cols-1-j),col=edge===1||i===rows-2?brass:(edge===3&&i%3===1||i===rows-4&&j%2)?trim:back?mantle:robe;
   b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col,.89+.111*cos(j*1.15))
  }
  if(back&&regalia)heroEmbroidery(b,id,point,rows,cols);
  else if(back)for(let j=0;j<5;j++){
   let r=2+j*2;
   for(let s of [-1,1]){
    let p=point(5,16),q=point(10,16+s*r),u=point(15,16);
    for(let a of [p,q,u])a[2]-=.012;
    b.bar(...p,...q,.008,brass);b.bar(...q,...u,.008,brass)
   }
  }
 }
 panel(true);panel(false);
 for(let s of [-1,1]){
  let x=.236*broad*s,arm=new Batch(),sleeve=new Batch();
  tailor(sleeve,[[.816,.021,.024,x*1.32,.117],[.849,.045,.041,x*1.32,.122],[.944,.043,.048,x*1.33,.104],[.959,.057,.055,x*1.33,.102],[1.087,.072,.079,x*1.38,.047],[1.103,.073,.08,x*1.38,.045]],[skin,skin,brass,dark,brass],.042);
  sleeve.rock(x*1.38,1.103,.045,.074,.072,.078,mantle,2);
  tailor(arm,[[1.103,.073,.08,x*1.38,.045],[1.151,.078,.081,x*1.35,.029],[1.254,.087,.088,x*1.19,.015],[1.374,.096,.107,x,0],[1.412,.072,.07,x*.94,0],[1.43,.017,.019,x*.92,0]],[mantle,robe,robe,mantle,mantle],.049);
  sleeve.rock(x*1.233,.889,.154,.018,.039,.018,skin,2,0,s*.26);
  for(let i=0;i<4;i++){
   let X=x*1.32+s*.008,Z=.093+.019*i,Y=.85-.006*sin(i);
   sleeve.rock(X,Y,Z,.034,.026,.011,skin,2,0,s*.3);
   sleeve.rock(X-.031*s,Y-.002,Z,.014,.017,.011,skin,1);
   sleeve.rock(X+.024*s,Y+.012,Z,.011,.015,.011,skin,1)
  }
  if(!regalia)for(let k=0;k<3;k++){
   let y=1.308+k*.048,w=.108-k*.009,X=x*(1.102-k*.069);
   tailor(arm,[[y,w,.132,X],[y+.013,w,.134,X],[y+.068,w*.806,.103,X*.952],[y+.092,w*.217,.036,X*.865]],[brass,id===4?'#866035':dark,brass],0,16)
  }
  if(!regalia)for(let k=0;k<5;k++){
   let a=(k-2)*.54;arm.rock(x*1.036+s*.093*cos(a),1.366,.125*sin(a),.008,.008,.008,brass,1)
  }
  if(regalia){
   const glove=[2,4,5].includes(id)?'#372325':mantle;
   tailor(sleeve,[[.884,.049,.05,x*1.32,.118],[.893,.05,.05,x*1.32,.117],[.943,.058,.063,x*1.33,.105],[.96,.061,.065,x*1.33,.102]],[brass,glove,dark],.02);
   for(let k=0;k<3;k++)sleeve.rock(x*1.32+s*.051,.914,.091+.023*k,.006,.006,.005,trim,1)
  }
  const upper=mount(arm,x,1.37,0,torso);upper.position.y-=.92;
  const lower=mount(sleeve,x*1.38,1.103,.045,upper);lower.position.sub(vec(x,1.37,0));
  arms.push({s,upper,lower})
  if(regalia)continue;
  b.bar(.09*s,1.45,.102,-s*.08,1.267,.143,.036,mantle);
  b.bar(.083*s,1.45,.125,-s*.08,1.267,.165,.009,brass)
 }
 tailor(b,[[.979,.183,.158],[.999,.183,.159],[1.007,.181,.159],[1.075,.178,.154],[1.089,.175,.148]],[mantle,brass,dark,brass],0,32);
 b.box(0,1.04,.159,.119,.075,.024,brass);b.rock(0,1.04,.179,.029,.027,.012,lining,1);
 if(regalia){
  tailor(b,[[1.089,.175,.148],[1.094,.169,.143],[1.099,.146,.107]],[brass,dark],0,32);
  const neck=new Batch();
  tailor(neck,[[1.397,.083,.081],[1.443,id===3?.053:.061,.061,0,-.006],[1.488,id===3?.048:.054,.057,0,-.012],[1.531,id===3?.049:.055,.06,0,-.019],[1.577,.067,.067,0,-.014]],neckDyes[id],0,42);
  // Soft contact shade where the jaw overhangs the throat.
  for(let i=0;i<neck.p.length;i+=3){
   const [x,y,z]=neck.p.slice(i,i+3),front=clamp(z*15+.38,0,1);
   const shadow=.87-.46*front*clamp((y-1.444)/.047,0,1)+.085*cos(x*91);
   for(let k=0;k<3;k++)neck.c[i+k]*=shadow
  }
  torso.add(smoothHero(neck,.86))
 }else b.cyl(0,1.496,0,.064,.074,.138,skin,16);
 if(regalia){
  sculptHero(torso,id,skin,hair);
  heroDress(id,torso,arms,b,broad,robe,mantle);
  // Keep the joints in body space. Resize the sleeve around its own joint,
  // independently of the shoulder shell and the articulated forearm.
  const upperSleeve=vec(.717,1,.741);
  for(const {s,upper,lower} of arms){
   upper.position.x=.184*broad*s;
   upper.geometry.scale(...upperSleeve);
   lower.position.multiply(upperSleeve);
   lower.scale.set(.766,1,.79);
   if(!mounted)lower.rotation.set(-.125,0,-s*.04)
  }
 }else{
 let collar=id===2?'#a42115':mantle;
 for(let k=0;k<3;k++)tailor(b,[[1.386+k*.024,.14-k*.012,.115,0,.008],[1.42+k*.024,.135-k*.013,.106,0,.007],[1.443+k*.024,.084,.083]],[collar,k===2?brass:mantle],.052,36);
 const head=new Batch();
 portraitHead(head,id,tier,skin,hair);
 const face=head.mesh();face.position.y=-.92;torso.add(face);
 if(id!==0){
  b.rock(0,1.698,-.026,.106,.085,.123,hair,4);
  b.rock(0,1.623,-.077,.092,.121,.066,hair,3);
  for(let i=-6;i<=6;i++){
   let u=i/6,j=id===2?1.386:1.23;
   tailor(b,[[j+.12*cos(i),.001,.003,u*.149-.033,-.188+.052*u*u],[1.524,.024,.041,u*.091,-.109+.074*u*u],[1.674,.022,.034,u*.09,-.101+.106*u*u],[1.71,.004,.007,u*.091,-.069]],hair,0,9)
  }
  if(id!==5){
   b.cyl(0,1.778,-.037,.052,.054,.052,brass);b.rock(0,1.811,-.044,.068,.059,.066,hair,2)
  }
  for(let s of [-1,1])b.rock(s*.082,1.648,.042,.016,.061,.031,hair,2,0,s*.24)
 }else for(let k=0;k<24;k++){let a=k*tau/24;b.rock(.174*sin(a),1.403-.13*cos(a),.154*cos(a),.025,.027,.024,'#713817',1)}
 if(id===1||id===4)tailor(b,[[id===1?1.258:1.439,.005,.008,0,.2],[1.486,.054,.055,0,.106],[1.553,.072,.031,0,.068]],hair,.126,36);
 if(id===2){
  tailor(b,[[1.643,.107,.117,0,-.015],[1.663,.111,.119,0,-.015],[1.671,.108,.118,0,-.015]],['#93271b',brass],.011);
  for(let k=-4;k<=4;k++)tailor(b,[[1.267+.048*k,.001,.004,k*.01+.128,-.298],[1.513,.014,.019,k*.013+.054,-.238],[1.745,.019,.021,k*.012,-.168],[1.815,.011,.023,k*.01,-.078]],hair,0,8);
  for(let k=0;k<2;k++)for(let i=0;i<19;i++){
   let P=(t,h)=>[-.052-t*.49,1.662-.31*t+.038*sin(9*t+k*2)+h,-.14-.126*t+.026*cos(t*12+k)];
   b.quad(P(i/19,0),P(i/19,.033),P((i+1)/19,.032),P((i+1)/19,0),collar)
  }
 }
 if(id===3)for(let s of [-1,1])tailor(b,[[1.704,.061,.068,.074*s],[1.761,.054,.043,.092*s],[1.89,.002,.002,.131*s]],hair);
 if(id===4&&tier<0)for(let s of [-1,1])for(let j=0;j<5;j++){
  let antler=k=>[s*(.076+k*.057),1.709+k*k*.015,-.012-k*.021];
  b.bar(...antler(j),...antler(j+1),.032-.003*j,brass);
  if(j>0){let [x,y,z]=antler(j);b.bar(x,y,z,x-.026*s,y+.138,z-.012,.016,brass)}
 }
 if(id===5&&(tier<0||tier>=5)){b.cyl(0,1.8,0,.081,.121,.261,ink,12);b.box(0,1.932,0,.252,.038,.304,brass);for(let i=-3;i<=3;i++)b.cyl(i*.035,1.832,.143,.005,.006,.173,brass,6)}
 }
 const stride={value:0};
 const body=b.mesh(surface(tier>=0?'garment':'patina',{roughness:.68,fabric:regalia?"silk":"robe",stride}));body.position.y=-.92;
 if(regalia)body.scale.set(.835,1,.825);
 torso.add(body);
 group.rig={legs,arms,torso,stride};
 if(tier>=0)dressRank(group,id,tier);
 if(!hero)group.scale.setScalar(.76);
 return group
}
