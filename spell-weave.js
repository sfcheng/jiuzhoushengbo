'use strict';
// Project carved details onto the terrain without adding hundreds of rings.
const spellPrints=new Map();
function spellPrint(school){
 if(spellPrints.has(school))return spellPrints.get(school);
 const c=document.createElement('canvas');c.width=c.height=1024;
 const d=c.getContext('2d');
 d.translate(512,512);d.fillStyle=d.strokeStyle='white';d.lineJoin='round';
 function circle(r,w){d.beginPath();d.arc(0,0,r,0,tau);d.lineWidth=w;d.stroke()}
 function rotate(n,fn){
  d.save();for(let i=0;i<n;i++){fn(i);d.rotate(tau/n)}d.restore()
 }
 function line(w,...pts){
  d.beginPath();d.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)d.lineTo(pts[i],pts[i+1]);d.lineWidth=w;d.stroke()
 }
 circle(493,3);circle(477,6);circle(363,4);circle(352,2);
 rotate(96,i=>line(i%4?2:5,0,476,0,i%4?492:501));
 rotate(8,i=>{
  if(school===1){
   for(let j=0;j<3;j++){
    const y=392+j*28;
    if(i&(1<<j)){line(14,-72,y,-11,y);line(14,11,y,72,y)}else line(14,-72,y,72,y)
   }
  }else{
   d.font='bold 76px KaiTi,serif';d.textAlign='center';
   d.fillText(['般若波羅蜜多真言','','風林火山陰雷劍心','花月迷離虛實相生','龍虎朱雀玄武麒麟','幽冥輪迴生死無常','天地玄黃宇宙洪荒'][school][i],0,-394);
   for(const s of [-1,1])line(4,47*s,-421,105*s,-407,146*s,-377)
  }
 });
 if(school===0||school===3){
  rotate(school===0?16:9,()=>{
   for(const s of [-1,1]){
    d.beginPath();d.moveTo(0,-330);d.bezierCurveTo(6*s,-290,167*s,-246,0,-82);d.stroke();
    d.beginPath();d.moveTo(0,-305);d.quadraticCurveTo(85*s,-201,0,-119);d.stroke()
   }
  })
 }else if(school===1||school===2){
  circle(196,6);circle(206,2);
  d.beginPath();d.arc(0,0,182,-PI/2,PI/2);d.arc(0,91,91,PI/2,-PI/2);d.arc(0,-91,91,PI/2,-PI/2,true);d.fill();
  for(const s of [-1,1]){
   d.globalCompositeOperation=s===1?'destination-out':'source-over';
   d.beginPath();d.arc(0,s*91,22,0,tau);d.fill()
  }
  d.globalCompositeOperation='source-over';
  rotate(8,()=>{line(4,-103,-257,0,-333,103,-257,0,-219,-103,-257);line(6,0,-314,0,-273)})
 }else{
  rotate(school===4?4:6,()=>{
   for(const s of [-1,1]){
    line(8,0,-324,s*127,-221,s*57,-240,s*63,-187,0,-74);
    line(3,0,-294,s*36,-260,s*16,-224,0,-142)
   }
  })
 }
 const t=new T.CanvasTexture(c);t.userData.shared=true;spellPrints.set(school,t);return t
}

