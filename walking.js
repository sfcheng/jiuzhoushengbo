'use strict';
// Plant each foot in world space for the support phase. Distances along the
// route, rather than the number of map nodes, determine the footfalls.
const downAxis=vec(0,-1,0);
function limb(mesh,from,to,length,restAxis=downAxis){
 const axis=to.clone().sub(from);
 mesh.position.copy(from);mesh.scale.y=axis.length()/length;
 mesh.quaternion.setFromUnitVectors(restAxis,axis.normalize())
}
function bendLeg(leg,hip,ankle,upper,lower,direction=1,pole=vec(0,0,1)){
 upper=leg.thighLength??upper;lower=leg.shinLength??lower;
 const axis=ankle.clone().sub(hip),length=Math.max(.01,axis.length());axis.normalize();
 const along=clamp((length*length+upper*upper-lower*lower)/(2*length),0,upper);
 const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
 const knee=hip.clone().addScaledVector(axis,along);
 knee.addScaledVector(pole.projectOnPlane(axis).normalize(),direction*bend);
 limb(leg.thigh,hip,knee,upper,leg.upperAxis);limb(leg.shin,knee,ankle,lower,leg.lowerAxis)
}
// Fit the pelvis to both planted or swinging boots before solving the knees.
// The hip width and rest axes come from the rig, independently of the feet.
function solveStance(r,margin,turned=false){
 const base=r.torso,{x,z}=base.position,thigh=.43,shin=.373;
 for(const leg of r.legs){
  const foot=leg.foot;
  const hip=vec(leg.hipX??leg.x,0,0).applyQuaternion(base.quaternion);
  const lateral=foot.position.x-x-hip.x,along=foot.position.z-z-hip.z;
  const reach=(leg.thighLength??thigh)+(leg.shinLength??shin);
  const ceiling=foot.position.y-hip.y+Math.sqrt(Math.max(0,reach**2-lateral*lateral-along*along));
  base.position.y=Math.min(base.position.y,ceiling-margin)
 }
 for(const leg of r.legs){
  const hip=vec(leg.hipX??leg.x,0,0).applyQuaternion(base.quaternion).add(base.position);
  const knee=turned?vec(0,0,1).applyAxisAngle(vec(0,1,0),leg.foot.rotation.y*.78+base.rotation.y*.22):undefined;
  bendLeg(leg,hip,leg.foot.position,thigh,shin,1,knee)
 }
 if(r.drape){
  // The train sweeps out behind the trailing boot. Let the pelvis turn
  // inside the garment without twisting its entire hem or folding it
  // into the backs of the knees. Relax it as the body falls.
  const rear=Math.min(r.legs[0].foot.position.z,r.legs[1].foot.position.z);
  const trail=clamp((z-rear)/r.hip,0,.72);
  const flare=clamp((r.hip-base.position.y)/r.hip,0,.34);
  const hang=easeSlope((base.position.y-.27)/.43);
  const sweep=r.unit==='rank13'?1.14:.82;
  r.drape.rotation.set((sweep*trail+.56*flare-.63*base.rotation.x)*hang,
    -.74*base.rotation.y*hang,-.7*base.rotation.z*hang,'YXZ')
 }
}
function walkCycle(m,points,onMap=false,hit=null){
 const scale=m.scale.y,rig=m.rig,distances=[0];
 for(let i=1;i<points.length;i++)distances.push(distances.at(-1)+dist(points[i-1],points[i]));
 const length=distances.at(-1),steps=Math.max(1,Math.round(length/(scale*(rig.beast?.67:.625)))),step=length/steps;
 const heightAt=(x,z)=>onMap?walkHeight(x,z):points[0].y;
 function at(d){
  d=clamp(d,0,length);
  let i=1;while(i<points.length-1&&distances[i]<d)i++;
  let q=points[i-1].clone().lerp(points[i],(d-distances[i-1])/Math.max(.00001,distances[i]-distances[i-1]));
  q.y=heightAt(q.x,q.z);return q
 }
 function bearing(d){
  let a=at(d-step*.61),b=at(d+step*.61);return Math.atan2(b.x-a.x,b.z-a.z)
 }
 if(rig.mounted)return gallopCycle(m,at,bearing,heightAt,distances);
 if(rig.unit==='wolf')return wolfRun(m,at,bearing,distances,hit);
 if(rig.beastStride)return beastRun(m,at,bearing,distances,hit);
 if(rig.glide){
  const start=m.rotation.y,end=at(length),bird=rig.unit==='rank04';
  const heading=hit?Math.atan2(hit.x-end.x,hit.z-end.z):bearing(length);
  const turn=Math.atan2(sin(heading-start),cos(heading-start));
  const duration=(bird?310:415)+length*(bird?98:129);
  const cycles=Math.max(1,Math.round(duration/560));
  return {distances,steps,length,duration,pose(t){
   const u=easeSlope(t),lift=sin(PI*t),phase=tau*cycles*t;
   m.position.copy(at(length*u));
   m.position.y+=lift*lift*(.64+Math.min(.85,length*.17));
   const travel=bearing(length*u),yaw=start+Math.atan2(sin(travel-start),cos(travel-start))*easeSlope(t/.25);
   m.rotation.y=yaw+Math.atan2(sin(start+turn-yaw),cos(start+turn-yaw))*easeSlope((t-.73)/.27);
   rig.torso.position.set(0,rig.hip,0);
   rig.torso.rotation.set((bird?.46:.094)*lift,0,(bird?.14:.04)*sin(tau*t));
   rig.head.rotation.x=bird?-.26*lift:-.06*lift;
   rig.glide(phase,lift);
   return length*u
  }}
 }
 if(rig.wardens){
  // Carry angular velocity and lift through the attack handoff.
  // A move without a target still settles on the destination tile.
  const start=m.rotation.y,end=at(length);
  const heading=hit?Math.atan2(hit.x-end.x,hit.z-end.z):bearing(length);
  const turn=Math.atan2(sin(heading-start),cos(heading-start));
  const duration=510+length*166;
  const turns=Math.max(2,Math.round(duration*.00285));
  const spin=tau*turns-turn;
  const endSpeed=hit?spin/duration:0;
  function pose(t){
   t=clamp(t,0,1);
   const u=t-sin(tau*t)/tau,weight=sin(PI*t)**2;
   const phase=-spin*easeSlope(t)+endSpeed*duration*t*t*(1-t);
   m.position.copy(at(length*u));
   m.position.y+=Math.min(1.42,.42+length*.16)*sin(PI*t)**1.5;
   if(hit)m.position.y+=.2*easeSlope(t);
   m.rotation.y=start+phase;
   const r=m.rig;
   r.torso.position.set(0,r.hip,0);
   r.torso.rotation.set(.09*weight,0,-.1*weight);
   r.head.rotation.set(-.04*weight,.19*weight,0);
   for(const leg of r.legs){
    const foot=leg.foot;
    foot.position.set(leg.x,.117+(.085+.042*leg.s)*weight,-(.21+.075*leg.s)*weight);
    foot.rotation.set(-.51*weight,0,0);
    bendLeg(leg,vec(leg.x,r.hip,0),foot.position,.43,.373)
   }
   for(const {s,upper,lower,rest} of r.arms){
    upper.rotation.set(.19*weight,0,s>0?.074+.37*weight:-.074+.13*weight);
    lower.rotation.set(rest-.17*weight,0,0)
   }
   const [black,white]=r.wardens;
   black.group.position.y=.064*sin(phase)*weight;
   white.group.position.y=-black.group.position.y;
   if(t===1&&!hit)m.rotation.y=heading;
   return length*u
  }
  return {pose,distances,steps,length,duration,endSpeed,end}
 }
 let marks=rig.legs.map(leg=>distancesFor(leg));
 function distancesFor(leg){
  return Array.from({length:steps+1},(_,i)=>{
   let d=i*step,q=at(d),a=bearing(d);
   q.x+=scale*(leg.x*cos(a)+(leg.z||0)*sin(a));q.z+=scale*((leg.z||0)*cos(a)-leg.x*sin(a));
   q.y=heightAt(q.x,q.z);return q
  })
 }
 function pose(t){
  const u=clamp(t,0,1)*(steps+1),i=Math.min(steps,Math.floor(u)),v=u-i;
  const d=(i===0?v*v*.5:i===steps?steps-(1-v)*(1-v)*.5:i-.5+v)*step;
  const center=at(d),yaw=bearing(d),c=cos(yaw),s=sin(yaw);
  const weight=Math.min(1,u,steps+1-u),phase=PI*u;
  rig.spirit?.(phase*.34,0,weight);
  if(rig.unit==='rank36')rig.sway(phase*.32);
  if(rig.portrait)rig.sway(phase*.42,weight);
  m.position.copy(center);m.rotation.y=yaw;
  if(rig.flying){
   m.position.y+=Math.sin(t*PI)*1.42;
   rig.fly?.(phase,weight)
  }
  const sway=sin(phase)*.032*weight;
  let hips=(rig.hip??.92)-weight*(.026+.044*cos(phase)**2);
  const feet=rig.legs.map((leg,k)=>{
   const swings=(i%2===0)===(leg.s*(leg.z<0?-1:1)<0);
   const lift=swings?sin(PI*v):0,cur=marks[k];
   let q=swings?cur[Math.max(0,i-1)].clone().lerp(cur[Math.min(steps,i+1)],v*v*(3-2*v)):cur[i].clone();
   q.sub(center).multiplyScalar(1/scale);
   const foot=vec(q.x*c-q.z*s,q.y+(rig.beast?.063:.117)+lift*(.129+.047*cos(PI*v)),q.x*s+q.z*c);
   leg.foot.position.copy(foot);leg.foot.rotation.set(lift*(.17+.49*cos(PI*v)),0,0);
   if(leg.thighLength)return foot;
   let reach=rig.beast?rig.hip-.063:.803;
   let horiz=(foot.z-(leg.z||0))**2+(foot.x-leg.x-sway)**2;
   hips=Math.min(hips,foot.y+Math.sqrt(Math.max(reach*reach*.62,reach*reach-horiz))+.008);
   return foot
  });
  rig.torso.position.set(sway,hips,0);rig.torso.rotation.set(.058*weight,.115*cos(phase)*weight,-sway*.84);
  if(rig.legs[0]?.thighLength)solveStance(rig,0);
  else for(let j=0;j<rig.legs.length;j++){
   let leg=rig.legs[j],hip=vec(leg.x+sway,hips,leg.z||0);
   if(rig.beast)bendLeg(leg,hip,feet[j],(rig.hip-.063)*.53,(rig.hip-.063)*.47,leg.z>0?-1:1);
   else bendLeg(leg,hip,feet[j],.43,.373)
  }
  if(rig.stride)rig.stride.value=weight;
  if(rig.tail)rig.tail.rotation.y=sin(phase)*.265*weight;
  if(rig.maul)return d;
  for(let arm of rig.arms||[]){
   let swing=arm.s*cos(phase);
   arm.upper.rotation.x=(.39*swing+.12)*weight;
   arm.upper.rotation.z=arm.s*(arm.rest?.074:.059*weight);
   arm.lower.rotation.x=arm.grip?.wrist?arm.rest+.11*swing*weight:
    (arm.rest||0)*(1-.64*weight)+(-.216+.12*swing)*weight
  }
  return d
 }
 return {pose,distances,steps,length}
}
function startMarch(p,nodes,done){
 const m=heroModels[modelIndex(p)],points=p===me()&&nodes[0]!==p.n?
  ridingLine(p,nodes).map(v=>vec(v.x,walkHeight(v.x,v.z),v.z)):[m.position.clone(),...nodes.map(n=>anchor({n}))];
 const cycle=walkCycle(m,points,true);
 const duration=cycle.duration;
 const a={m,cycle,nodes,done,elapsed:0,duration,index:0,casters:[]};
 motion.push(a);
 cacheMarchShadows(a)
}
function cacheMarchShadows(action){
 action.m.traverse(o=>{if(o.castShadow){action.casters.push(o);o.castShadow=false}});
 worldView.userData.sun.shadow.needsUpdate=true
}
function advanceMarch(ms){
 const a=motion[0],dt=clamp(ms-(a.last??ms),0,65)*.001;
 a.last=ms;a.elapsed=Math.min(a.elapsed+dt*1000,a.duration);
 const t=a.elapsed/a.duration,d=a.cycle.pose(t);
 gameAudio.march(a,d,dt);
 while(a.index<a.nodes.length&&(t===1||d>=a.cycle.distances[a.index+1]))a.index++;
 const p=a.m.position;
 movingShade.value.set(p.x,p.z,sin(a.m.rotation.y),cos(a.m.rotation.y));
 if(!portraitView){
  // Ease in at the edge of the central region, never jump back to its center.
  const dx=p.x-focus.x,dz=p.z-focus.z;
  const k=Math.hypot(dx/(span*.26),dz/(span*.154));
  const follow=(1-Math.exp(-dt*9))*easeSlope((k-.53)/.77);
  focus.x+=dx*follow;focus.z+=dz*follow
 }
 if(t===1){
  for(const o of a.casters)o.castShadow=true;
  movingShade.value.x=1000;
  stage.userData.sun.shadow.needsUpdate=true;
  motion.shift();a.done();redraw=true
 }
}
