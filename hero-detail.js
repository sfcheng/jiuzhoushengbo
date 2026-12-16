'use strict';
// Curved piping, hair locks and metal wire with independent tapered ends.
function thread3(b,points,width,tint,end=width,sides=6){
 let prev,axis,normal;
 for(let i=0;i<points.length;i++){
  const p=vec(...points[i]),t=i/(points.length-1);
  const tangent=vec(...points[Math.min(i+1,points.length-1)]).sub(vec(...points[Math.max(0,i-1)])).normalize();
  if(!axis)axis=Math.abs(tangent.z)<.9?vec(0,0,1):vec(1,0,0);
  normal=tangent.clone().cross(axis).normalize();axis=normal.clone().cross(tangent);
  const ring=[],w=typeof width==='function'?width(t):width*(1-t)+end*t;
  for(let j=0;j<sides;j++){
   const a=tau*j/sides;
   ring.push(p.clone().addScaledVector(axis,cos(a)*w).addScaledVector(normal,sin(a)*w).toArray())
  }
  if(prev)for(let j=0;j<sides;j++){
   const k=(j+1)%sides;
   b.quad(prev[j],prev[k],ring[k],ring[j],tint,.82+.17*cos(j*tau/sides))
  }
  prev=ring
 }
}
function sampleLine(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
function strand(b,path,w,dye,end=.00018,n=12){
 const curve=new T.CatmullRomCurve3(path.map(p=>vec(...p)));
 thread3(b,curve.getPoints(n).map(p=>p.toArray()),w,dye,end)
}
function smoothHero(b,rough=.59,metal=0){
 const mesh=b.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:rough,metalness:metal}));
 const g=mesh.geometry,n=g.attributes.normal,p=g.attributes.position,sums=new Map(),refs=[];
 // Average at the seams of the swept forms, keeping separate materials apart.
 for(let i=0;i<p.count;i++){
  const key=(Math.round(p.getX(i)*1e5)*262144+Math.round(p.getY(i)*1e5))*262144+Math.round(p.getZ(i)*1e5);
  let v=sums.get(key);if(!v){v=vec(0,0,0);sums.set(key,v)}
  v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);refs.push(v)
 }
 for(const v of sums.values())v.normalize();
 refs.forEach((v,i)=>n.setXYZ(i,v.x,v.y,v.z));
 mesh.position.y=-.92;
 return mesh
}
// The three unmodified turnaround sheets double as texture atlases. The first
// view supplies the central features; the profile supplies temple and side planes.
const heroAtlases=portraitSheets.map(src=>{
 const map=new T.TextureLoader().load(src);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.userData.shared=true;
 return map
});
// Pixel landmarks: centre, eyes, base of nose, mouth, chin, pupil spacing,
// profile ear, profile eye, profile nose tip. Last four fields control shape.
const faceStudy=[
 [264,191,281,322,400,113,1208,1389,1450,1.01,1.03,.98,.997],
 [273,702,792,834,912,108,1211,1399,1455,.967,.95,1.08,1.02],
 [276,230,317,356,431,108,1219,1405,1467,.962,1.02,.99,1],
 [281,739,831,868,944,113,1216,1399,1459,.97,.9,.83,.98],
 [273,189,282,328,413,122,1205,1416,1486,1.055,1.105,1.06,1.035],
 [275,680,784,830,907,124,1211,1428,1489,.959,.962,1.03,1.052]
];
const neckDyes=['#a57c67','#b78467','#bd886f','#e2b4a3','#a57055','#bc8d7b'];
function facePaint(id){
 const m=new T.MeshStandardMaterial({map:heroAtlases[id>>1],roughness:.69});
 m.onBeforeCompile=shader=>{
  shader.uniforms.napeTint={value:c3(neckDyes[id])};
  shader.vertexShader='attribute vec4 sideView;varying vec4 headSide;varying vec3 headPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheadSide=sideView;headPos=position;');
  shader.fragmentShader='uniform vec3 napeTint;varying vec4 headSide;varying vec3 headPos;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 front=texture2D(map,vMapUv).rgb, lateral=texture2D(map,headSide.xy).rgb;
    float grain=fract(sin(dot(floor(headPos*1600.),vec3(13.515,73.36,31.7)))*14971.);
    vec3 nape=napeTint*(.99-.28*smoothstep(1.57,1.71,headPos.y)+.23*(grain-.5));
    diffuseColor.rgb*=mix(mix(front,lateral,headSide.z),nape,headSide.w);`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.185;')
 };
 return m
}
function sculptHero(torso,id,skin,hair){
 const [cx,eyeY,noseY,mouthY,baseY,spacing,earX,eyeX,tipX,cheek,jaw,nose,stretch]=faceStudy[id];
 const chin=1.603-.114*stretch,fox=id===3,locks=new Batch(),metal=new Batch();
 const head=new T.Group();torso.add(head);head.scale.x=.927;
 // Cross sections from the underside of the mandible to the crown.
 const profile=[
  [chin,.002,.004,.065],[chin+.0025,.022*jaw,.021,.061],[chin+.009,.036*jaw,.038,.054],
  [1.509,.052*jaw,.052,.044],[1.524,.065*jaw,.069,.028],[1.543,.074*jaw,.084,.015],
  [1.566,.081*cheek,.095,.005],[1.586,.087*cheek,.099,0],[1.605,.089*cheek,.1,-.003],
  [1.626,.09,.102,-.002],[1.651,.094,.105,-.004],[1.685,.093,.105,-.01],
  [1.717,.083,.09,-.013],[1.745,.055,.061,-.017],[1.754,.034,.039,-.017],[1.759,.001,.001,-.015]];
 function shape(y){
  let j=1;while(j<profile.length-1&&profile[j][0]<y)j++;
  const a=profile[j-1],b=profile[j],l=profile[Math.max(0,j-2)],r=profile[Math.min(j+1,profile.length-1)];
  const d=b[0]-a[0],t=(y-a[0])/d,u=1-t;
  return [1,2,3].map(k=>a[k]*u*u*(1+2*t)+b[k]*t*t*(1+2*u)+d*u*t*(u*(b[k]-l[k])/(b[0]-l[0])-t*(r[k]-a[k])/(r[0]-a[0])))
 }
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const yEye=1.603,yNose=1.556,yLip=1.5325;
 const py=y=>y>=yEye?eyeY-(y-yEye)*(id===0?1210:1690)
   :y>yNose?eyeY+(noseY-eyeY)*(yEye-y)/(yEye-yNose)
   :y>yLip?noseY+(mouthY-noseY)*(yNose-y)/(yNose-yLip)
   :mouthY+(baseY-mouthY)*(yLip-y)/(yLip-chin);
 const pixels=spacing/.0708;
 const eyeDepth=.089;
 function zAt(x,y,r=shape(y)){
  x=Math.abs(x);
  const q=x/r[0],base=r[2]+r[1]*Math.sqrt(Math.max(0,1-q*q));
  const g=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
  const bridge=.013*g(0,1.584,.0108,.027)+.0165*g(0,1.565,.012,.012)
   +.008*g(.013,1.561,.0066,.006)-.0028*g(.009,1.557,.004,.0028)-.002*g(.019,1.561,.0034,.0065);
  return base+Math.max(0,1-q**6)*(
    .011*g(.05,1.581,.031,.023)-.005*g(.036,1.604,.023,.012)+.005*g(.029,1.621,.033,.011)
   +.004*g(.035,1.603,.016,.006)+.0048*g(0,1.54,.027,.024)+bridge*nose
   +.004*g(0,1.537,.019,.004)+.005*g(0,1.528,.019,.004)-.0018*g(.026,1.532,.005,.006)
   +.003*g(0,1.505,.021,.011)-.0032*g(0,1.52,.019,.0046)
   -(fox?.0004:.0033)*g(.055,1.55,.018,.022)-.0018*g(.022,1.548,.005,.012))
 }
 const vertices=[],uv=[],sides=[],indices=[],U=168,V=150;
 const sideScale=(tipX-eyeX)/.039;
 for(let j=0;j<=V;j++){
  const y=chin+(1.759-chin)*j/V,r=shape(y);
  for(let i=0;i<U;i++){
   const a=tau*i/U,x=r[0]*sin(a),c=cos(a),z=c>0?zAt(x,y,r):r[2]+r[1]*c-.012*c*c*Math.exp(-(((y-1.621)/.056)**2));
   vertices.push(x,y,z);
   // Unwrap cheeks without projecting the ear or background onto the jaw.
   const u=cx+x*pixels*(1-.119*smooth((Math.abs(x)-.045)/.044));
   const v=py(y);
   uv.push(u/1536,1-Math.max(id%2?499:4,v)/1024);
   const lateral=eyeX+(z-eyeDepth)*sideScale;
   const fade=smooth((.724-c)/.406);
   const edge=Math.max(earX+40,lateral),sy=eyeY+(v-eyeY)*.976-3;
   const rear=smooth((.028-z)/.035);
   const scalp=id===0?smooth((y-1.666)/.079):0;
   sides.push(edge/1536,1-Math.max(id%2?499:4,sy)/1024,fade,Math.max(rear,scalp));
   const k=j*U+i,l=j*U+(i+1)%U;
   if(j)indices.push(k-U,l-U,l,l,k,k-U)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('sideView',new T.Float32BufferAttribute(sides,4));
 g.setIndex(indices);g.computeVertexNormals();
 const face=new T.Mesh(g,facePaint(id));face.position.y=-.92;
 face.castShadow=face.receiveShadow=true;head.add(face);
 // Ear helices use the matching profile pixels and a curled raised rim.
 const [earP,earV]=[[1204,226],[1207,745],[1217,251],[1216,764],[1206,233],[1211,722]][id];
 const mat=new T.MeshStandardMaterial({map:heroAtlases[id>>1],side:T.DoubleSide,roughness:.73});
 function patch(width,height,point,material=mat){
  const p=[],tex=[],index=[];
  for(let j=0;j<=height;j++)for(let i=0;i<=width;i++){
   const [x,y,z,u,v]=point(i/width,j/height,i);
   p.push(x,y,z);tex.push(u/1536,1-v/1024);
   const k=j*(width+1)+i;
   if(i&&j)index.push(k-width-2,k-width-1,k,k,k-1,k-width-2)
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  geom.setIndex(index);geom.computeVertexNormals();
  const part=new T.Mesh(geom,material);part.position.y=-.92;part.castShadow=part.receiveShadow=true;head.add(part)
 }
 for(const s of [-1,1]){
  patch(48,22,(t,l)=>{
   const a=t*tau,h=cos(l*PI),r=sin(l*PI);
   const w=sin(a)*r*(1+h*.17),k=cos(a)*r;
   const rim=.005*Math.exp(-(((k-.45)*3.8)**2));
   return [s*(.089+.009*k+.003*h-.006*w+rim),1.581+.031*h,.003+.018*w-.003*h,earP+w*26,earV-h*43]
  })
 }
 // Taper the beard over the jaw. Vary the tips so a straight edge never cuts across the chin.
 if(id===1||id===4||id===5){
  const old=id===1,full=id===4;
  const radius=old?.058:full?.055:.02;
  const length=old?.255:full?.045:.213;
  const back=old?.154:full?.032:.149;
  const hue=old?'#c3b8a6':full?'#35201b':'#171319';
  const roots=old?877:full?392:900;
  const textureWidth=old?85:full?89:27;
  function lock(t,l,i){
   const u=2*t-1,m=Math.abs(u),w=l*l*(3-2*l);
   const flow=.005*sin(i*2.19)+.004*cos(i*.97);
   const taper=(1-.15*l-(full?.48:.68)*w);
   const x=radius*u*taper+.004*sin(5*l)*l;
   const y0=1.512+(old?.014:full?.009:.005)*m*m;
   const y=y0-length*l+(full?.008:.037)*l*m*m+flow*(l*l+.26);
   const z0=zAt(radius*u,y0)-.002;
   const sweep=full?w:.59*smooth((1.516-y)/.076)+.41*smooth((1.474-y)/.133);
   const z=z0+(full?.008:.013)*sin(l*PI)+(back+(full?.006:.05)*m*m)*sweep+.0016*cos(i*.693)*l;
   return [x,y,z,cx+textureWidth*u*(1-.35*l),roots+((old?137:full?51:67)*l)-(full?42:18)*m*m]
  }
  patch(96,24,lock);
  for(let k=0;k<=68;k++){
   const t=k/68;
   thread3(locks,sampleLine(12,l=>{
    const [x,y,z]=lock(t,l,k);
    return [x+.00069*sin(11*l+k),y-.009*l*sin(k*7),z+.0005*cos(k+4*l)]
   }),.00066,k%3?hue:hair,.00007,4)
  }
 }
 heroHair(id,hair,locks,metal,(x,y,d)=>[x,y,zAt(x,y)+d]);
 if(locks.p.length)head.add(smoothHero(locks,.49));
 if(metal.p.length)head.add(smoothHero(metal,.31,.42))
}
function heroHair(id,hair,b,m,face){
 const old=id===1,fox=id===3,accent=['#b23317','#259482','#a21916','#be347a','#156754','#433287'][id];
 const gold='#dbad5a',pale='#f3d798',ink='#231c21';
 if(!id){
  const mark=face(0,1.633,.001);
  m.rock(...mark,.0039,.0048,.0018,'#c54922',3);
  for(let s of [-1,1])m.rock(s*.1,1.559,.009,.006,.009,.006,gold,2);
  return
 }
 const shade=old?'#887f76':fox?'#ac847f':id===4?'#211516':'#100e15';
 const streak=old?'#fff6e4':fox?'#fff1e9':id===4?'#714335':'#443239';
 // A swept hairline that leaves the forehead, temples and ears exposed.
 const cap=(a,t)=>{
  let q=cos(a),open=1.299+.66*(1-q)+.178*Math.exp(-((q-.4)**2)/.058)+.055*cos(6*a);
  let k=open*(1-t),r=sin(k)*(1+.018*sin(23*a+1.2*t)+.013*cos(47*a-2*t));
  return [.104*r*sin(a),1.638+.142*cos(k),-.019+.123*r*cos(a)]
 };
 for(let j=0;j<82;j++){
  const a=j*tau/82;
  for(let k=0;k<14;k++){
   const u=k/14,v=(k+1)/14,c=(j+1)*tau/82;
   b.quad(cap(a,u),cap(c,u),cap(c,v),cap(a,v),j%7?hair:shade,.76+.14*cos(j*7.31)+.05*sin(k))
  }
  thread3(b,sampleLine(11,t=>cap(a+.065*sin(PI*t),t*.93)),.00145,j%4?hair:streak,.0004,4)
 }
 b.rock(0,1.623,-.082,.083,.121,.053,shade,3);
 for(let k=-16;k<=16;k++){
  const u=k/16;
  strand(b,[[.054*u,1.526,-.114+.019*u*u],[.082*u,1.603,-.137+.048*u*u],[.071*u,1.68,-.135+.041*u*u],[.032*u,1.76,-.083]],.0062,k%5?hair:shade,.0038,10)
 }
 if(id!==5){
  b.rock(0,1.795,-.051,.061,.062,.061,hair,4);
  for(let j=0;j<17;j++){
   const a=j*tau/17;
   thread3(b,sampleLine(11,t=>[.063*sin(PI*t)*sin(a+t),1.739+t*.119,-.052+.062*sin(PI*t)*cos(a+t)]),.003,j%5?hair:streak)
  }
  for(let j=0;j<3;j++)m.cyl(0,1.768+.007*j,-.049,.064,.064,.006,j===1?accent:gold,30);
  m.bar(-.118,1.792,-.04,.109,1.809,-.04,.008,gold);
  for(let s of [-1,1])m.rock(s*.112,1.8+s*.008,-.04,.01,.012,.012,accent,2)
 }
 for(let s of [-1,1]){
  for(let j=0;j<9;j++){
   const t=j/8;
   strand(b,[[.045*s,1.724,.046],[s*(.079+.012*t),1.678,.058-.024*t],[s*(.083+.009*t),1.622,.036-.013*t],[s*(.074+t*.012),1.558+.028*t,.023+t*.009]],.008,j===2?streak:j%2?hair:shade)
  }
  if(fox||old||id===2)for(let k=0;k<10;k++){
   const x=k/10;
   strand(b,[[s*(.046+.019*x),1.714,.062],[s*(.073+.01*x),1.656,.074],[s*(.081+.01*x),1.608,.048],[s*(.083+.01*x),1.572+.012*x,.038],[s*(.087+.008*x),id===2?1.551+.018*x:1.35+.022*cos(k),id===2?.027:.066]],.0028,k%3?hair:shade)
  }
  if(fox){
   tailor(b,[[1.686,.04,.036,.068*s],[1.767,.048,.04,.095*s],[1.894,.001,.003,.129*s]],hair,.034,24);
   for(let k=0;k<13;k++){
    const u=k/6-1;
    strand(b,[[s*(.091+.042*u),1.748,.049],[s*(.103+.026*u),1.786,.044-.013*u*u],[s*.129,1.875-.037*Math.abs(u),.011]],.0069,Math.abs(u)<.73?'#b5696b':streak)
   }
   m.rock(.104*s,1.562,.011,.008,.01,.008,gold,2);
   for(let k=0;k<7;k++)m.rock(.107*s,1.554-.008*k,.013,.0036,.005,.0036,k%2?gold:pale,1);
   m.rock(.107*s,1.489,.013,.008,.019,.009,accent,3)
  }
  if(id===4){
   const horn=[[s*.068,1.718,-.022],[s*.143,1.778,-.055],[s*.206,1.829,-.097],[s*.23,1.961,-.134]];
   strand(m,horn,.024,'#b48347',.006);
   for(let j=0;j<3;j++){
    const a=horn[j+1];m.rock(...a,.012,.013,.012,'#c69851',2);
    strand(m,[a,[a[0]+s*.034,a[1]+.039,a[2]],[a[0]+s*(.068-.013*j),a[1]+.088,a[2]+.039]],.012,pale)
   }
  }
 }
 if(id===2){
  for(let k=0;k<22;k++){
   const t=k/21;
   strand(b,[[(t-.5)*.08,1.82,-.077],[(t-.5)*.125,1.737,-.181],[.06+.114*(t-.5),1.499,-.246],[.095+.085*t,1.194+.124*t+.026*cos(4*k),-.305]],.013,k%5?hair:streak)
  }
 }
 if(id===5){
  tailor(b,[[1.671,.111,.123],[1.757,.096,.112],[1.895,.084,.086]],ink,.046,36);
  for(let k=0;k<3;k++)m.box(0,1.898+.009*k,0,.256,.009,.326,k===1?gold:ink);
  for(let j=-4;j<=4;j++){
   m.cyl(j*.027,1.842,.151,.0017,.0017,.121,gold);
   for(let k=0;k<6;k++)m.rock(j*.027,1.876-k*.018,.151,.0054,.008,.006,k===5?accent:pale,1)
  }
 }
 const bandY=fox?1.655:old?1.666:1.659;
 function band(a,h){return [.109*sin(a),bandY+h+.012*(1-cos(a)),.127*cos(a)-.014]}
 for(let j=0;j<58;j++){
  const a=j*tau/58,c=(j+1)*tau/58;
  m.quad(band(a,0),band(c,0),band(c,.019),band(a,.019),accent,.94+.05*cos(j*2.7));
  if(j%2===0)m.rock(...band(a,.009),.0026,.0026,.0026,pale,1)
 }
 for(const h of [0,.019])thread3(m,sampleLine(56,t=>band(t*tau,h)),.0021,gold);
 for(let j=0;j<(fox?8:4);j++){
  const a=tau*j/(fox?8:4);
  m.rock(.013*sin(a),bandY+.011+.016*cos(a),.114,.0048,.008,.0048,gold,2,0,-a)
 }
 m.rock(0,bandY+.011,.117,.0107,.014,.0065,accent,3);
 m.rock(-.003,bandY+.017,.123,.0023,.0026,.001,pale,1)
}
function heroDress(id,torso,arms,body,broad,robe,mantle){
 const trim=['#f5c75b','#bbd9ce','#d7a356','#ffe2be','#d1a452','#b4aeca'][id];
 const lining=['#862811','#146565','#8c1d16','#642346','#224434','#2b2142'][id];
 const gem=['#dd4918','#199888','#b22419','#cd3674','#298973','#6c51be'][id];
 const armor=['#8f3321','#437b81','#384150','#782747','#4b6553','#37334f'][id];
 const ivory='#f9da99',shadow='#261e21',cloth=new Batch(),metal=new Batch();
 const plated=[2,4,5].includes(id);
 function jewel(b,x,y,z,r,side=0){
  function bead(u,v,d,w,h,l,c,a=0){
   if(side)b.rock(x+side*d,y+v,z+u,l,h,w,c,2,0,a);
   else b.rock(x+u,y+v,z+d,w,h,l,c,2,0,a)
  }
  bead(0,0,0,.94*r,.94*r,.22*r,shadow);
  const petals=[10,6,4,8,5,4][id];
  if(plated)for(let k=0;k<2;k++){
   const w=r*(.95-k*.23);
   thread3(b,sampleLine(4,t=>side?[x+side*r*.119,y+w*cos(t*tau),z+w*sin(t*tau)]:[x+w*sin(t*tau),y+w*cos(t*tau),z+r*.119]),r*.063,trim)
  }
  for(let k=0;k<petals;k++){
   const a=tau*k/petals;
   bead(.74*r*sin(a),.74*r*cos(a),r*.11,(plated?.104:.185)*r,(plated?.218:.32)*r,.117*r,k%2?trim:ivory,-a)
  }
  bead(0,0,.19*r,.65*r,.65*r,.18*r,trim);
  bead(0,0,.32*r,.47*r,.485*r,.164*r,gem);
  bead(-.16*r,.161*r,.48*r,.11*r,.1*r,.036*r,ivory)
 }
 // Overlapping breast scales following the ribcage, each hemmed and riveted.
 const chest=(x,y)=>.014+(.134-.045*(1.36-y))*Math.sqrt(Math.max(.01,1-(x/(.223*broad-.24*(1.36-y)))**2));
 if(plated)for(let j=0;j<5;j++){
  const y=1.119+.048*j;
  for(let k=-3;k<=3;k++){
   const x=k*(.042+.003*j)*broad,w=(.022+.0015*j)*broad;
   const emboss=(u,t)=>{
    const X=x+u*w,Y=y+.064*t+(.01+.006*(id===4))*u*u;
    return [X,Y,chest(X,Y)+.011*(1-t)-.005*u*u]
   };
   for(let i=0;i<6;i++){
    const a=i/3-1,c=(i+1)/3-1;
    metal.quad(emboss(a,0),emboss(c,0),emboss(c,1),emboss(a,1),armor,.82+.25*sin(i*.67)+.14*cos(k*3+j))
   }
   thread3(metal,sampleLine(6,t=>emboss(t*2-1,0)),.0021,trim);
   metal.rock(...emboss(0,.25),.0036,.0036,.0025,trim,1)
  }
 }
 // Broad crossed lapels. The pleats are shaped around the neck rather than a cylinder.
 for(let s of [1,-1]){
  function lapel(t,u){
   const y=1.413-t*.284+.016*u;
   const x=s*(.109-.21*t+.04*u);
   return [x,y,.139-.098*(1-clamp(t/.258,0,1))+.038*sin(t*2.19)+.005*cos(PI*u)-.01*u*u-.013*t*t-.009*s]
  }
  for(let j=0;j<20;j++)for(let k=0;k<12;k++){
   const a=j/20,c=(j+1)/20,u=k/6-1,v=(k+1)/6-1;
   cloth.quad(lapel(a,u),lapel(c,u),lapel(c,v),lapel(a,v),k===0?ivory:k===2||k===10?trim:k===1?shadow:lining,.96+.12*sin(k+j*.21))
  }
  for(let j=4;j<13;j++){
   const t=j/14;
   const p=(t,u)=>{const [x,y,z]=lapel(t,u);return [x,y,z+.002]};
   thread3(metal,[p(t-.026,0),p(t,.318),p(t+.026,0),p(t,-.318),p(t-.026,0)],.0015,trim,.0015,4)
  }
 }
 // Rolled scarf in overlapping bias folds.
 for(let j=0;j<4;j++){
  const at=(a,t)=>{
   const r=1+.045*sin(a*3+j*.47)+.034*sin(PI*t);
   return [(.204-.023*j-.02*t)*r*sin(a),1.382+.027*(j+t)-.033*cos(a)+.011*sin(2*a+j*.29),(.202-.018*j-.017*t)*r*cos(a)+.007]
  };
  if(j===3){
   for(let i=0;i<56;i++){
    const a=i*tau/56,c=(i+1)*tau/56,inner=a=>[.056*sin(a),1.471-.006*cos(a),.061*cos(a)];
    cloth.quad(at(a,1),at(c,1),inner(c),inner(a),lining);
   }
   thread3(metal,sampleLine(56,t=>at(t*tau,1)),.0021,trim);
   for(let j=0;j<2;j++)thread3(metal,sampleLine(48,t=>[(.07+j*.005)*sin(tau*t),1.473-.007*cos(tau*t)-.002*j,(.071+j*.006)*cos(tau*t)]),.0039,j?lining:trim)
  }
  for(let i=0;i<56;i++)for(let k=0;k<4;k++){
   const a=i*tau/56,c=(i+1)*tau/56;
   cloth.quad(at(a,k/4),at(c,k/4),at(c,(k+1)/4),at(a,(k+1)/4),j===3?robe:j===2&&id!==2?mantle:lining,.76+.23*sin(k*.92))
  }
  thread3(metal,sampleLine(54,t=>at(t*tau,0)),.0023,j===0||j===3?trim:mantle)
 }
 for(const arm of arms){
  const s=arm.s,x=.236*broad*s,plate=new Batch(),cuff=new Batch();
  // The articulated shoulder shell wraps around the deltoid. Trim and bosses move with it.
  if(!plated){
   // Embroidered shoulder capes: lotus lobes, scalloped clouds and petal tassels.
   const scallops=[6,4,0,7][id];
   const shape=(a,t)=>{
    const petals=.5+.5*cos(scallops*a),bulge=sin(PI*t);
    const w=(.105+.014*bulge)*(.42+.58*Math.sin(t*1.67));
    return [x*(.942+.224*t)+s*w*sin(a),1.45-.137*t-.066*petals*t*t+.028*sin(a)*t,.012+(w+.009)*cos(a)]
   };
   for(let i=0;i<84;i++)for(let j=0;j<12;j++){
    const a=tau*i/84,c=tau*(i+1)/84,u=j/12,v=(j+1)/12;
    plate.quad(shape(a,u),shape(c,u),shape(c,v),shape(a,v),j===10?trim:j===11?lining:mantle,.96+.16*cos(a*scallops))
   }
   plate.rock(x,1.412,.015,.086,.054,.088,mantle,4);
   for(let k=0;k<scallops;k++){
    const a=tau*k/scallops;
    for(let s of [-1,1])thread3(plate,sampleLine(14,t=>shape(a+s*sin(PI*t)*2.29/scallops,.21+.59*t)),.0028,trim,.0019);
    const [X,Y,Z]=shape(a,1);
    if(id===3){
     thread3(plate,[[X,Y,Z],[X,Y-.042,Z]],.0022,trim);
     plate.rock(X,Y-.044,Z,.007,.013,.007,gem,2)
    }
   }
   jewel(plate,x*1.123,1.348,.145,.03)
  }else{
  for(let j=0;j<3;j++){
   const shell=(a,v)=>{
    const outside=(1+sin(a))*.5;
    const r=1-.16*v+.034*cos(PI*(2*v-1));
    const w=(.114+.006*j)*r;
    const e=(id===4?.051:id===3?.03:.013)*outside*outside;
    return [x*(1.203-.082*j-.083*v)+s*w*sin(a),1.217+.062*j+.088*v+e+.013*cos(4*a)*outside,.022+(.123+.006*j)*r*cos(a)]
   };
   for(let k=0;k<42;k++)for(let l=0;l<5;l++){
    const a=k*tau/42,c=(k+1)*tau/42;
    plate.quad(shell(a,l/5),shell(c,l/5),shell(c,(l+1)/5),shell(a,(l+1)/5),l===0?lining:j===1?armor:plated?armor:mantle,.72+.18*sin(PI*l/4)+.197*j)
   }
   for(let v of [0,.149])thread3(plate,sampleLine(44,t=>shell(t*tau,v)),v?.002:.0048,trim);
   for(let k=0;k<13;k++){
    const a=-.41+k*.326;
    const curve=sampleLine(8,t=>shell(a+.302*t,.202+.314*sin(PI*t)));
    thread3(plate,curve,.0023,trim,.0023,4);
    plate.rock(...shell(a,.283),.0045,.0044,.0043,ivory,1)
   }
  }
  plate.rock(x,1.428,.013,.103,.054,.124,armor,4);
  for(let k=0;k<6;k++){
   const a=k*.016;
   strand(plate,[[x-s*.091,1.439,.099-a],[x,1.477+.005*k,.066-a],[x+s*(.104+.009*k),1.449+.008*k,.038-a],[x+s*(.131+.007*k),1.449+.014*k,.009-a]],.009,k===0||k===5?trim:armor,.0009,9)
  }
  jewel(plate,x+s*.037,1.37,.157,.038);
  jewel(plate,x*1.06+s*.116,1.39,.014,.038,s);
  }
  const upper=smoothHero(plate,plated?.4:.73,plated?.47:.07);
  upper.position.set(-x,-1.37,0);arm.upper.add(upper);
  for(let j=0;j<6;j++){
   const y=.947+.021*j,w=.063+.0026*j,X=x*(1.337+j*.009),z=.102-.009*j;
   tailor(cuff,[[y,w,w,X,z],[y+.006,w+.001,w+.001,X,z],[y+.023,w+.003,w+.003,X,z-.01]],[j%2===0?trim:lining,armor],.011,18)
  }
  for(let j=0;j<4;j++)cuff.rock(x*1.365+s*.075,.979+.022*j,.094-.011*j,.004,.005,.005,trim,2);
  const wrist=smoothHero(cuff,.39,.26);wrist.position.set(-x*1.38,-1.103,-.045);arm.lower.add(wrist)
 }
 for(let j=-6;j<=6;j++){
  const a=.219*j;
  metal.rock(.182*sin(a),1.04,.16*cos(a),.014,.021,.008,trim,2,a);
  metal.rock(.187*sin(a),1.04,.166*cos(a),.008,.011,.005,lining,1,a)
 }
 jewel(metal,0,1.041,.185,.047);
 if(id===0){
  for(let k=0;k<40;k++){
   const a=tau*k/40;
   metal.rock(.205*sin(a),1.306-.143*cos(a),.214*cos(a),.018,.019,.02,k%5?'#713721':gold,3)
  }
  jewel(metal,0,1.124,.215,.039)
 }else if(id===1||id===3){
  for(let j=0;j<3;j++)thread3(metal,sampleLine(28,t=>[(t-.5)*.341,1.4-(.131+j*.022)*sin(t*PI),.09+.094*sin(t*PI)]),.0021,trim);
  jewel(metal,0,1.22,.187,.038)
 }else{
  jewel(metal,0,1.278,.192,.046);
  for(let s of [-1,1])for(let j=0;j<4;j++)
   strand(metal,[[s*.034,1.263,.184],[s*.091,1.266+.015*j,.153],[s*(.136+.009*j),1.289+.019*j,.134],[s*.174,1.307+.022*j,.108]],.006,j%2?trim:armor)
 }
 if(id===2)for(let k=0;k<2;k++){
  const point=(t,v)=>[-.054-.391*t,1.667-.331*t+.04*sin(8*t+k*2)+v,-.123-.145*t+.028*cos(t*12+k)];
  for(let i=0;i<28;i++){
   const l=i/28,h=(i+1)/28;
   body.quad(point(l,0),point(l,.027),point(h,.027),point(h,0),lining)
  }
 }
 torso.add(smoothHero(cloth,.71));torso.add(smoothHero(metal,.348,.47))
}
// Stitchwork follows the same moving cloth vertices as the cape, including at a gallop.
function heroEmbroidery(b,id,point,rows,cols){
 const trim=['#f0c467','#daead3','#d9a850','#ffcbaf','#cda658','#cbc2ec'][id];
 const light=['#a44920','#448585','#ffcd8b','#e581ac','#87b693','#ae95c9'][id];
 const path=(n,f,r=.004,c=trim)=>{
  thread3(b,sampleLine(n,t=>{
   const [x,y]=f(t),p=point(y*rows,x*cols);
   p[2]-=.006;
   return p
  }),r,c,r,4)
 };
 for(let v of [.011,.026,.953])path(38,t=>[t,v],.0033);
 for(let s of [-1,1]){
  for(let k=0;k<8;k++){
   path(8,t=>[.5+s*(.377+.025*sin(tau*t)),.092+.093*(k+t)],.0031);
   path(6,t=>[.5+s*(.33+.021*cos(tau*t)),.14+.093*(k+t)],.0027,light)
  }
  path(23,t=>[.5+s*(.225*sin(PI*t)),.549+.272*t],.004)
 }
 const radial=(a,r)=>[.5+r*sin(a),.355-.621*r*cos(a)];
 for(const r of [.139,.164,.302])path(62,t=>radial(tau*t,r),.0033);
 const count=[8,8,6,9,7,5][id];
 for(let j=0;j<count;j++){
  const a=tau*j/count;
  for(let s of [-1,1])path(12,t=>radial(a+s*.34*sin(PI*t)*tau/count,.09+.178*t),.0041);
  path(11,t=>radial(a-.3+.28*t,.188+.04*sin(PI*t)),.003,light)
 }
 for(let j=0;j<3;j++)path(32,t=>radial(tau*t+j*2.094,.016+.081*t),.005,light)
}