// UVs follow a curved surface in world space. Advect fine filaments in a
// wider stream, with a sharp gathering tip and an irregular fading tail.
const silkVertex=`
 varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const silkFragment=`
 varying vec2 st;
 uniform float phase,seed,power;
 uniform vec3 tint,edge;
 float hash(vec2 f){
  vec3 p=fract(f.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 float cloud(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
 }
 void main(){
  float x=st.x,y=st.y;
  vec2 p=vec2(x*5.-phase*5.,y*6.+seed);
  float n=cloud(p)+.47*cloud(p*2.04)+.18*cloud(p*5.);
  float w=y-.45+(n-.8)*.33+.063*sin(14.*x+phase*8.);
  float a=smoothstep(0.,.15,x)*(1.-smoothstep(.76,1.,x))*sin(y*3.14159);
  float t=exp(-abs(w)*29.);
  vec3 flow=tint*(.23+.85*n)*exp(-abs(w)*5.)+edge*t*1.25;
  gl_FragColor=vec4(flow,a*power);
 }`;
function spellRibbon(group,tracks,fn,ink,light,a,b,power,move){
 const uniforms={phase:{value:0},seed:{value:a*153},power:{value:0},tint:{value:new T.Color(ink)},edge:{value:new T.Color(light)}};
 const mesh=new T.Mesh(reliefSurface(fn,68,9),new T.ShaderMaterial({
  uniforms,vertexShader:silkVertex,fragmentShader:silkFragment,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true
 }));
 group.add(mesh);
 tracks.push(t=>{
  const u=(t-a)/(b-a);mesh.visible=u>0&&u<1;if(!mesh.visible)return;
  uniforms.phase.value=u;uniforms.power.value=power*Math.min(1,u*6,(1-u)*4);
  move(mesh,u)
 });
 return mesh
}
function spellSeal(group,tracks,school,color,p,r,wall=false,a=0,b=.94){
 const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({
  color,map:spellPrint(school),transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }));
 group.add(m);m.position.copy(p);m.rotation.x=wall?0:-PI*.5;
 tracks.push(t=>{
  const u=(t-a)/(b-a);m.visible=u>0&&u<1;if(!m.visible)return;
  m.scale.setScalar(.52+.46*easeSlope(u*4)+u*.08);
  m.rotation.z=(wall?-.47:.72)*u;
  m.material.opacity=(wall?.77:1.44)*Math.min(u*5,1,(1-u)*3.8)
 });
 return m
}

// A spirit uses a private copy of the bind geometry. Its silhouette shines
// through a drifting veil. Never change a live unit's material or skeleton.
function spellSpirit(group,tracks,ready,ink,light,a,b,height,move,run){
 const root=new T.Group();group.add(root);
 const uniforms={phase:{value:0},tint:{value:new T.Color(ink)},edge:{value:new T.Color(light)}};
 group.userData.pending=(group.userData.pending||0)+1;
 let built=false,stride;
 ready.then(parts=>{
  if(!group.parent||!parts)return;
  const bounds=new T.Box3(),form=run?wildUnit(run.key):new T.Group();root.add(form);
  const sources=run?form.children.filter(m=>m.isSkinnedMesh):[parts].flat();
  for(const src of sources){
   if(!src?.geometry)continue;
   const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:true,uniforms,
    vertexShader:`
     varying vec3 n,v,p;
     #include <skinning_pars_vertex>
     void main(){
      vec3 transformed=position,objectNormal=normal;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vec4 q=modelViewMatrix*vec4(transformed,1.);
      p=position;v=-q.xyz;n=normalMatrix*objectNormal;gl_Position=projectionMatrix*q;
     }`,
    fragmentShader:`
     varying vec3 n,v,p;uniform vec3 tint,edge;uniform float phase;
     void main(){
      vec3 unit=normalize(n);
      float rim=pow(1.-abs(dot(unit,normalize(v))),2.);
      float key=max(dot(unit,normalize(vec3(-.51,.82,.4))),0.);
      float f=sin(24.*p.y+sin(p.x*14.+p.z*6.)-phase*14.);
      vec3 col=tint*(.19+key*.87+f*.09)+edge*(rim*1.77+pow(key,6.)*.42);
      gl_FragColor=vec4(col,min(.85,min(phase*4.,(1.-phase)*4.)));
     }`
   });
   if(run){
    src.castShadow=src.receiveShadow=false;src.renderOrder=-1;
    src.material=mat;src.userData.ownsFinish=true;continue
   }
   const g=src.geometry.clone();g.computeBoundingBox();bounds.union(g.boundingBox);
   const m=new T.Mesh(g,mat);m.renderOrder=-1;form.add(m)
  }
  if(run){
   form.scale.setScalar(height);stride=walkCycle(form,run.path);built=true;return
  }
  if(bounds.isEmpty())return;
  form.position.copy(bounds.getCenter(vec())).multiplyScalar(-1);form.position.y=-bounds.min.y;
  root.scale.setScalar(height/(bounds.max.y-bounds.min.y));built=true
 }).catch(e=>console.warn('Spirit unavailable',e)).finally(()=>group.userData.pending--);
 tracks.push(t=>{
  const u=(t-a)/(b-a);root.visible=built&&u>0&&u<1;
  if(root.visible){uniforms.phase.value=u;if(stride)stride.pose(u);else move(root,u)}
 })
}
function weaveSpell({id,group,party,multi,tracks,step,rng,part,metal,haze,plume,orb,ink,light,center,origin,wave}){
 const school=Math.floor(id/5),beats=spellBeats[id];
 const silk=(fn,a,b,power,move,col=ink,edge=light)=>spellRibbon(group,tracks,fn,col,edge,a,b,power,move);
 const seal=(p,r,wall=false,a,b)=>spellSeal(group,tracks,school,ink,p,r,wall,a,b);
 const spirit=(model,a,b,h,move,run)=>spellSpirit(group,tracks,model,ink,light,a,b,h,move,run);
 const spiral=(p,r,h,w,start,end,offset,turn,power=1,col=ink)=>{
  silk((x,y)=>{
   const q=x*turn+offset,d=r*(.81+.28*sin(PI*x)+.19*y);
   return [sin(q)*d,x*h+(y-.5)*w,cos(q)*d]
  },start,end,power,(m,u)=>{
   m.position.copy(p);m.rotation.y=u*turn*.65;
   m.scale.setScalar(.63+.37*step(u,0,.3)+.11*u)
  },col)
 };
 if([0,1,4,5,6,8,12,14,15,18,20,21,25,27,29].includes(id)){
  for(const p of multi)seal(vec(p.x,.172,p.z),multi.length>1?1.42:2.06)
 }
 if([3,4,5,9,12,14,19,25,27].includes(id))seal(vec(0,id===4?2.36:1.65,id===4?-3.25:-1.58),id===4?2.07:1.59,true,.022,.89);
 // Sparks radiate from the successive actual strikes, then fall with gravity.
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:light,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),beats.length*53);
 const obj=new T.Object3D();
 sparks.material.color.multiplyScalar(2.72);sparks.frustumCulled=false;group.add(sparks);
 const flecks=Array.from({length:sparks.count},(_,k)=>{
  const j=k%beats.length,p=multi[j%multi.length],q=rng()*tau,r=.47+1.99*rng();
  return {p,at:beats[j]+rng()*.043,dx:sin(q)*r,dz:cos(q)*r,dy:.5+rng()*2.22,w:.004+rng()*.013}
 });
 tracks.push(t=>{
  let n=0;
  for(const {p,at,dx,dz,dy,w} of flecks){
   const u=(t-at)/.31;if(u<=0||u>=1)continue;
   const v=1-(1-u)**2,base=[1,2,8,21,23].includes(id)?.22:1.12;
   obj.position.set(p.x+v*dx,base+v*dy-2.41*u*u,p.z+v*dz);
   if(obj.position.y<.15)continue;
   obj.lookAt(obj.position.x+dx*(1-u),obj.position.y+dy*(1-u)-2.41*u,obj.position.z+dz*(1-u));
   obj.scale.set(w,w,w*(1+6*(1-u))).multiplyScalar(1-u);obj.updateMatrix();sparks.setMatrixAt(n++,obj.matrix)
  }
  sparks.count=n;sparks.instanceMatrix.needsUpdate=true
 });
 // Falling cherry blossoms, lofted leaves, or a rain of sutra light.
 if([0,2,4,6,11,19].includes(id)){
  const leaf=id===6||id===11;
  const geo=reliefSurface((x,y)=>[(x-.5)*sin(y*PI),y*1.64,.29*y*y+.21*sin(x*PI)],6,7);
  const petals=new T.InstancedMesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,color:leaf?'#88be5a':'#ffb7a1',
   emissive:leaf?'#324b03':'#b23536',emissiveIntensity:.62}),96);
  group.add(petals);petals.frustumCulled=false;
  const drift=Array.from({length:96},()=>[rng(),rng()*tau,.53+rng()*(multi.length>1?3:1.83),.037+rng()*.07]);
  tracks.push(t=>{
   drift.forEach(([lag,q,r,w],j)=>{
    const u=clamp((t-.38*lag)/.62,0,1),ang=q+(leaf?6:1.7)*u;
    obj.position.set(r*sin(ang),leaf?.15+2.9*u:3.9-3.85*u+.18*cos(12*u+q),r*cos(ang));
    obj.rotation.set(6*u+q,q+10*u,3*ang);obj.scale.setScalar(w*sin(u*PI));
    obj.updateMatrix();petals.setMatrixAt(j,obj.matrix)
   });
   petals.instanceMatrix.needsUpdate=true
  })
 }
 if([0,2,4].includes(id))for(const p of multi){
  for(let j=0;j<8;j++){
   const a=j*PI/4,r=.72+rng()*.47,h=2.12+rng()*2.46;
   silk((x,y)=>[.52*(y-.5),h*x,.12*sin(x*5)],.04+rng()*.24,.8+rng()*.19,.41,(m,u)=>{
    m.position.set(p.x+r*sin(a),.14,p.z+r*cos(a));m.rotation.y=.23*sin(a);m.scale.y=step(u,0,.47)
   },id===2?'#48ffd0':ink)
  }
  for(const t of beats)wave(p.x,p.z,1.55,t,t+.32)
 }
 if(id===0)spiral(center,1.18,2.08,.58,.03,.87,0,6.3,.7);
 if(id===4){
  const b=new Batch();buddha(b);const body=b.mesh();
  const figure=metal(part(body.geometry,'#ffe39f',.93,.04,.97,(m,u)=>{
   m.position.set(0,-.33+.61*step(u,0,.4),-2.34);m.scale.setScalar(.49+.074*step(u,0,.42))
  },true),'#ff8612',.24);figure.material.vertexColors=true;figure.material.side=T.FrontSide;body.material.dispose();
  haze(()=>vec(0,2.86,-2.98),6.1,'#ffab25',0,.94,1)
 }
 if(id===3||id===22||id===24){
  const lion=id===3,charge=id===24;
  const pack=charge?['wolf','rank42','rank43']:[lion?'lion':'rank42'];
  pack.forEach((key,j)=>{
   const source=lion?loadMount(0).then(root=>{
    const parts=[];root.traverse(m=>{if(m.isSkinnedMesh)parts.push(m)});return parts
   }):wildAsset(key).ready;
   if(charge){
    const side=j-1;
    const path=[vec(side*1.41,.16,-4.46),vec(side*2.25,.16,1.84)];
    spirit(source,.025+j*.066,.784+j*.091,[1.32,1.26,1.14][j],null,{key,path})
   }else{
    spirit(source,.025,.82,2.02,(m,u)=>{
     const v=step(u,.02,.86);
     m.position.set(-1.68+v*2.21,.42+.23*sin(PI*u),-2.64+1.35*v);
     m.rotation.set(-.22*sin(u*PI),1.19-u*.66,.05*cos(PI*u))
    })
   }
  });
  for(const s of [-1,1])spiral(center,1.72,1.24,.87,.1,.8,s*1.57,4.3,.72)
 }
 // Scarlet paper strips burn away after the thunder bearer releases the seal.
 if([5,7,9].includes(id)){
  const c=document.createElement('canvas');c.width=128;c.height=384;
  const d=c.getContext('2d');d.fillStyle='#b1230a';d.fillRect(0,0,128,384);
  d.strokeStyle=d.fillStyle='#ffdd79';d.lineWidth=5;d.strokeRect(7,7,114,370);
  d.font='bold 91px KaiTi,serif';d.textAlign='center';
  [...'敕雷令'].forEach((ch,j)=>d.fillText(ch,64,109+j*107));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  for(let j=0;j<7;j++){
   const strip=reliefSurface((x,y)=>[(x-.5)*.28,(.5-y)*.94,.15*sin(y*5+j)],5,24);
   const tag=part(strip,'#fff4bd',.97,j*.014,.62+j*.038,(m,u)=>{
    const a=j*tau/7+2.1*u,r=1.55+.56*u;
    m.position.set(r*sin(a),.96+1.38*sin(PI*u)+.38*cos(a),r*cos(a));m.rotation.set(.32*cos(a),a,.31*sin(8*u+j))
   },true);
   tag.material.map=tag.material.emissiveMap=tex;tag.material.emissive.set('#ffc461');tag.material.emissiveIntensity=1.3
  }
  for(const p of multi)haze(()=>vec(p.x,3.1,p.z),4.2,'#485eca',.01,.81,.6)
 }
 if([6,11,12,15,26].includes(id)){
  const web=id===15,cold=id===26;
  for(let j=0;j<(web?7:id===12?1:3);j++){
   const q=j*tau/(web?7:id===12?1:3),sign=id===12&&j===1?-1:1;
   spiral(center,web?.79:1.13+.16*j,web?1.87:2.35,web?.17:.67,.012+j*.023,.92,q,sign*(web?8.9:7.1),web?.74:id===12?.56:.76,j===1?(cold?'#69d9ff':'#ffbd79'):ink)
  }
  if(web)for(let j=0;j<9;j++){
   const q=j*tau/9;
   silk((x,y)=>{
    const r=2.41-x*2,angle=q+x*.89;
    return [r*sin(angle),1.87*x*x+(y-.5)*.17,r*cos(angle)]
   },.08,.94,1.92,(m,u)=>{m.position.copy(center);m.scale.y=step(u,0,.42)})
  }
  if(id===11)for(let j=0;j<3;j++){
   const p=vec(-2.6,1.22+j*.24,.26+j*.46);
   silk((x,y)=>[x*4,(y-.5)*.23,0],.23+j*.09,.59+j*.09,1.23,(m,u)=>{m.position.copy(p);m.position.x+=6*u-3},'#fac665')
  }
 }
 if(id===8||id===14){
  for(const p of multi)spiral(p,1.2,2.53,.31,.09,.8,.4,-6.27,.84);
  if(id===14)for(const q of [0,PI])spiral(vec(0,2.4,-.7),2.8,.61,.71,.01,.71,q,4.7,.81,'#f93e12')
 }
 if([10,12,13,28].includes(id)){
  const long=id===13,ghost=id===28;
  beats.forEach((a,j)=>{
   const dir=j%2?-1:1,theta=long?.1*(j-1):j===2?0:dir*(ghost?1.05:.69);
   silk((x,y)=>{
    const q=(x-.5)*3.5;
    return [(long?3.74:1.98)*sin(q),(.54-y)*(long?1.22:.9),1.29*cos(q)-.37*y]
   },a-.078,a+.178,1.58,(m,u)=>{
    m.position.set(0,1.31+(j-1)*.23,.32);
    m.rotation.set(0,dir*(step(u,0,.61)-.5)*1.38,theta,'ZXY');m.scale.setScalar(.86+.31*u)
   },ghost&&j%2?'#b42dff':ink)
  })
 }
 if([10,21,26].includes(id)){
  const frost=id===26,smash=id===10;
  for(let j=0;j<30;j++){
   const q=j*2.4,h=rng(),s=.075+rng()*.17;
   const shard=smash?new T.BoxGeometry(.87,1,.16):new T.OctahedronGeometry(1);
   metal(part(shard,frost?'#a2e7ff':smash?'#ebba74':'#438069',.94,.09+.1*h,.88,(m,u)=>{
    const v=smash?step(u,.41,.99):step(u,0,.45),r=smash?.67+1.81*v:1.94-1.13*v;
    m.position.set(r*sin(q),.21+(smash?h*1.45+sin(v*PI):h*v*1.77),.25+r*cos(q));
    m.rotation.set(v*4,q+u*2,.3+v*7);m.scale.set(s,s*(frost?2.04:1.22),s*.72)
   },true),frost?'#3289cd':ink,.23)
  }
 }
 if(id===16){
  for(let j=0;j<5;j++){
   const a=tau*j/5;
   const path=u=>{const r=1.93*(1-step(u,.31,.96)),q=a+u*5;return vec(r*sin(q),.51+.81*u+.39*sin(a+6*u),.25+r*cos(q))};
   orb(path,.022+j*.05,.69+j*.05,.193);
   spiral(center,1.31,1.17,.57,.05+j*.038,.76,a,3.25,.86,j%2?ink:'#ff3a84')
  }
 }
 if(id===17){
  for(const s of [-1,1]){
   spirit(wildAsset(party[0].rig.unit).ready,.03,.96,2.06,(m,u)=>{
    m.position.set(s*1.93*step(u,0,.38),.16+.12*sin(u*PI),-.61+.48*cos(u*6));
    m.rotation.y=-s*.62
   });
   spiral(vec(1.85*s,.19,-.67),.84,2.1,.66,.16,.89,s,6*s,.9)
  }
 }
 if(id===18){
  for(const s of [-1,1]){
   silk((x,y)=>[-2.2*x,.46+(1.53+.8*s)*sin(PI*x)+(y-.5)*.94,.25-.9*x+.72*s*sin(PI*x)],.17,.79,1.6,
    (m,u)=>{m.scale.y=.64+.42*sin(PI*u)},s===1?ink:'#f94580')
  }
  for(const p of multi)spiral(p,.83,2.7,.51,.09,.91,.41,6.27)
 }
 if(id===19){
  for(let j=0;j<4;j++)wave(0,.25,3.48,.025+j*.074,.56+j*.076);
  for(const s of [-1,1])spiral(center,2.8,.47,.32,.04,.94,s*1.56,5.1,.72,'#65c6ff')
 }
 if(id===20||id===23){
  for(const k of beats)wave(0,.25,id===23?3.55:1.6,k,k+.39);
  if(id===20)seal(vec(0,1.29,-.68),1.18,true,.08,.89)
 }
 if(id===25){
  const lamp=u=>vec(1.27-.26*u,1.73+.63*sin(PI*u),.48);
  function piece(geo,y,color,angle=0,offset=0){
   const m=part(geo,color,.99,.01,.95,(m,u)=>{
    const q=angle+u*1.62;
    m.position.copy(lamp(u)).add(vec(offset*sin(q),y,offset*cos(q)));m.rotation.y=q
   },true);
   metal(m,'#05c5b5',.2)
  }
  for(let j=0;j<6;j++)piece(new T.CylinderGeometry(.026,.028,.87,6),0,'#d8b66a',j*PI/3,.36);
  for(const s of [-1,1]){
   piece(new T.CylinderGeometry(.434,.434,.095,6),s*.42,'#deaa54');
   piece(new T.CylinderGeometry(s>0?.09:.51,s>0?.51:.09,.203,6),s*.56,'#242c43');
   piece(new T.SphereGeometry(.07,12,8),s*.69,'#ffcc69')
  }
  orb(lamp,.01,.95,.175);
  for(let j=0;j<4;j++)silk((x,y)=>{
   const q=x*6+j*PI/2;
   return [x+.81*(1-x)*cos(q),.46+x*1.84+(y-.5)*.58,.51+.82*(1-x)*sin(q)]
  },.13+j*.046,.85,j%2?.72:1.15,(m,u)=>{m.scale.y=.82+.18*sin(PI*u)},'#05efc6')
 }
 if(id===27){
  for(const p of multi)wave(p.x,p.z,2.45,.21,.7);
  const drop=(m,u)=>m.position.set(0,1.07+1.25*(1-step(u,0,.29)),1);
  metal(part(new T.TorusGeometry(.244,.052,9,30),'#d6ac65',1,.31,.96,(m,u)=>{drop(m,u);m.position.y+=.21},true),ink);
  metal(part(new T.CylinderGeometry(.32,.32,.18,8),'#dbb66d',1,.31,.96,(m,u)=>{drop(m,u);m.rotation.x=PI*.5},true),ink);
  const sigil=seal(vec(0,1.07,1.101),.27,true,.4,.94);
  sigil.material.color.set(light).multiplyScalar(2.4)
 }
 if(id===29){
  const spectres=['rank50','rank54','rank57'];
  for(let j=0;j<3;j++){
   const p=multi[j];
   spirit(wildAsset(spectres[j]).ready,.04+j*.09,.78+j*.08,2.32,(m,u)=>{
    m.position.set(p.x+.68*cos(u*4),.51+.73*u,p.z-1.61+1.15*u);m.rotation.y=-.54*sin(u*3)
   });
   for(let k=0;k<3;k++){
    const q=k*tau/3;
    spiral(p,.94,2.74,.54,.04+k*.07,.93,q,4.9,.73);
    orb(u=>vec(p.x+sin(q+u*4),.21+u*2.31,p.z+cos(q+u*4)),.04+k*.07,.91,.105)
   }
  }
 }
 if(id===30){
  const start=vec(-3.15,2.59,-.31);
  const path=u=>start.clone().lerp(origin,step(u,.07,.49));
  orb(path,.03,.56,.168);wave(0,.25,2.2,.3,.75);
  for(const s of [-1,1])silk((x,y)=>{
   const p=start.clone().lerp(origin,x),r=(.49-y)*.42+.17*s*sin(12*x)*sin(x*PI);
   return [p.x,p.y+r,p.z+r*cos(x*8)]
  },.12,.52,1.87,(m,u)=>{
   const k=step(u,0,.42);m.position.copy(start).multiplyScalar(1-k);m.scale.setScalar(k)
  });
  haze(()=>origin,2.95,light,.27,.5,1.31);plume(origin,.29,1.24,14,ink)
 }
}

// Only a live battle registers this callback. Quick resolution stays headless.
// Keep both endpoints at their cast-time positions even if the AI moves next.
function battleCast(f,target,from){
 const group=new T.Group(),tracks=[],id=[0,18,11,17,24,25][f];
 const end=bPoint(target),start=bPoint(from);
 const points=f===4?allies(BT,target).map(bPoint):f===1?[end,start]:[end];
 const [ink,light]=spellPalette[f];
 for(const [j,p] of points.entries()){
  const lag=f===4?j*.028:0;
  spellSeal(group,tracks,f,light,p.clone().add(vec(0,.051,0)),.87,false,lag,.81+lag);
  const count=f===4?1:f===0?8:3;
  for(let k=0;k<count;k++){
   const angle=k*tau/count;
   spellRibbon(group,tracks,(x,y)=>{
    const q=angle+x*(f===0?.41:f===3?7.8:4.9),width=y-.5;
    const r=f===0?.14+.77*x:.76+.14*sin(x*PI);
    return [sin(q)*r+width*.52*cos(q),x*(f===0?.92:f===4?1.33:2.19)+width*.47,cos(q)*r-width*.52*sin(q)]
   },ink,light,lag,.82+lag,1.13,(m,u)=>{
    m.position.copy(p);m.rotation.y=u*(f===0?.52:f===5?-4:4);
    m.scale.y=.32+.78*sin(PI*u);m.position.y+=f===5?u*.75:0
   })
  }
 }
 if(f===1||f===2){
  // Auto orders can go directly into an attack before the next UI refresh.
  chars[target.id].position.copy(end);
  if(f===1)chars[atCell(BT,from).id].position.copy(start);
  for(const s of [-1,1]){
   const a=s>0||f===2?start:end,b=a===start?end:start;
   spellRibbon(group,tracks,(x,y)=>{
    const p=a.clone().lerp(b,x);
    return [p.x,.53+(.6+s*.36)*sin(PI*x)+(y-.5)*.5,p.z]
   },ink,light,0,.63,1.53,(m,u)=>{
    const scale=easeSlope(u*4);m.position.copy(a).multiplyScalar(1-scale);m.scale.setScalar(scale)
   })
  }
 }
 const source=new T.PointLight(ink,0,3.4);source.position.copy(end).add(vec(0,1.24,.59));group.add(source);
 tracks.push(t=>source.intensity=sin(t*PI)**2*3+spellBeats[id].reduce((v,a)=>v+5*Math.exp(-Math.abs(t-a)*28),0));
 const casts=stage.userData.casts??=[];
 stage.add(group);casts.push({group,id,tracks});
 gameAudio.silenceCast()
}
function animateCasts(ms){
 const casts=stage.userData.casts;
 if(!casts?.length)return;
 for(let k=casts.length-1;k>=0;k--){
  const cast=casts[k],{group,id,tracks}=cast;
  cast.start??=ms;
  const elapsed=ms-cast.start,t=spellMotion*elapsed/spellPeriod(id);
  if(t>=1){stage.remove(group);clean(group);casts.splice(k,1);continue}
  if(k===casts.length-1)gameAudio.incantation(id,elapsed/1000);
  for(const pose of tracks)pose(t)
 }
}

