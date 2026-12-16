'use strict';
// The saddle shape folds the continuous skirt over both knees. The skin
// then allows the upper body to rise independently of the planted boots.
function seatLu(root,frame,neck,pivot){
 let skin;root.traverse(o=>{if(o.isSkinnedMesh)skin=o});
 const bone=name=>skin.skeleton.getBoneByName(name);
 const spine=bone('Spine'),head=bone('Head'),seat=skin.morphTargetDictionary.Saddle;
 const rise=spine.position.y;
 skin.frustumCulled=false;skin.castShadow=true;
 skin.morphTargetInfluences[seat]=1;
 root.position.set(0,-.366,-.067);frame.add(root);
 const arms=[-1,1].map(s=>{
  const side=s<0?'R':'L';
  // A flexible rein connects the bridle and the actual palm in saddle space.
  const strap=new T.Mesh(new T.CylinderGeometry(.007,.007,1,6),
   new T.MeshStandardMaterial({color:'#452625',roughness:.72}));
  const links=Array.from({length:9},()=>strap.clone());
  frame.add(...links);
  return {s,upper:bone('Arm'+side),elbow:bone('Elbow'+side),hand:bone('Hand'+side),links}
 });
 return function follow(phase,weight){
  const lift=weight*(.046-.037*cos(phase+.45));
  const lean=.07+weight*(.37-.09*cos(phase+.45))-frame.rotation.x*.65;
  spine.rotation.set(lean,0,-frame.rotation.z*.52);
  spine.position.y=rise+lift;
  head.rotation.x=-lean*.72-frame.rotation.x*.4;
  for(const {upper,elbow,hand,s} of arms){
   upper.rotation.set(-.39-lean*.78,0,-.195*s);
   elbow.rotation.set(-1.04+.19*weight+.08*weight*sin(phase),.23*s,-.18*s);
   hand.rotation.set(.12,-.05*s,.04*s)
  }
  root.updateMatrixWorld(true);
  for(const {s,hand,links} of arms){
   const start=vec(-s*.023,-.07,.016);
   for(let joint=hand;joint!==frame;joint=joint.parent)start.applyMatrix4(joint.matrix);
   const end=vec(s*.093,.683,1.224).sub(pivot).applyQuaternion(neck.quaternion).add(pivot);
   let prev=start;
   links.forEach((link,i)=>{
    const t=(i+1)/links.length;
    const p=start.clone().lerp(end,t);
    p.x+=s*.097*sin(PI*t);
    // Keep the line outside the widening neck during the forward lean.
    if(i+1<links.length)p.x=s*Math.max(p.x*s,.126+.122*sin(PI*t)**.6);
    p.y-=(.089+.015*weight*cos(phase))*sin(PI*t);
    link.position.lerpVectors(prev,p,.5);
    link.scale.y=prev.distanceTo(p)+.002;
    link.quaternion.setFromUnitVectors(downAxis,p.clone().sub(prev).normalize());
    prev=p
   })
  }
 }
}

