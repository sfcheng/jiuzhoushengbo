// Dao weapon trails live in world space. Sample the posed rig once after
// approach and pivot, so a slow frame cannot leave gaps in a fast cut.
function kunlunBlast(start,end,f,world){
 const o=new T.Group(),{m,projectile}=f,r=m.rig,k=+r.unit[5];
 world.add(o);
 const target=end.clone();target.y+=f.hitHeight??kunlunHeight[k];
 const up=vec(0,1,0),forward=end.clone().sub(start).normalize();
 const right=up.clone().cross(forward).normalize();
 const tint=new T.Color([0xff7634,0xff4922,0xff8118,0x1dcfff,0x8664ff,0x47ffbd,0xffbc37][k]);
 const anchor=r.whisk?.[2]||r.weaponArm.grip.mesh;
 const tip=r.whisk?vec(-.034,-.418,-.043):vec(0,[.888,.798,.642,1.078,.858,.428,.766][k],0);
 const clock={value:0},updates=[];
 const add=x=>{o.add(x);return x};
 const bright={transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide};
 // x encodes time of passage, y runs from the soft inside edge to the
 // white cutting edge. Fine parallel filaments dissolve into the tail.
 function stroke(samples,life,strength=1){
  const pos=[],uv=[],faces=[];
  for(const [time,inside,outside] of samples){
   const j=pos.length/3;
   if(j)faces.push(j-2,j-1,j,j,j-1,j+1);
   pos.push(...inside.toArray(),...outside.toArray());uv.push(time,0,time,1)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);
  const material=new T.ShaderMaterial({...bright,uniforms:{clock,tint:{value:tint},life:{value:life},gain:{value:strength}},
   vertexShader:`varying vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float clock, life, gain;
    uniform vec3 tint; varying vec2 v;
    void main(){
     float a=(clock-v.x)/life;
     if(a<0.||a>1.)discard;
     float w=v.y+.019*sin(81.*v.x+6.*v.y);
     float rim=exp(-48.*abs(w-.91));
     float lace=pow(.5+.5*sin(w*42.+v.x*71.),10.);
     float light=(.44+.23*lace)*w*w+1.28*rim+.22*exp(-32.*abs(w-.65));
     float fade=(1.-smoothstep(.05,1.,a))*(1.-smoothstep(.94,1.,v.y));
     gl_FragColor=vec4(mix(tint,vec3(1.),.86*rim+.24*w),gain*fade*light);
    }`
  });
  add(new T.Mesh(geo,material))
 }
 // Two crossing tapered sections keep the luminous core visible from above.
 function filament(points,width,life,gain=1){
  for(const n of [up,right]){
   stroke(points.map(([t,p],i)=>{
    const w=width*(.2+.8*sin(PI*i/(points.length-1)));
    return [t,p.clone().addScaledVector(n,-w),p.clone().addScaledVector(n,w*.24)]
   }),life,gain)
  }
 }
 function flare(){
  const node=add(new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...bright,
   uniforms:{tint:{value:tint}},
   vertexShader:`varying vec2 v;
    void main(){v=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
     p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec2 v;uniform vec3 tint;
    void main(){float d=length(v);float h=exp(-d*10.);
     float star=exp(-110.*min(abs(v.x),abs(v.y)))*exp(-7.*d);
     gl_FragColor=vec4(mix(tint,vec3(1.),min(1.,h*2.)),(1.6*h+star)*(1.-smoothstep(.3,.5,d)));}`
  })));
  node.frustumCulled=false;
  return node
 }
 function cast(from){
  if(k===4){
   // Split a leader into short forks, then strike vertically through it.
   function bolt(a,b,n,time,duration,size,branch){
    const path=[];
    for(let i=0;i<=n;i++){
     const u=i/n,t=time+duration*u,p=a.clone().lerp(b,u);
     const jitter=sin(PI*u)*(branch?.18:.077);
     p.addScaledVector(right,jitter*sin(i*43.21)).addScaledVector(up,jitter*cos(i*8.47)).addScaledVector(forward,jitter*sin(i*9.08));
     path.push([t,p]);
     if(branch&&i%7===4)bolt(p,p.clone().addScaledVector(right,i%2?.57:-.48).addScaledVector(up,-.52),7,t,.034,.039,false)
    }
    filament(path,size,branch?.356:.164,1.85)
   }
   bolt(from,target,Math.min(64,14+Math.ceil(from.distanceTo(target)*3)),.29,.26,.118,true);
   bolt(target.clone().addScaledVector(up,3.6),target,23,.482,.068,.224,true);
   bolt(target,end,9,.55,.036,.108,false);
   return
  }
  const array=k===6;
  const center=start.clone().addScaledVector(up,1.47).addScaledVector(forward,.31);
  if(array){
   const halo=add(new T.Group());
   halo.position.copy(center);halo.quaternion.setFromUnitVectors(vec(0,0,1),forward);
   const gold=new T.MeshBasicMaterial({...bright,color:0xffbc43});
   for(const radius of [.48,.79,.844])halo.add(new T.Mesh(new T.RingGeometry(radius,radius+.012,96),gold));
   const ticks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),gold,64);
   const mark=new T.Object3D();
   for(let i=0;i<64;i++){
    const a=i*tau/64;
    mark.position.set(.67*sin(a),.67*cos(a),0);mark.rotation.z=-a;
    mark.scale.set(i%8?.013:.039,i%8?.06:.185,.017);
    mark.updateMatrix();ticks.setMatrixAt(i,mark.matrix)
   }
   halo.add(ticks);
   updates.push(t=>{
    halo.rotation.z=t*3.1;halo.scale.setScalar(easeSlope(t/.2));
    gold.opacity=.91*(1-easeSlope((t-.314)/.182));halo.visible=t<.5
   })
  }
  for(let j=-2;j<=2;j++){
   const a=j*.715,blade=array&&j!==0;
   const root=blade?center.clone().addScaledVector(up,cos(a)*.87).addScaledVector(right,sin(a)*.87):from;
   const path=[],delay=.29+.017*Math.abs(j);
   const point=u=>root.clone().lerp(target,u)
    .addScaledVector(right,j*(array?.18:.317)*sin(u*PI))
    .addScaledVector(up,(array?.38:.23)*cos(j*2.3)*sin(u*PI));
   for(let i=0;i<=32;i++)path.push([delay+(.55-delay)*i/32,point(i/32)]);
   filament(path,array?.112:.148,.116);
   const dart=add(new T.Group());
   if(array){
    const gold=new T.MeshBasicMaterial({...bright,color:0xffdf88});
    const edge=new T.Mesh(new T.OctahedronGeometry(1),gold);
    edge.scale.set(.045,.041,.379);dart.add(edge);
    const cross=new T.Mesh(new T.BoxGeometry(.212,.028,.04),gold);
    cross.position.z=-.243;dart.add(cross)
   }else{
    // A vermilion paper seal with a thin gold border and zigzag strokes.
    const seal=new T.Mesh(new T.PlaneGeometry(.116,.305),new T.MeshBasicMaterial({color:0xe13711,side:T.DoubleSide}));
    dart.add(seal);
    const ink=new T.MeshBasicMaterial({...bright,color:0xffdf60});
    for(let h=0;h<7;h++){
     const dash=new T.Mesh(new T.PlaneGeometry(.079,.013),ink);
     dash.position.set(0,.123-h*.041,.003);dash.rotation.z=h%3===0?0:h%3===1?.69:-.69;dart.add(dash)
    }
   }
   updates.push(t=>{
    dart.visible=t>=(blade?.155:delay)&&t<.55;
    if(!dart.visible)return;
    const u=clamp((t-delay)/(.55-delay),0,1);
    dart.position.copy(point(u));dart.lookAt(point(u+.009));
    if(!array){dart.rotateY(1.12);dart.rotateZ(j*.56+u*4)}
    dart.scale.setScalar(blade?easeSlope((t-.155)/.104):1)
   })
  }
 }
 function trace(){
  const blade=[],echo=[],coil=[],wake=[],sweep=[];
  for(let i=k===3?10:13;i<=(projectile?29:69);i++){
   const u=i/100;
   strikePose(f,u);
   const edge=anchor.localToWorld(tip.clone()),hand=r.weaponArm.grip.mesh.getWorldPosition(vec());
   const line=edge.clone().sub(hand),width=k===2?.87:k===3?.72:.51;
   blade.push([u,edge.clone().addScaledVector(line,-width),edge.clone().addScaledVector(line,k===2?.27:.083)]);
   echo.push([u,edge.clone().addScaledVector(line,.14),edge.clone().addScaledVector(line,k===2?.33:.19)]);
   if(k===0&&u>=.36&&u<=.59){
    const a=(u-.36)*39,w=sin((u-.36)/.23*PI)*.19;
    coil.push([u,edge.clone().addScaledVector(right,w*sin(a)).addScaledVector(up,w*cos(a))])
   }
   if(k===2&&u>=.315){
    const ground=edge.clone();ground.y=start.y+.043;
    const gust=ground.clone().sub(start).setY(0).normalize();
    sweep.push([u,ground.clone().addScaledVector(gust,-.61),ground.clone().addScaledVector(gust,.16)]);
    // The face of the hammer displaces a vertical sheet of heated air.
    wake.push([u,edge.clone().addScaledVector(up,-.385),edge.clone().addScaledVector(up,.168)])
   }
   if(projectile&&i===29)cast(edge)
  }
  stroke(blade,k===3?.185:.154,k===2?1.53:1.23);
  if(wake.length){
   stroke(wake,.208,1.43);stroke(sweep,.196,.93)
  }
  stroke(echo,.13,.73);
  if(coil.length){
   filament(coil,.12,.129);
   filament(coil.map(([t,p])=>[t,p.clone().addScaledVector(up,.058)]),.063,.118)
  }
 }
 const charge=flare(),flash=flare();
 flash.position.copy(target);
 const count=k===2?54:35,shards=add(new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(bright),count));
 const chip=new T.Object3D();
 shards.frustumCulled=false;
 const seeds=Array.from({length:count},(_,i)=>{
  const a=i*2.4,speed=.54+.5*sin(i*68.32);
  shards.setColorAt(i,tint.clone().lerp(new T.Color(0xfff9cf),i%4*.27));
  return right.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a)*(k===2?.5:1))
   .addScaledVector(forward,.39+.82*cos(i*11)).multiplyScalar(.52+speed)
 });
 const ring=add(new T.Mesh(new T.RingGeometry(.863,1,80),new T.MeshBasicMaterial({...bright,color:tint})));
 ring.position.copy(k===2?end:target);ring.position.y+=.035;
 ring.quaternion.setFromUnitVectors(vec(0,0,1),k===2?up:forward);
 // Launch stone fragments outwards from the contact patch and let them
 // fall under gravity, independently of the luminous sparks at chest height.
 if(k===2||k===3||k===4){
  const stone=add(new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x67523e,roughness:1}),26));
  stone.frustumCulled=false;
  updates.push(t=>{
   const ms=(t-.55)*kunlunDuration[k]/1000;
   stone.visible=ms>=0&&ms<.61;
   if(!stone.visible)return;
   for(let i=0;i<26;i++){
    const a=i*2.4,h=1.87+.99*sin(i*2.137),d=.08+ms*(1.61+.68*cos(i));
    chip.position.copy(end).addScaledVector(right,d*cos(a)).addScaledVector(forward,d*sin(a));
    const y=ms*(h-4.9*ms);chip.position.y+=y;
    chip.rotation.set(i+ms*7,a,ms*16);
    chip.scale.set(.026,.041,.064).multiplyScalar(y<=0?0:(k===2?1:.57)*(1+.44*cos(i*21)));
    chip.updateMatrix();stone.setMatrixAt(i,chip.matrix)
   }
   stone.instanceMatrix.needsUpdate=true
  })
 }
 let ready=false;
 function pose(t){
  if(!ready){trace();ready=true;strikePose(f,t)}
  clock.value=t;
  for(const update of updates)update(t);
  charge.position.copy(anchor.localToWorld(tip.clone()));
  const release=projectile?.29:.55;
  charge.scale.setScalar(.06+(projectile?1.21:.74)*easeSlope(t/release)*(1-easeSlope((t-release)/.11)));
  charge.visible=t<release+.11;
  const rising=k===3&&t<.55;
  const contact=rising?swordRise:.55;
  const u=clamp((t-contact)/(rising?.144:.307),0,1);
  flash.visible=shards.visible=t>=contact&&u<1;
  ring.visible=!rising&&flash.visible;
  if(!flash.visible)return;
  flash.scale.setScalar((rising?1.21:k===2?2.37:1.8)*(1-u)**4);
  ring.scale.setScalar((.17+Math.sqrt(u))*(k===2?1.62:.83));
  ring.material.opacity=.4*(1-u)**3;
  shards.count=rising?15:count;
  for(let i=0;i<shards.count;i++){
   const v=seeds[i],d=.068+u*(1.85-u*.72)*(rising?.54:1);
   chip.position.copy(target).addScaledVector(v,d);chip.position.y-=u*u*.84;
   chip.quaternion.setFromUnitVectors(up,v.clone().addScaledVector(up,-u).normalize());
   chip.scale.set(.014,.18*(.28+v.length()*.56),.014).multiplyScalar((1-u)**1.42);
   chip.updateMatrix();shards.setMatrixAt(i,chip.matrix)
  }
  shards.instanceMatrix.needsUpdate=true
 }
 return {o,start,end,pose}
}

