'use strict';
// Immutable templates are shared, while each placement gets its own skeleton.
const wildAssets=new Map();
function wildKey(f,k){
 if(f===4&&k<2)return k===0?'wolf':'ape';
 if(f===5&&k===2)return 'niutou';
 const key='rank'+f+k;
 return rankBinds[key]?key:null
}
function wolfEase(t,start,end){
 const u=clamp((t-start)/(end-start),0,1);
 return u*u*(3-2*u)
}
// Keep the feet separate from the moving body. Wing tips and the tail
// trail the shoulder stroke, even for a hovering unit in the gallery.
function bindBeast(r,b,k){
 const tiger=k===2,rhino=k===3,bird=k===4,qilin=k===5,dragon=k===6;
 const winged=bird||dragon;
 if(!winged)r.beastStride=tiger?2.32:rhino?1.54:2.04;
 r.strikeTime=[,,990,1180,1360,1080,1480][k];
 function tail(lift,swing){
  r.tail.rotation.set(lift,swing,0);
  if(b.Tuft)b.Tuft.rotation.set(lift*.47,swing*.74,0)
 }
 if(winged){
  r.breath=vec(0,bird?.026:.011,bird?.166:.39);
  r.fly=(phase,power,sweep=0)=>{
   for(const [tag,s] of [['L',1],['R',-1]]){
    const flap=power*(bird?.52:.38);
    b['Wing'+tag].rotation.set(.063*power*cos(phase),s*sweep,s*(.08+flap*sin(phase)),'YXZ');
    b['Pinion'+tag]?.rotation.set(0,s*(.54*sweep+.06*power),s*.74*flap*sin(phase-.91))
   }
  };
  r.glide=(phase,lift)=>{
   r.fly(phase,.41+.59*lift,.275*(1-lift));
   tail(.15*lift,.14*lift*cos(phase-.8));
   for(const leg of r.legs)wolfLeg(r,leg,-(bird?.31:.18)*lift,(bird?.26:.29)*lift,-.77*lift)
  }
 }
 r.idle=t=>{
  const phase=t*(bird?4.3:dragon?3.2:rhino?1.65:2.32);
  r.torso.position.set(0,r.hip+(bird?.067:.009)*cos(phase),0);
  r.torso.rotation.set((bird?.051:.014)*sin(phase-.67),0,0);
  r.head.rotation.set(.034*cos(phase),.081*sin(1.1*t),.013*sin(t*1.7));
  if(winged)r.fly(phase,bird?.69:.26,r.inFormation?.32:.024);
  if(bird)for(const leg of r.legs)wolfLeg(r,leg,-.16,.19,-.61);
  tail(.04*cos(phase-.77),(tiger?.32:.13)*sin(t*1.69));
  if(b.Jaw)b.Jaw.rotation.x=-.22+.026*cos(phase)
 };
 r.beastStrike=(f,t,ramp)=>{
  const pulse=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d));
  const coil=pulse(0,.24,.28,.45),drive=pulse(.28,.55,.58,.89);
  const land=pulse(.55,.69,.71,.96),swing=pulse(.36,.53,.57,.78);
  const core=r.torso,head=r.head;
  if(tiger){
   const leap=pulse(.22,.435,.45,.68);
   core.position.set(-.046*swing,r.hip-.143*coil+.18*leap-.11*land,.33*drive-.074*coil);
   core.rotation.set(.09*coil-.185*leap+.238*swing,-.21*coil+.15*drive,.057*swing);
   head.rotation.set(.14*coil+.15*swing,-core.rotation.y,.117*land);
   if(b.Jaw)b.Jaw.rotation.x=-.22+.26*pulse(.15,.4,.49,.57);
   tail(.48*leap,-.46*coil+.38*drive);
   for(const leg of r.legs){
    const front=leg.z>0,lag=leg.s>0?.053:0;
    const air=front?pulse(.166+lag,.389+lag,.487+lag,.65+lag):pulse(.3,.46,.51,.71);
    wolfLeg(r,leg,front?.53*air+.29*drive:-.17*air+.24*drive,
     (front?.355:.232)*air+.055*pulse(.71,.827,.835,.924),front?-.56*air:.85*air)
   }
  }else if(rhino||qilin){
   const thrust=pulse(.25,.52,.6,.87);
   const rear=qilin?pulse(.09,.31,.33,.55):0;
   core.position.set(0,r.hip-.082*coil-.108*drive+.095*rear,.258*thrust-.075*coil);
   core.rotation.set((rhino?.147*coil:-.32*rear)+(qilin?.19:-.055)*swing,.072*coil,0);
   head.rotation.set(rhino?.19*coil+.25*thrust-.52*swing:.145*rear+.32*swing,0,.07*land);
   tail(.14*coil,-.33*drive);
   for(const leg of r.legs){
    const offset=(leg.s>0?.053:0)+(leg.z<0?.132:0);
    const advance=ramp(.22+offset,.43+offset),back=ramp(.65+offset,.81+offset);
    const step=advance-back,jump=leg.z>0?rear:0;
    wolfLeg(r,leg,(leg.z>0?.343:.153)*step-.14*jump,.125*sin(PI*step)+.322*jump,-.72*jump)
   }
  }else{
   const rise=pulse(.02,.28,.42,.78);
   const dive=f.projectile?0:drive;
   core.position.set(0,r.hip+(bird?.31:.14)*rise-.09*dive,(bird?.45:.184)*dive-.061*coil);
   core.rotation.set(-.17*coil+(bird?.385:.08)*drive,.073*coil,0);
   head.rotation.set(-.14*coil+(bird?.24:.085)*drive,-.1*coil,0);
   r.fly(tau*t*1.55,.78,.29*drive);
   tail(.15*rise,-.11*drive);
   for(const leg of r.legs){
    const reach=bird?.42*dive:(leg.z>0?.23:.08)*drive;
    wolfLeg(r,leg,reach-.18*rise,(bird?.21:0)+.31*rise+.094*dive,-.53*rise+.27*dive)
   }
  }
 }
}
// Feline bound, heavy diagonal trot and high-stepping canter. During
// contact the paw travels back by the distance covered by the body.
function beastRun(m,at,bearing,distances,hit){
 const r=m.rig,length=distances.at(-1),scale=m.scale.y;
 const tiger=r.unit==='rank42',rhino=r.unit==='rank43';
 const steps=Math.max(1,Math.round(length/(r.beastStride*scale))),stride=length/(steps*scale);
 const duration=length*(rhino?196:tiger?119:141)+135,initial=m.rotation.y;
 const end=at(length);
 const aim=hit?Math.atan2(hit.x-end.x,hit.z-end.z):bearing(length);
 function pose(t){
  const d=length*t*(1-(1-t)*(.68-1.36*t));
  const phase=d*steps/length,angle=bearing(d),wave=tau*phase;
  const speed=wolfEase(d,0,.48)*(1-wolfEase(d,length-.56,length));
  const yaw=initial+Math.atan2(sin(angle-initial),cos(angle-initial))*wolfEase(d,0,.67);
  m.position.copy(at(d));
  m.rotation.y=yaw+Math.atan2(sin(aim-yaw),cos(aim-yaw))*wolfEase(d,length-.63,length);
  r.torso.position.set(.022*sin(wave)*speed,r.hip-(.034+(rhino?.022:.061)*sin(2*wave))*speed,0);
  r.torso.rotation.set((rhino?.038:.091)*cos(wave)*speed,0,.034*sin(wave)*speed);
  r.head.rotation.set((rhino?.19:.08)*speed-r.torso.rotation.x*.71,0,0);
  r.tail.rotation.set((tiger?.56:.156)*speed,.13*sin(wave)*speed,0);
  for(const leg of r.legs){
   const front=leg.z>0,lead=(leg.s>0)===front;
   const offset=rhino?(lead?.5:0):(front?0:.49)+(lead?.112:0);
   const u=(phase+1-offset)%1,stance=rhino?.376:tiger?.218:.266;
   const v=clamp((u-stance)/(1-stance),0,1),air=sin(PI*v);
   const travel=u<stance?stance*.5-u:-stance*.5*cos(PI*v)-.083*sin(tau*v);
   wolfLeg(r,leg,travel*stride*speed,air*speed*(rhino?.14:tiger?.21:.274),
    air*speed*(.26+.52*cos(PI*v)))
  }
  return d
 }
 return {pose,steps,length,duration,distances}
}
function wolfMouth(rig,opening){
 // Teeth and tongue stay inside the closed muzzle and follow the two jaws.
 if(!rig.fangs&&opening>.01){
  const teeth=new Batch(),tongue=new Batch();
  for(const s of [-1,1]){
   teeth.cyl(s*.03,.038,.404,.009,.001,.037,'#eee1bc',10);
   for(let i=0;i<4;i++)teeth.cyl(s*.032,.05+i*.003,.387-i*.012,.006,.001,.018,'#e0cda7',8)
  }
  tongue.rock(0,.001,.073,.031,.009,.058,'#8a3f43',2);
  rig.fangs=teeth.mesh();rig.head.add(rig.fangs);
  rig.tongue=tongue.mesh();rig.jaw.add(rig.tongue)
 }
 if(rig.fangs){
  rig.fangs.visible=rig.tongue.visible=opening>.01;
  rig.fangs.scale.y=Math.min(1,opening*3);
  rig.fangs.position.y=.054*(1-rig.fangs.scale.y);
  rig.tongue.rotation.x=.21
 }
 rig.jaw.rotation.x=.71*opening
}
// The legs are independent world-aligned bone chains. Start each chain at
// the pitched shoulder or hip, keeping the paw targets in model space.
function wolfLeg(rig,leg,reach,lift,curl){
 const hip=vec(leg.x,0,leg.z).applyQuaternion(rig.torso.quaternion).add(rig.torso.position);
 const paw=leg.foot.position.set(leg.x,.063+lift,leg.z+reach);
 leg.foot.rotation.x=curl;
 const length=rig.hip-.063;
 bendLeg(leg,hip,paw,length*.53,length*.47,leg.z>0?-1:1)
}
function wolfRun(m,at,bearing,distances,hit){
 const r=m.rig,length=distances.at(-1),scale=m.scale.y;
 const steps=Math.max(1,Math.round(length/(2.21*scale))),stride=length/(scale*steps);
 const end=at(length),yaw=hit?Math.atan2(hit.x-end.x,hit.z-end.z):bearing(length);
 const duration=length*115+87,startYaw=m.rotation.y;
 function pose(t){
  // Accelerate out of rest, then carry the last bound into the crouch.
  const d=length*t*(1-(1-t)*(.48-.78*t));
  const phase=d/(stride*scale),angle=bearing(d);
  const load=hit?wolfEase(d,length-.66,length):0;
  const run=wolfEase(d,0,.43)*(1-wolfEase(d,length-.57,length));
  m.position.copy(at(d));
  const turn=startYaw+Math.atan2(sin(angle-startYaw),cos(angle-startYaw))*wolfEase(d,0,.61);
  m.rotation.y=turn+Math.atan2(sin(yaw-turn),cos(yaw-turn))*load;
  const wave=tau*(phase-.15);
  r.torso.position.set(.016*sin(wave)*run,r.hip-(.026+.049*cos(2*wave))*run-.112*load,-.036*load);
  r.torso.rotation.set((.017+.093*cos(wave))*run+.083*load,0,.032*sin(wave)*run);
  r.head.rotation.set(.225*run-.084*cos(wave)*run+.09*load,0,0);
  r.head.position.set(0,.193-.078*run,.486+.068*run);
  r.tail.rotation.set((.81-.18*sin(wave))*run+.55*load,.105*sin(wave)*run,0);
  for(const leg of r.legs){
   // Lead/trail paw contacts, then two airborne phases per gallop.
   const front=leg.z>0,lead=(leg.s>0)===front;
   const offset=(front?0:.5)+(lead?.095:0);
   const u=(phase+1-offset)%1,stance=.21;
   const v=clamp((u-stance)/(1-stance),0,1),air=sin(PI*v);
   const travel=u<stance?stance*.5-u:-stance*.5*cos(PI*v)-.105*sin(tau*v);
   const reach=travel*stride*run,lift=air*(.25+.062*cos(tau*v))*run;
   wolfLeg(r,leg,reach,lift,air*(.39+.64*cos(PI*v))*run)
  }
  return d
 }
 return {pose,steps,length,duration,distances}
}
function wolfPounce(f,t){
 const r=f.m.rig;
 // A running wolf has already coiled during its last footfall.
 if(f.walk)t+=.125*(1-wolfEase(t,0,.55));
 else if(f.hit){
  const m=f.m,yaw=Math.atan2(f.hit.x-m.position.x,f.hit.z-m.position.z);
  f.facing??=m.rotation.y;
  m.rotation.y=f.facing+Math.atan2(sin(yaw-f.facing),cos(yaw-f.facing))*wolfEase(t,0,.225)
 }
 const rise=(a,b)=>wolfEase(t,a,b);
 const load=(f.walk?1:rise(0,.15))*(1-rise(.15,.31));
 const fly=clamp((t-.23)/.46,0,1),arc=4*fly*(1-fly);
 const lunge=rise(.16,.53)*(1-rise(.58,.89));
 const land=rise(.62,.74)*(1-rise(.74,1));
 const snap=rise(.443,.55)*(1-rise(.605,.79));
 const twist=sin(tau*clamp((t-.53)/.23,0,1))*(1-rise(.63,.76));
 r.torso.position.set(0,r.hip-.112*load+.227*arc-.106*land,.309*lunge-.036*load);
 r.torso.rotation.set(.083*load-.165*arc+.261*snap+.104*land,.057*twist,0);
 r.head.rotation.set(.09*load+.045*arc+.267*snap-.088*land,.198*twist,.14*twist);
 r.head.position.set(0,.193-.04*arc,.486+.071*lunge);
 r.tail.rotation.set(.55*load+.95*arc+.37*land,-.23*arc+.18*land,0);
 wolfMouth(r,rise(.16,.402)*(1-rise(.463,.55)));
 for(const leg of r.legs){
  const front=leg.z>0,delay=leg.s>0?.025:0;
  const u=clamp((t-delay-(front?.153:.242))/(front?.522:.563),0,1);
  const air=sin(PI*u);
  const reach=front?.755*air*air:-.296*air*cos(PI*u);
  const lift=front?air*(.31+.085*cos(PI*u)):.31*air;
  wolfLeg(r,leg,reach,lift,air*(front?-.33:.85))
 }
}
// Reuse the combat effect pool for two paw prints and a brief contact spray.
function wolfImpact(f,t){
 const {o,start,end}=f.sparks;
 if(!f.dust){
  f.dust=new T.MeshBasicMaterial({color:'#aa9568',transparent:true,depthWrite:false,opacity:.32});
  for(const m of o.children.slice(10))m.material=f.dust
 }
 const yaw=f.m.rotation.y,c=cos(yaw),s=sin(yaw);
 o.children.forEach((m,i)=>{
  const spark=i<10,rear=i<20;
  const begin=spark?.55:rear?(f.walk?.135:.23):.681;
  const v=(t-begin-.009*(i%4))/(spark?.219:.274);
  m.visible=v>0&&v<1&&(!spark||!!f.victim);
  if(!m.visible)return;
  const a=i*2.4;
  if(spark){
   const radius=.08+.31*v;
   m.position.set(end.x-.18*s+radius*cos(a),end.y+1.02+radius*sin(a)-.09*v*v,end.z-.18*c+.21*sin(a*3)*v);
   m.rotation.z=a;
   m.scale.set(.075*(1-v),.014*(1-v),.014*(1-v))
  }else{
   const dz=(rear?-.49:.51)-v*.26,dx=(i%2?1:-1)*(.126+.153*v)+.08*sin(a);
   m.position.set(start.x+s*dz+c*dx,start.y+.028+.11*v*(1+cos(a)),start.z+c*dz-s*dx);
   const width=.096*sin(PI*v);
   m.scale.set(width,width*.57,width)
  }
 })
}
function wildAttack(f,t,lean){
 const {m,hit}=f,{torso,arms}=m.rig;
 if(m.rig.unit==='wolf')return wolfPounce(f,t);
 const arm=arms[1];
 torso.rotation.x=.17*lean;
 const wind=sin(PI*clamp(t/.33,0,1));
 const cast=sin(PI*clamp(t<.345?(t-.115)/.46:.5+(t-.345)/1.31,0,1));
 arm.upper.rotation.x=1.04*wind-1.51*cast;
 arm.lower.rotation.x=-1.57*wind-.28*cast;
 if(!f.rock)return;
 const rock=f.rock;
 if(t<=.31||!f.release){
  // The socket belongs to the hand, while the projectile travels in world space.
  f.release=arm.hand.localToWorld(vec(.014,-.087,.059))
 }
 const u=clamp((t-.31)/.24,0,1);
 rock.position.lerpVectors(f.release,hit,u);
 rock.position.y+=f.hitHeight*u+sin(PI*u)*.93;
 rock.visible=t<.55;
 rock.rotation.x=u*8
}
// Sample the skin in its unposed coordinates. The baked map carries the
// fingertip pressure and contact shadows. Use a second, finer spatial scale
// for skin grain and short flexion lines, even on the curved sides of fingers.
function palmSurface(part){
 const mat=part.material,grip=part.skeleton.getBoneByName('Grip');
 const centre=part.worldToLocal(grip.getWorldPosition(vec()));
 const unit=Math.abs(grip.position.z)/.083;
 centre.x=Math.abs(centre.x);
 mat.customProgramCacheKey=()=>'palm-dermis';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.palmCenter={value:centre};
  shader.uniforms.palmScale={value:1000/unit};
  shader.vertexShader='varying vec3 skinPoint; uniform vec3 palmCenter; uniform float palmScale;\n'+
   shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   skinPoint=(vec3(abs(position.x),position.yz)-palmCenter)*palmScale;`);
  shader.fragmentShader=`
   varying vec3 skinPoint;
   float skinHash(vec3 p){
    p=fract(p*.1031); p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float skinNoise(vec3 p){
    vec3 a=floor(p),b=fract(p);
    b=b*b*(3.-2.*b);
    vec3 u=vec3(1,0,0),v=u.zxy,w=u.yzx;
    return mix(mix(mix(skinHash(a),skinHash(a+u),b.x),mix(skinHash(a+v),skinHash(a+u+v),b.x),b.y),
               mix(mix(skinHash(a+w),skinHash(a+w+u),b.x),mix(skinHash(a+w+v),skinHash(a+1.),b.x),b.y),b.z)-.5;
   }
  `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 p=skinPoint;
   float footprint=length(fwidth(p));
   float detail=1.-smoothstep(.45,2.6,footprint);
   float fleck=skinNoise(.116*p), dermis=skinNoise(.54*p), pore=skinNoise(1.76*p);
   float poreFade=1.-smoothstep(.17,.85,footprint);
   float turn=atan(p.x,max(.001,p.z));
   float joint=min(abs(turn-.95),abs(turn+.63))*32.;
   float knuckles=exp(-joint*joint*.046)*smoothstep(6.,17.,p.z);
   float line=joint+fleck*1.9+.07*p.y+dermis*.45;
   float folds=knuckles*pow(.5+.5*cos(line*3.4),5.);
   float relief=(.22*pore*poreFade+.12*dermis-.24*folds)*detail;
   diffuseColor.rgb*=vec3(.96,.945,.94)+fleck*vec3(.116,.159,.163)+
     vec3(.05,-.065,-.082)*knuckles+relief*.78;
   roughnessFactor=clamp(.835+.13*fleck+.12*relief,.69,.94);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.)*.52);
  `)
 }
}
function wildAsset(key){
 if(!wildAssets.has(key)){
  const entry={};
  const source=loadGalleryAsset(key+'Mesh');
  const ready=key==='rank54'?Promise.all([source,wildAsset('rank57').ready]).then(([root])=>root):source;
  entry.ready=ready.then(root=>{
   if(rankBinds[key]){
    const parts=[];
    root.traverse(m=>{
     if(!m.isSkinnedMesh)return;
     if(m.material.name==='Palm and fingers')palmSurface(m);
     if(m.material.map){
      m.material.map.anisotropy=4;
      if(m.material.name==='Relief'){
       m.material.bumpMap=m.material.map;m.material.bumpScale=.0024
      }
     }
     m.material.side=T.DoubleSide;
     parts.push(m)
    });
    if(!parts.length)throw Error('Missing skin for '+key);
    entry.source=parts;return parts
   }
   root.traverse(n=>{if(n.isSkinnedMesh)entry.source=n});
   if(!entry.source)throw Error('Missing skinned mesh for '+key);
   entry.source.material.roughness=.89;
   return entry.source
  }).catch(error=>{console.error(key,error);wildAssets.delete(key);return null});
  wildAssets.set(key,entry)
 }
 return wildAssets.get(key)
}
function wildUnit(key,statue=false){
 if(rankBinds[key])return legionUnit(key,statue);
 const wolf=key==='wolf',root=new T.Group(),bones={};
 const joint=(name,parent,x,y,z)=>{
  const node=bones[name]=new T.Bone();
  node.name=name;node.position.set(x,y,z);parent.add(node);return node
 };
 const hip=wolf?.685:.92,torso=joint('Core',root,0,hip,0);
 const head=joint('Head',torso,0,(wolf?.878:1.466)-hip,wolf?.486:0);
 const legs=[],arms=wolf?null:[],tail=wolf?joint('Tail',torso,0,.75-hip,-.51):null;
 for(let s of [-1,1]){
  const side=s<0?'R':'L';
  if(!wolf){
   const upper=joint('Arm'+side,torso,.211*s,1.354-hip,-.06);
   const lower=joint('Elbow'+side,upper,.171*s,-.262,-.043);
   const hand=joint('Hand'+side,lower,.119*s,-.244,.081);
   arms.push({s,upper,lower,hand})
  }
  for(let [kind,z] of wolf?[['Fore',.435],['Hind',-.456]]:[['Leg',0]]){
   const label=kind+side,x=s*(kind==='Fore'?.083:wolf?.168:.207);
   const thigh=joint(label,root,x,hip,z);
   const shin=joint(label+'Shin',root,x,hip-(wolf?.53*(hip-.063):.43),z);
   const foot=joint(label+'Foot',root,x,wolf?.063:.117,z);
   legs.push({s,x,z,thigh,shin,foot})
  }
 }
 root.rig={legs,arms,torso,hip,head,tail,beast:wolf,unit:key};
 if(wolf)root.rig.jaw=joint('Jaw',head,0,.943-.878,.79-.486);
 root.name=key;
 const asset=wildAsset(key);
 function attach(source){
  if(root.userData.retired||!source)return;
  const skin=source.clone(false);
  const joints=source.skeleton.bones.map(b=>bones[b.name]);
  if(joints.some(j=>!j))throw Error('Incompatible rig '+key);
  skin.bind(new T.Skeleton(joints,source.skeleton.boneInverses),source.bindMatrix);
  skin.userData.sharedUnit=true;
  if(statue){
   skin.material=new T.MeshStandardMaterial({color:'#bf9450',metalness:.36,roughness:.56,side:T.DoubleSide});
   skin.userData.ownsFinish=true
  }
  skin.frustumCulled=false;skin.castShadow=skin.receiveShadow=true;
  root.add(skin);
  if(worldView?.userData.sun)worldView.userData.sun.shadow.needsUpdate=true;
  if(townView)townView.sun.shadow.needsUpdate=true;
  redraw=true
 }
 if(asset.source)attach(asset.source);else asset.ready.then(attach);
 return root
}
