'use strict';
// The saddle shape folds the continuous skirt over both knees. The skin
// then allows the upper body to rise independently of the planted boots.
function seatRider(root,frame,neck,pivot,bit){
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
   const end=vec(s*bit.x,bit.y,bit.z).sub(pivot).applyQuaternion(neck.quaternion).add(pivot);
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

// Both scenes own their rigs. A battle can end before either model finishes loading.
async function attachRiderPair(id,model,isCurrent,slot=0){
 const results=await Promise.allSettled([loadRider(id,slot),loadMount(id)]);
 const failure=results.find(r=>r.status==='rejected');
 if(failure||!isCurrent()){
  for(const r of results)if(r.status==='fulfilled')disposeHeroModel(r.value);
  if(failure&&isCurrent()){
   console.warn('Mount',failure.reason);
   toast(names[id]+'骑乘模型加载失败，暂用旗帜标记位置')
  }
  return false
 }
 model.rig.attach(results[0].value,results[1].value);
 redraw=true;
 return true
}

// Horse and rider share a saddle frame. +Z points along the road.
// The four legs have independent pivots and ground contact times.
function mountedHero(id,rider=null,mount=null){
 const group=new T.Group(),torso=new T.Group(),neck=new T.Group(),tail=new T.Group();
 const legs=[],hip=1.08;
 const style=ridingRoster[id];
 group.add(torso);torso.position.y=hip;torso.add(neck,tail);
 const pivot=vec(0,.34,.55),wind=new T.Vector2();
 neck.position.copy(pivot);tail.position.set(0,.321,-.789);
 for(const s of [-1,1])for(const dir of [-1,1]){
  const x=.184*s,z=.548*dir,front=dir>0;
  const reach=hip-.063,a=reach*.53,d=reach*.47;
  const leg={s,x,z};
  leg.thigh=new T.Bone();leg.shin=new T.Bone();leg.foot=new T.Bone();
  group.add(leg.thigh,leg.shin,leg.foot);legs.push(leg);
  leg.foot.position.set(x,.063,z+s*.067);
  bendLeg(leg,vec(x,hip,z),leg.foot.position,a,d,front?1:-1)
 }
 let follow,phaseNow=0,weightNow=0;
 // The map can begin a march while the two GLBs decode. Attach them to
 // the existing IK frame without interrupting the current step.
 function attach(root,mount){
  const bit=bindMount(mount,group,torso,neck,tail,legs,wind,style);
  follow=seatRider(root,torso,neck,pivot,bit);
  follow(phaseNow,weightNow)
 }
 if(rider&&mount)attach(rider,mount);
 group.rig={torso,neck,hip,legs,tail,style,beast:true,mounted:true,attach,stride:{value:0},
  ride(phase,weight){
   phaseNow=phase;weightNow=weight;wind.set(phase,weight);
   const bounce=cos(phase+.45)*weight;
   neck.rotation.x=.149*weight-.106*bounce;
   if(follow)follow(phase,weight);
   tail.rotation.x=style.tail*(1+.21*sin(phase-.72))*weight;
   tail.rotation.y=(id===3?.29:.144)*sin(phase)*weight
  }};
 return group
}

// One full gallop has two rear contacts, two front contacts and a suspended phase.
// The motion is sampled by distance so switching the camera cannot slow the horse.
function gallopCycle(m,at,bearing,heightAt,distances){
 const length=distances.at(-1),scale=m.scale.y,rig=m.rig;
 const {style}=rig;
 const stride=style.stride*scale,speed=5.8;
 const ramp=Math.min(.105,length/speed*.43);
 const duration=Math.max(175,(length/speed+ramp)*1000);
 const edge=ramp*1000/duration;
 const stance=.215;
 const beats=[0,.148,.393,.541];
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
  // Follow the grade between the front and rear hooves on the mountain road.
  const pitchAt=(x,z)=>Math.atan2(heightAt(center.x+x,center.z+z)-heightAt(center.x-x,center.z-z),2*scale*.55);
  const base=scale*.55;
  const pitch=-style.pitch*sin(phase-.48)*weight-clamp(pitchAt(s*base,c*base),-.49,.49);
  const roll=.032*sin(phase)*weight+clamp(pitchAt(c*base,-s*base),-.26,.26);
  const frame=rig.torso;
  frame.rotation.set(pitch,0,roll);
  let hips=rig.hip+weight*(style.bob*cos(phase+.69)-.037);
  const reach=rig.hip-.063;
  const joints=rig.legs.map(leg=>{
   const front=leg.z>0,beat=beats[(front?2:0)+(leg.s>0?1:0)];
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
   const y=.063+(floor-center.y)/scale+style.lift*(front?1:.85)*lift*weight;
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
 return {pose,sample,distances,length,duration,stride,beats}
}