// Horse and rider share a saddle frame. +Z points along the road.
// The four legs have independent pivots and ground contact times.
function mountedHero(id,lu=null,close=false){
 const group=new T.Group(),torso=new T.Group(),neck=new T.Group(),tail=new T.Group();
 const b=new Batch(),reins=new Batch(),head=new Batch(),plume=new Batch(),legs=[],hip=1.08;
 // Use continuous surface normals for the horse beside the detailed rider.
 function horseMesh(batch){
  if(id!==2)return batch.mesh();
  const mesh=smoothHero(batch,.8);
  mesh.position.y=0;
  return mesh
 }
 const coat=['#b39065','#dfd7c3','#69301c','#423236','#965635','#434250'][id];
 const mane=['#432b21','#908577','#281d1c','#17141d','#31221d','#201d2b'][id];
 const leather='#432427',trim='#d6a451',cloth=id===2?'#821c1c':silk[id],iron='#252223',sock='#ebd8b2';
 group.add(torso);torso.position.y=hip;torso.add(neck,tail);
 // Loft cross sections from the croup, through the ribs, to the breast.
 const body=[[-.89,.04,.09,.19],[-.83,.174,.242,.148],[-.69,.281,.321,.133],[-.51,.31,.353,.112],[-.28,.275,.321,.082],[-.07,.286,.335,.068],[.25,.314,.39,.074],[.51,.296,.399,.122],[.692,.242,.334,.148],[.798,.151,.228,.126],[.825,.017,.055,.163]];
 function ring([z,w,h,y],a){return [w*cos(a),y+h*sin(a),z]}
 if(id!==2)for(let i=1;i<body.length;i++)for(let j=0;j<32;j++){
  const a=j*tau/32,c=a+tau/32;
  b.quad(ring(body[i-1],a),ring(body[i-1],c),ring(body[i],c),ring(body[i],a),coat,.87+.13*sin(a))
 }
 function line(mesh,points,width,color){
  for(let k=1;k<points.length;k++)mesh.bar(...points[k-1],...points[k],width,color)
 }
 // Quilted saddle blanket, rolled edges, cantle, breast collar and stirrups.
 for(let s of [-1,1]){
  if(id!==2)for(let j=0;j<14;j++){
   const point=(j,z)=>[s*(.326+.017*cos(z*6))*sin(j*.134),.087+.365*cos(j*.134)-.046*z,z];
   const rows=[-.49,-.466,-.439,-.413,.235,.262,.286,.31];
   for(let k=1;k<rows.length;k++){
    const z=rows[k-1],v=rows[k];
    b.quad(point(j,z),point(j+1,z),point(j+1,v),point(j,v),j===13||k===1||k===7?leather:j===12||k===2||k===6?trim:cloth)
   }
  }
  if(id!==2)for(let j=0;j<5;j++)b.rock(s*.348,.085,-.392+j*.133,.012,.015,.015,trim,1);
  line(b,[[s*.25,.309,.221],[s*.322,.219,.446],[s*.293,.115,.61],[s*.21,.048,.738],[0,.009,.831]],.061,leather);
  line(b,[[s*.245,.344,.101],[s*.361,.21,.104],[s*.37,-.148,.063],[s*.37,-.205,.138]],.027,leather);
  b.box(s*.37,-.195,.105,.15,.026,.109,trim);
  b.rock(s*.314,.15,.563,.025,.057,.057,trim,2);
  if(id!==2)b.rock(s*.183,.147,-.596,.158,.298,.24,coat,3)
 }
 b.rock(0,.456,-.062,.239,.06,.334,leather,3);
 b.rock(0,.49,-.327,.213,.105,.065,leather,2);
 b.rock(0,.48,.219,.172,.103,.068,leather,2);
 b.rock(0,.012,.836,.083,.092,.023,trim,2);
 const pivot=vec(0,.34,.55),wind=new T.Vector2();
 neck.position.copy(pivot);tail.position.set(0,.321,-.789);
 let skull;
 if(id===2){
  torso.add(makeSteedPart('Barrel',close));
  skull=makeSteedPart('Poll',close,wind);
  tail.add(makeSteedPart('Plume',false,wind));
  if(!lu)for(const s of [-1,1])line(reins,[[s*.093,.683,1.224],[s*.208,.612,.799],[s*.232,.629,.481],[s*.28,.736,.312]],.015,leather)
 }else{
  // The arch of the neck, jaw, tapering muzzle and ears pivot at the withers.
  tailor(head,[[.058,.203,.19,0,.558],[.305,.24,.31,0,.555],[.5,.204,.293,0,.627],[.684,.166,.246,0,.749],[.86,.124,.211,0,.838],[1.021,.106,.172,0,.912],[1.091,.068,.067,0,.929]],coat,0,36);
  tailor(head,[[.57,.041,.057,0,1.275],[.61,.103,.117,0,1.291],[.676,.115,.134,0,1.277],[.742,.091,.13,0,1.242],[.826,.103,.198,0,1.127],[.91,.133,.225,0,1.029],[1.038,.129,.161,0,.984],[1.12,.083,.096,0,.947],[1.14,.024,.023,0,.938]],[mane,mane,coat,coat,coat,coat,coat,coat],0,32);
  for(let s of [-1,1]){
   head.rock(s*.06,.859,.988,.085,.151,.149,coat,3);
   head.rock(s*.118,.949,1.087,.026,.023,.037,iron,2);
   head.rock(s*.141,.957,1.1,.004,.005,.007,sock,1);
   head.rock(s*.075,.675,1.363,.029,.027,.044,iron,2,-s*.48);
   tailor(head,[[1.058,.034,.054,s*.068,.903],[1.143,.044,.049,s*.082,.911],[1.215,.026,.024,s*.096,.923],[1.265,.003,.005,s*.107,.932]],coat);
   head.tri([s*.083,1.134,.957],[s*.116,1.157,.945],[s*.101,1.242,.942],mane);
   line(head,[[s*.062,1.115,.847],[s*.144,1.019,.955],[s*.149,.858,1.058],[s*.111,.71,1.19]],.026,leather);
   line(head,[[s*.145,.863,1.047],[s*.109,.801,1.245],[s*.082,.817,1.304],[0,.834,1.321]],.032,leather);
   line(head,[[s*.148,.972,.962],[s*.119,1.019,1.075],[0,1.061,1.124]],.024,trim);
   head.rock(s*.143,.863,1.047,.013,.038,.036,trim,2);
   head.rock(s*.109,.705,1.194,.019,.041,.044,trim,2);
   line(b,[[s*.093,.683,1.224],[s*.208,.612,.799],[s*.232,.629,.481],[s*.28,.736,.312]],.015,leather)
  }
  for(let j=0;j<24;j++){
   const t=j/23,y=.424+.713*t,z=.277+.604*t*t;
   tailor(head,[[y-.14,.002,.007,.103+.04*sin(j*4),z+.029],[y-.046,.071,.069,.034,z],[y+.024,.054,.057,0,z],[y+.047,.008,.012,0,z+.015]],mane,.1,10)
  }
  skull=head.mesh();
  for(let j=0;j<13;j++){
   const u=j/6-1;
   tailor(plume,[[-1.182+.123*cos(j*4),.003,.003,u*.14-.074,-.31+.07*sin(j)],[-.861,.038,.06,u*.108,-.319+.055*cos(j)],[-.534,.046,.066,u*.095,-.223],[-.213,.04,.061,u*.062,-.156],[0,.041,.061,u*.057,-.019]],mane,.07,10)
  }
  tail.add(plume.mesh());
 }
 skull.position.copy(pivot).negate();neck.add(skull);
 torso.add(horseMesh(b));
 for(const s of [-1,1])for(const dir of [-1,1]){
  const x=.184*s,z=.548*dir,front=dir>0;
  const reach=hip-.063,a=reach*.53,d=reach*.47;
  const leg={s,x,z};
  if(id===2){
   leg.thigh=makeSteedPart(front?'Fore':'Hind',close);
   leg.shin=makeSteedPart('Shin',close);
   leg.foot=makeSteedPart('Hoof')
  }else{
   const high=new Batch(),low=new Batch(),hoof=new Batch();
   tailor(high,[[-a,.052,.057],[-a+.083,.06,.065],[-a+.245,.088,.106,0,front?-.042:.043],[-.122,.132,.152],[-.012,.127,.169],[.176,.101,.122],[.235,.025,.032]],coat);
   high.rock(0,-a,0,.063,.071,.071,coat,2);
   tailor(low,[[-d,.048,.053],[-d+.081,.055,.051],[-d+.123,.041,.041],[-.152,.038,.046],[-.059,.057,.065],[0,.051,.059]],[front?sock:mane,mane,mane,coat,coat]);
   tailor(hoof,[[-.063,.067,.093,0,.028],[-.045,.069,.093,0,.026],[.018,.058,.067],[.059,.05,.054]],[iron,'#4c3b32',front?sock:mane]);
   leg.thigh=high.mesh();leg.shin=low.mesh();leg.foot=hoof.mesh()
  }
  group.add(leg.thigh,leg.shin,leg.foot);legs.push(leg);
  leg.foot.position.set(x,.063,z+s*.067);
  bendLeg(leg,vec(x,hip,z),leg.foot.position,a,d,front?1:-1)
 }
 let rider,rig,follow,staticReins,phaseNow=0,weightNow=0;
 function fitLu(root){
  follow=seatLu(root,torso,neck,pivot);
  if(staticReins){torso.remove(staticReins);clean(staticReins);staticReins=null}
  if(rider){torso.remove(rider);clean(rider);rider=rig=null}
  follow(phaseNow,weightNow)
 }
 if(lu)fitLu(lu);
 else{
  if(id===2){staticReins=reins.mesh();torso.add(staticReins)}
  rider=traveler(id,true,-1,true,true);rig=rider.rig;
  rider.position.set(0,-.366,-.067);torso.add(rider);
  for(const leg of rig.legs){
   const s=leg.s,knee=vec(.373*s,.635,.273);
   leg.foot.position.set(.37*s,.296,.116);
   limb(leg.thigh,vec(s*.129,.917,0),knee,.43);
   limb(leg.shin,knee,leg.foot.position,.373)
  }
  for(const arm of rig.arms){
   arm.upper.rotation.x=-.34;arm.upper.rotation.z=-.119*arm.s;
   arm.lower.rotation.x=-.963
  }
 }
 group.rig={torso,neck,hip,legs,tail,beast:true,mounted:true,fitLu,stride:rig?.stride||{value:0},
  ride(phase,weight){
   phaseNow=phase;weightNow=weight;wind.set(phase,weight);
   const bounce=cos(phase+.45)*weight;
   neck.rotation.x=.149*weight-.106*bounce;
   if(follow)follow(phase,weight);
   else{
    rig.torso.rotation.x=.385*weight-.083*bounce-torso.rotation.x*.7;
    rig.torso.position.y=.92+.065*weight-.045*bounce
   }
   tail.rotation.x=(.65+.137*sin(phase-.72))*weight;
   tail.rotation.y=.144*sin(phase)*weight
  }};
 return group
}

