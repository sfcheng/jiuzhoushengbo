'use strict';
const T=THREE,PI=Math.PI,tau=2*PI,{sin,cos}=Math,colCache={},geos={},c3=c=>colCache[c]||(colCache[c]=new T.Color(c)),vec=(x,y,z)=>new T.Vector3(x,y,z);
const stone='#aaa594',gold='#ffc356',tile='#284553',crimson='#aa3620',wood='#68301d',umber='#543320';
let rand=seed(25);
const choose=a=>a[Math.floor(rand()*a.length)];
class Batch{
 constructor(){this.p=[];this.c=[]}
 vert(x,y,z,c,m=1){this.p.push(x,y,z);let t=c3(c);this.c.push(t.r*m,t.g*m,t.b*m)}
 tri(a,b,d,c,m=1){this.vert(...a,c,m);this.vert(...b,c,m);this.vert(...d,c,m)}
 quad(a,b,c,d,k,m=1){this.tri(a,b,c,k,m);this.tri(a,c,d,k,m)}
 shape(g,x,y,z,w,h,d,c,ang=0,roll=0){
  let a=g.attributes.position.array,u=cos(ang),v=sin(ang),r=cos(roll),s=sin(roll);
  for(let i=0;i<a.length;i+=3){let l=a[i]*w,b=a[i+1]*h,k=a[i+2]*d,j=l*r-b*s;this.vert(x+j*u+k*v,y+l*s+b*r,z-j*v+k*u,c)}
 }
 box(x,y,z,w,h,d,c,a=0,r=0){this.shape(geos.b??=new T.BoxGeometry().toNonIndexed(),x,y,z,w,h,d,c,a,r)}
 rock(x,y,z,w,h,d,c,level=0,a=0,roll=0){this.shape(geos['s'+level]??=new T.IcosahedronGeometry(1,level),x,y,z,w,h,d,c,a,roll)}
 cyl(x,y,z,top,bot,h,c,n=10,a=0,r=0){
  let k=n+'_'+(top/bot).toFixed(2);this.shape(geos[k]??=new T.CylinderGeometry(top/bot,1,1,n).toNonIndexed(),x,y,z,bot,h,bot,c,a,r)
 }
 bar(x,y,z,X,Y,Z,w,c){
  let dx=X-x,dy=Y-y,dz=Z-z;
  this.box((x+X)/2,(y+Y)/2,(z+Z)/2,Math.hypot(dx,dy,dz),w,w,c,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
 }
 mesh(mat){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();
  let m=new T.Mesh(g,mat||new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;this.p=this.c=null;return m
 }
}
function roof(b,x,y,z,w,h,d,color=tile,ridge=gold){
 for(let f=0;f<4;f++){
  let A=f*PI/2,W=f%2?d:w,D=f%2?w:d;
  function at(t,u){
    let r=W*(1-u*.82)*t,l=D*(1-u);
    return [x+r*cos(A)+l*sin(A),y+h*(u*.55+u*u*.45+.32*Math.pow(Math.abs(t),4)*(1-u)),z+l*cos(A)-r*sin(A)]
  }
  for(let i=-6;i<6;i++){
   let a=i/6,e=a+1/6;
   for(let j=0;j<3;j++){
    let u=j/3,U=u+1/3;
    b.quad(at(a,u),at(a,U),at(e,U),at(e,u),color,1+(i%2)*.14);
    if(i===-6)b.bar(...at(a,u),...at(a,U),.045,ridge);else if(w>.68)b.bar(...at(a,u),...at(a,U),.026,color===tile?"#577176":"#936849")
   }
   b.bar(...at(a,0),...at(e,0),.06,ridge);
   let q=at(a,0);b.bar(...q,q[0],q[1]-.085,q[2],.063,crimson)
  }
  let e=at(1,0);b.cyl(e[0],e[1]+.07,e[2],.012,.053,.18,gold,6)
 }
 b.box(x,y+h,z,w*.4,.075,d*.4,ridge)
}
function lantern(b,x,y,z,s=1){
 b.cyl(x,y,z,.093*s,.093*s,.225*s,'#ff5425',8);
 for(let q of [-1,1])b.cyl(x,y+q*.118*s,z,.075*s,.075*s,.035*s,gold,8);
 b.cyl(x,y-.19*s,z,.021*s,.012*s,.12*s,gold,5)
}
function tower(b,x,y,z,w,n=2,hue=tile,s=1){
 b.box(x,y+.12*s,z,w*1.6,.24*s,w*1.35,stone);
 y+=.24*s;
 for(let j=0;j<n;j++){
  let h=(j?.43:.63)*s;
  b.box(x,y+h/2,z,w*1.22,h,w,crimson);
  for(let m of [-1,1]){
   b.box(x,y+h*.54,z+m*w*.514,w*1.15,h*.63,.035,'#ffbf5b');
   b.box(x+m*w*.617,y+h*.54,z,.035,h*.65,w*.97,'#ffb950');
   for(let k=-2;k<=2;k++){
    b.box(x+w*.3*k,y+h/2,z+m*w*.56,.062*s,h,.065,wood);
    b.box(x+m*w*.63,y+h/2,z+w*.24*k,.07*s,h,.05,wood)
   }
   if(!j&&s>.65)lantern(b,x+m*w*.77,y+h-.09,z+w*.74,s)
  }
  b.box(x,y+h,z,w*1.53,.12*s,w*1.35,wood);
  b.box(x,y+.03,z,w*1.49,.079*s,w*1.27,gold);
  let rise=w*(j===n-1?.65:.41);
  roof(b,x,y+h+.03,z,w,rise,w*.87,hue);
  y+=h+rise*.76;w*=.87
 }
 b.cyl(x,y+.27*s,z,.009,.088*s,.67*s,gold,7);
 b.rock(x,y+.48*s,z,.066*s,.071*s,.066*s,gold,1)
}
function fortress(id){
 let b=new Batch(),c=[ '#b97322','#256667','#243c48','#543754','#37625a','#333456'][id];
 b.box(0,.12,0,4.4,.42,3.64,'#878d81');
 b.box(0,.34,0,4.22,.12,3.49,'#e1c989');
 for(let side of [-1,1]){
  b.box(0,.54,side*1.63,4.36,.54,.25,'#988e76');b.box(side*2,.54,0,.26,.54,3.4,'#988e76');
  for(let k=-6;k<=6;k++){b.box(k*.32,.86,side*1.65,.21,.19,.22,'#c2b797');b.box(side*2,.86,k*.26,.2,.19,.145,'#c2b797')}
  for(let z of [-1,1])tower(b,side*1.91,.65,z*1.57,.52,1,c,.67);
  tower(b,side*1.37,.33,-.36,.63,2,c,.76);
  for(let i=0;i<2;i++)tower(b,side*.85,.38,.6+i*.49,.39,1,c,.48);
 }
 tower(b,0,.36,-.56,1.43,id===0?5:id===4?2:3,c,1.08);
 b.box(0,.72,1.61,1.32,.98,.62,'#a69c82');tower(b,0,1,1.58,.83,1,c,.77);
 b.box(0,.53,1.94,.67,.72,.05,umber);
 b.cyl(0,.84,1.95,.32,.32,.06,umber,12,PI/2,PI/2);
 for(let k=-1;k<=1;k+=2){b.box(.31*k,.61,1.98,.055,.92,.1,gold);lantern(b,.56*k,.94,2.03,.85)}
 for(let j=0;j<5;j++)b.box(0,.26-j*.058,2.01+j*.1,1.21,.075,.22,stone)
 return b.mesh()
}
function banner(b,x,y,z,id,s=1){
 b.cyl(x,y+s,z,.026*s,.039*s,s*2,umber,7);b.rock(x,y+s*2,z,.078*s,.105*s,.078*s,gold);
 b.box(x,y+s*1.86,z,.76*s,.04*s,.04*s,gold);
 for(let j=0;j<8;j++){
 let h=y+s*(1.79-j*.126),w=.31*s*(1-(j>5?(j-5)*.23:0)),a=sin(j*.7)*s*.065;
 b.box(x+a,h,z+.084*s,w*2,.13*s,.035*s,silk[id]);
 for(let l of [-1,1])b.box(x+a+l*w,h,z+.084*s,.032*s,.13*s,.05*s,gold)
 }
 b.box(x,y+s*1.43,z+.111*s,.25*s,.25*s,.042*s,gold,0,PI/4)
}
function fighter(id,k,hero=false){
 let b=new Batch(),c=silk[id],accent=colors[id],skin='#ecac79',dark='#24212b',pale='#f6dfa8',cloth=id===1?'#e4eee2':c;
 if(id===4&&!hero){
  let fur=['#8c9084','#98471e','#d5761f','#495562','#db4f29','#71b792','#008c94'][k];
  b.rock(0,.57,-.05,.37,.37,.72,fur,1);b.rock(0,.77,.44,.38,.36,.39,fur,1);
  b.rock(0,.66,.71,.23,.17,.21,pale);b.rock(0,.69,.88,.091,.068,.073,dark);
  for(let a of [-1,1]){
   for(let d of [-1,1]){b.cyl(a*.23,.28,d*.36,.125,.096,.5,fur,7);b.rock(a*.23,.117,d*.36+.04,.135,.112,.18,dark)}
   b.cyl(a*.22,1.06,.39,.018,.136,.31,fur,6,0,-a*.39);
   b.rock(a*.159,.83,.738,.065,.041,.026,dark);
   if(k>=3)b.bar(a*.15,.95,.48,a*.41,1.42,.15,.07,gold)
  }
  b.bar(0,.62,-.61,0,1.02,-.94,.105,fur);
  b.cyl(0,.57,.27,.37,.35,.105,gold);
 }else{
  for(let a of [-1,1]){
   b.box(a*.128,.19,.03,.152,.36,.19,dark);b.box(a*.13,.091,.09,.185,.149,.27,umber);
   b.cyl(a*.285,.695,.025,.12,.136,.47,cloth,9,0,a*.24);
   b.rock(a*.23,.871,.008,.17,.102,.198,gold,1);
   b.rock(a*.346,.462,.111,.095,.121,.102,skin,1)
  }
  b.cyl(0,.414,0,.201,.337,.432,cloth,12);
  b.cyl(0,.229,0,.329,.345,.05,gold,12);
  b.cyl(0,.75,0,.298,.207,.41,hero?dark:cloth);
  b.cyl(0,.598,0,.239,.244,.109,umber);
  b.box(0,.6,.236,.095,.112,.045,gold);
  b.bar(-.17,.93,.17,.12,.63,.203,.061,pale);
  b.cyl(0,.957,0,.208,.31,.092,c,12);
  b.quad([-.21,.95,-.16],[.2,.95,-.16],[.52,.24,-.45],[-.28,.08,-.63],c);
  b.rock(0,1.162,.039,.213,.257,.216,skin,2);
  for(let a of [-1,1]){
    b.box(a*.083,1.165,.242,.081,.024,.02,dark,0,a*.175);
    if(id!==0)b.rock(a*.174,1.146,-.047,.073,.19,.18,id===1||id===3?pale:dark,1)
  }
  let hair=id===1||id===3?'#ece5db':dark;
  if(id!==0){b.rock(0,1.316,-.006,.24,.152,.251,hair,1);b.rock(0,1.488,-.085,.104,.119,.108,hair,1);b.cyl(0,1.416,-.046,.118,.119,.046,gold)}
  if(id===0||id===1)b.rock(0,1.025,.209,.13,.194,.07,id===0?umber:pale,1);
  if(id===2){b.cyl(0,1.285,0,.245,.239,.09,'#e33624');b.bar(.15,1.28,0,.5,1.24,-.53,.073,'#e94326')}
  if(id===3||id===4)for(let a of [-1,1])b.cyl(a*.19,1.48,0,.014,.096,.338,id===3?pale:gold,7,0,-a*.49);
  if(id===5){b.box(0,1.42,0,.406,.28,.401,dark);b.box(0,1.59,.02,.55,.06,.65,gold)}
  if(!hero&&k===0)b.cyl(0,1.409,0,.086,.379,.263,'#bc883d',12);
  if(!ranged(id,k)||hero){
   b.bar(.315,.188,.2,.58,1.55,.23,.055,umber);
   b.cyl(.584,1.589,.23,.015,.101,.36,gold,7,0,-.2)
  }else{b.rock(.35,.652,.32,.136,.136,.136,accent,1);b.cyl(.332,.49,.245,.118,.117,.081,gold)}
 }
 if(!hero&&fly(id,k))for(let j of [-1,1])for(let a=0;a<5;a++)b.rock(j*(.39+a*.084),.94+a*.088,-.27,.109,.45,.082,a%2?pale:accent,1,0,-j*(.84-a*.09));
 let model=b.mesh();return model
}
