'use strict';
// Plant each foot in world space for the support phase. Distances along the
// route, rather than the number of map nodes, determine the footfalls.
const downAxis=vec(0,-1,0);
function limb(mesh,from,to,length){
 const axis=to.clone().sub(from);
 mesh.position.copy(from);mesh.scale.y=axis.length()/length;
 mesh.quaternion.setFromUnitVectors(downAxis,axis.normalize())
}
function bendLeg(leg,hip,ankle,upper,lower,direction=1){
 const axis=ankle.clone().sub(hip),length=Math.max(.01,axis.length());axis.normalize();
 const along=clamp((length*length+upper*upper-lower*lower)/(2*length),0,upper);
 const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
 const knee=hip.clone().addScaledVector(axis,along);
 knee.addScaledVector(vec(0,0,1).addScaledVector(axis,-axis.z).normalize(),direction*bend);
 limb(leg.thigh,hip,knee,upper);limb(leg.shin,knee,ankle,lower)
}
function walkCycle(m,points,onMap=false){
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
  m.position.copy(center);m.rotation.y=yaw;
  if(rig.flying){
   m.position.y+=Math.sin(t*PI)*1.42;
   rig.fly?.(phase,weight)
  }
  const sway=sin(phase)*.032*weight;
  let hips=(rig.beast?rig.hip:.92)-weight*(.026+.044*cos(phase)**2);
  const feet=rig.legs.map((leg,k)=>{
   const swings=(i%2===0)===(leg.s*(leg.z<0?-1:1)<0);
   const lift=swings?sin(PI*v):0,cur=marks[k];
   let q=swings?cur[Math.max(0,i-1)].clone().lerp(cur[Math.min(steps,i+1)],v*v*(3-2*v)):cur[i].clone();
   q.sub(center).multiplyScalar(1/scale);
   const foot=vec(q.x*c-q.z*s,q.y+(rig.beast?.063:.117)+lift*(.129+.047*cos(PI*v)),q.x*s+q.z*c);
   leg.foot.position.copy(foot);leg.foot.rotation.x=lift*(.17+.49*cos(PI*v));
   let reach=rig.beast?rig.hip-.063:.803;
   let horiz=(foot.z-(leg.z||0))**2+(foot.x-leg.x-sway)**2;
   hips=Math.min(hips,foot.y+Math.sqrt(Math.max(reach*reach*.62,reach*reach-horiz))+.008);
   return foot
  });
  rig.torso.position.set(sway,hips,0);rig.torso.rotation.set(.058*weight,.115*cos(phase)*weight,-sway*.84);
  for(let j=0;j<rig.legs.length;j++){
   let leg=rig.legs[j],hip=vec(leg.x+sway,hips,leg.z||0);
   if(rig.beast)bendLeg(leg,hip,feet[j],(rig.hip-.063)*.53,(rig.hip-.063)*.47,leg.z>0?-1:1);
   else bendLeg(leg,hip,feet[j],.43,.373)
  }
  if(rig.stride)rig.stride.value=weight;
  if(rig.tail)rig.tail.rotation.y=sin(phase)*.265*weight;
  for(let arm of rig.arms||[]){
   let swing=arm.s*cos(phase);
   arm.upper.rotation.x=(.39*swing+.12)*weight;
   arm.upper.rotation.z=arm.s*(arm.rest?.074:.059*weight);
   arm.lower.rotation.x=(arm.rest||0)*(1-.64*weight)+(-.216+.12*swing)*weight
  }
  return d
 }
 return {pose,distances,steps,length}
}
function startMarch(p,nodes,done){
 const m=heroModels[p.id],points=[m.position.clone(),...nodes.map(n=>anchor({n}))];
 const cycle=walkCycle(m,points,true);
 const duration=cycle.duration;
 motion.push({m,cycle,nodes,done,elapsed:0,duration,index:0,last:performance.now()})
}
function advanceMarch(ms){
 const a=motion[0],dt=clamp(ms-a.last,0,180)*.001;
 a.last=Math.max(a.last,ms);a.elapsed=Math.min(a.elapsed+dt*1000,a.duration);
 const t=a.elapsed/a.duration,d=a.cycle.pose(t);
 while(a.index<a.nodes.length&&(t===1||d>=a.cycle.distances[a.index+1]))a.index++;
 if(!portraitView){
  let p=a.m.position;
  if(Math.abs(focus.x-p.x)>span*.29||Math.abs(focus.z-p.z)>span*.153){
   let f=1-Math.exp(-dt*11);focus.x+=(p.x-focus.x)*f;focus.z+=(p.z-focus.z)*f
  }
 }
 stage.userData.sun.shadow.needsUpdate=true;
 if(t===1){motion.shift();a.done();redraw=true}
}