// One full gallop has two rear contacts, two front contacts and a suspended phase.
// The motion is sampled by distance so switching the camera cannot slow the horse.
function gallopCycle(m,at,bearing,heightAt,distances){
 const length=distances.at(-1),scale=m.scale.y,rig=m.rig;
 const stride=4.35*scale,speed=5.8;
 const ramp=Math.min(.105,length/speed*.43);
 const duration=Math.max(175,(length/speed+ramp)*1000);
 const edge=ramp*1000/duration;
 const stance=.215;
 function pose(t){
  const lead=Math.min(t,1-t);
  const part=lead<edge?lead*lead/(2*edge):lead-edge*.5;
  const d=length*(t<.5?part/(1-edge):1-part/(1-edge));
  const u=clamp(lead*duration/117,0,1),weight=u*u*(3-2*u);
  return sample(d,weight)
 }
 function sample(d,weight){
  const q=d/stride,phase=tau*q;
  const center=at(d),yaw=bearing(d),c=cos(yaw),s=sin(yaw);
  m.position.copy(center);m.rotation.y=yaw;
  const pitch=-.123*sin(phase-.48)*weight;
  const roll=.032*sin(phase)*weight;
  const frame=rig.torso;
  frame.rotation.set(pitch,0,roll);
  let hips=rig.hip+weight*(.109*cos(phase+.69)-.037);
  const reach=rig.hip-.063;
  const joints=rig.legs.map(leg=>{
   const front=leg.z>0,beat=(front?.393:0)+(leg.s>0?.148:0);
   const a=q-beat-Math.floor(q-beat);
   const swing=Math.max(0,(a-stance)/(1-stance)),lift=sin(PI*swing);
   // Hold the supporting hoof fixed in world space until toe-off.
   const offset=stance*.5-a+(swing*swing*(3-2*swing));
   const plant=d+offset*stride;
   const mark=at(plant),angle=bearing(plant);
   mark.x+=scale*(leg.x*cos(angle)+leg.z*sin(angle));
   mark.z+=scale*(leg.z*cos(angle)-leg.x*sin(angle));
   const dx=(mark.x-center.x)/scale,dz=(mark.z-center.z)/scale;
   // The hind legs pass outside the folded front legs during suspension.
   const gather=lift*weight*clamp((front?-offset:offset)*7,0,1);
   const x=leg.x+clamp(dx*c-dz*s-leg.x,-.24,.24)*weight+leg.s*(front?-.059:.089)*gather;
   const z=leg.z+clamp(dx*s+dz*c-leg.z,-.799,.799)*weight+leg.s*.067*(1-weight);
   const floor=heightAt(center.x+scale*(c*x+s*z),center.z+scale*(c*z-s*x));
   const y=.063+(floor-center.y)/scale+(front?.375:.318)*lift*weight;
   leg.foot.position.set(x,y,z);
   leg.foot.rotation.x=weight*lift*(.45+.86*cos(PI*swing));
   const joint=vec(leg.x,0,leg.z).applyQuaternion(frame.quaternion);
   const lateral=(joint.x-x)**2+(joint.z-z)**2;
   hips=Math.min(hips,y-joint.y+Math.sqrt(Math.max(.44,reach*reach-lateral))+.01);
   return joint
  });
  frame.position.set(0,hips,0);
  rig.legs.forEach((leg,i)=>{
   const joint=joints[i].add(frame.position);
   bendLeg(leg,joint,leg.foot.position,reach*.53,reach*.47,leg.z>0?1:-1)
  });
  rig.stride.value=weight;rig.ride(phase,weight);
  return d
 }
 return {pose,sample,distances,length,duration,stride}
}
