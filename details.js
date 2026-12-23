'use strict';
// Pose legs in model space. The hip follows the rotated pelvis while the
// support foot stays on the ground during a thrust, stumble or collapse.
function plantSquad(r,step,lift,fold=0,lead=1){
 for(const leg of r.legs){
  const front=r.beast?leg.z>0:leg.s===lead,base=r.beast?.063:.117;
  const pivot=vec(leg.hipX??leg.x,0,leg.z||0).applyQuaternion(r.torso.quaternion).add(r.torso.position);
  const foot=leg.foot.position;
  foot.set(leg.x+leg.s*.083*fold,base+(front?lift:0),(leg.z||0)+(front?step:0));
  foot.z+=fold*(r.beast?(front?.15:-.13):front?.25:.065);
  leg.foot.rotation.set(front?-lift*1.3-.47*fold:fold*.49,0,0);
  if(r.beast){
   const len=r.hip-.063;bendLeg(leg,pivot,foot,len*.53,len*.47,front?-1:1)
  }else if(!leg.thighLength)bendLeg(leg,pivot,foot,.43,.373)
 }
 if(r.legs[0]?.thighLength)solveStance(r,0)
}
// Both blows share one combat result. Local time keeps the staff, spell,
// sound and recoil in sync at either playback speed.
const wardenLag=.38;
function wardenBlows({m,hit,hitHeight,projectile,preview,act}){
 return m.rig.tips.map((tip,index)=>{
  const sound=projectile?['spell','burst',index?1.12:.8]:['blade','thud',index?1.17:.86];
  return {m,tip,index,projectile,hit,sound,hitHeight,preview,act:act*(1-wardenLag)}
 })
}
function wardenTime(t,index){return clamp((t-index*wardenLag)/(1-wardenLag),0,1)}
// One and a half turns between impacts brings the opposite warden
// to the front. Match the incoming glide speed and brake only on exit.
function wardenOrbit(f,t){
 const first=(f.projectile?.29:.55)*(1-wardenLag),second=first+wardenLag;
 const a=f.projectile?.25:1.25,b=a+1.5,rate=1.5/wardenLag;
 if(t<first){
  const u=t/first,initial=f.walk?.endSpeed?f.walk.endSpeed*f.act/tau:0;
  return a*easeSlope(u)+first*u*(1-u)*(initial*(1-u)-rate*u)
 }
 if(t<=second)return a+(t-first)*rate;
 const u=(t-second)/(1-second),rest=3-b;
 return 3-rest*(1-u)**(rate*(1-second)/rest)
}
function wardenStrike(f,t,yaw){
 const last=wardenLag+.55*(1-wardenLag);
 const finish=easeSlope((t-last)/(1-last));
 const incoming=f.walk?.endSpeed;
 const spin=wardenOrbit(f,t);
 f.m.rotation.y-=tau*spin;
 if(incoming)f.m.position.y=f.walk.end.y+.2*(1-finish);
 if(t===1)f.m.rotation.y=yaw;
 const {m,hit,projectile}=f,r=m.rig;
 const target=(f.contactPoint||hit).clone();target.y+=f.hitHeight??1.03;
 r.duet=t<1;
 r.wardens.forEach(({group,bones},i)=>{
  const side=i?-1:1,body=group.rig,grip=bones.Grip;
  const u=wardenTime(t,i),ramp=(a,b)=>easeSlope((u-a)/(b-a));
  const contact=projectile?.29:.55;
  const lift=ramp(0,contact-.14),cut=ramp(contact-.14,contact);
  const release=1-ramp(contact,contact+.16);
  const wind=(lift-cut)*release,drive=cut*release;
  // The orbit carries the striker past the victim. Turn the shoulders
  // outwards briefly and let the staff sweep through the contact point.
  const hover=(incoming?0:.2*easeSlope(t/.16))*(1-finish);
  const arc=lift*release;
  group.position.set(side*(.407+.067*arc),hover+.12*wind,.03*wind);
  group.rotation.y=side*(.58*wind+1.12*drive);
  const core=body.torso;
  core.position.set(0,.92-.058*drive,0);
  core.rotation.set(-.18*wind+.25*drive,side*(.36*wind-.51*drive),side*.07*wind);
  body.head.rotation.set(-.11*wind+.12*drive,-core.rotation.y*.78,0);
  plantSquad(body,.19*drive,.058*wind);
  const active=body.arms[i?0:1],free=body.arms[i?1:0];
  free.upper.rotation.set(-.36*wind+.28*drive,0,side*(-.074+.12*drive));
  free.lower.rotation.set(-.17-.23*wind,0,0);
  active.upper.rotation.set(-1.58*wind-1.15*drive,-side*.4*drive,side*(.074+.54*wind-.19*drive));
  active.lower.rotation.set(active.rest-.32*wind+.81*drive,0,0);
  const wrist=active.grip.wrist;
  wrist.quaternion.copy(active.grip.neutral);
  if(!lift||!release)return;
  const inverse=core.quaternion.clone().multiply(active.upper.quaternion).multiply(active.lower.quaternion).invert();
  const swing=new T.Quaternion().setFromEuler(new T.Euler(-.68+2.17*cut,0,-side*.32*(1-cut)));
  wrist.quaternion.slerp(inverse.multiply(swing),lift*release);
  if(!drive)return;
  if(!projectile){
   // Close the remaining distance with a short glide. Account for
   // different target heights and the actual reach of each forearm.
   const gap=m.worldToLocal(target.clone()).sub(m.worldToLocal(grip.getWorldPosition(vec())));
   const reach=r.tips[i].point.length()*group.scale.y;
   const advance=clamp(1-reach/Math.max(gap.length(),.001),-.38,.82)*drive;
   group.position.addScaledVector(gap,advance);
   group.position.y=Math.max(-.105,group.position.y)
  }
  // Aim through the staff axis while preserving the palm's offset from the cuff.
  const point=wrist.worldToLocal(target.clone()),offset=grip.position.z;
  const along=Math.sqrt(Math.max(0,point.lengthSq()-offset*offset));
  wrist.quaternion.multiply(new T.Quaternion().slerp(
   new T.Quaternion().setFromUnitVectors(vec(0,along,offset).normalize(),point.normalize()),drive))
 })
}
// Treat the elbow as a hinge. Solve for the shoulder rotation that takes
// a point on the blade to the target, retaining the authored elbow bend.
function aimKunlunGrip(arm,target,aim,flex,bank,tip){
 const {wrist,mesh,neutral}=arm.grip,{upper,lower}=arm;
 wrist.quaternion.copy(neutral);
 if(!aim)return;
 wrist.rotateX(flex*aim);
 const line=upper.parent.worldToLocal(target.clone()).sub(upper.position);
 const q=lower.quaternion.clone().multiply(wrist.quaternion);
 const axis=(tip?tip.clone().normalize():vec(0,1,0)).applyQuaternion(q);
 const p=mesh.position.clone().applyQuaternion(q).add(wrist.position.clone().applyQuaternion(lower.quaternion)).add(lower.position);
 const along=p.dot(axis);
 const reach=Math.sqrt(Math.max(0,line.lengthSq()-p.lengthSq()+along*along))-along;
 const current=p.addScaledVector(axis,reach).applyQuaternion(upper.quaternion).normalize();
 const turn=new T.Quaternion().setFromUnitVectors(current,line.normalize());
 upper.quaternion.premultiply(new T.Quaternion().slerp(turn,aim));
 upper.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(line,arm.s*bank))
}
const kunlunDuration=[1180,1420,1710,1620,1560,1460,1620];
const kunlunHold=[49,44,94,71,67,50,76];
const kunlunForce=[1.42,1.16,2.12,1.69,1.62,1.31,1.76];
// Hold only the contact frame. Keep the turn, travel, recovery and the
// victim on the same clock, including accelerated autoplay and counters.
function kunlunClock(m,ms,act){
 if(!m.rig.weaponArm)return ms;
 const k=+m.rig.unit[5],contact=.55*act;
 return ms<=contact?ms:Math.max(contact,ms-kunlunHold[k]*act/kunlunDuration[k])
}
const swordRise=.264;
const kunlunHeight=[1.20,1.26,1.23,1.17,1.29,1.27,1.25];

// Face an off-axis target before starting the strike. In world space the
// support boot is stationary. The other one steps around it, so even a
// counterattack behind the unit does not spin both soles across the ground.
function prepareStrikeTurn(f){
 const {m,hit}=f,start=m.rotation.y;
 const yaw=Math.atan2(hit.x-m.position.x,hit.z-m.position.z);
 const angle=Math.atan2(sin(yaw-start),cos(yaw-start));
 const pairs=Math.max(1,Math.ceil(Math.abs(angle)/1.31));
 const duration=Math.abs(angle)<.03?0:(pairs*228+Math.abs(angle)*99)*(f.pace??1);
 f.facing=yaw;
 return {duration,pose(t){
  const r=m.rig,progress=t*pairs*2;
  const part=Math.min(pairs-1,Math.floor(progress/2)),phase=progress-part*2;
  const first=easeSlope(phase),second=easeSlope(phase-1),arc=angle/pairs;
  const side=Math.sign(angle),lift=sin(PI*phase);
  m.rotation.y=start+arc*(part+.5*(first+second));
  r.torso.rotation.set(0,0,0);
  r.torso.position.set(-side*.062*lift,r.hip-.045*easeSlope(Math.min(t,1-t)*6),0);
  r.spine?.rotation.set(.025*Math.abs(lift),.164*side*sin(PI*t),0);
  r.head.rotation.set(0,.31*side*sin(PI*t),0);
  for(const leg of r.legs){
   const u=leg.s===side?first:second;
   const turn=arc*(u-.5*(first+second));
   leg.foot.position.set(leg.x*cos(turn),.117+.073*sin(PI*u),-leg.x*sin(turn));
   leg.foot.rotation.set(0,turn,0)
  }
  solveStance(r,0)
 }}
}
// Solve the pelvis *before* the upper body. Each boot has a fixed contact
// point except during its own swing. Lower the belt to stay inside both
// leg-reach spheres instead of stretching the shin when the knee locks.
function kunlunBase(r,k,t,projectile){
 const s=r.weaponArm.s,lead=-1;
 const step=projectile?0:[.626,.427,0,0,.368,.436,.35][k];
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const pulse=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d));
 const stride=pulse(.122,.375,.716,.897);
 const support=step?pulse(0,.201,.23,.47)+pulse(.667,.806,.837,1):0;
 const drive=projectile?pulse(.052,.292,.39,.792):pulse(k===0?.37:.296,.57,.602,.83);
 const sit=projectile?pulse(0,.135,.15,.32):pulse(.008,.202,.244,.41);
 const load=projectile?pulse(0,.112,.13,.29):pulse(.012,.25,.354,.52);
 const settle=projectile?pulse(.065,.21,.45,.861):pulse(.19,.43,.676,.946);
 const base=r.torso;
 const width=Math.abs(r.legs[0].x);
 const push=step*(k===0?.485:.515);
 const x=step?lead*(.19*width*drive-Math.min(.146,.68*width)*support):s*width*(.19*load-.14*drive);
 const z=push*drive-(projectile?.056:.065)*sit+step*stride*(.12+(k===0?.254:.164)*load+.13*pulse(.642,.763,.77,.872));
 const twist=(k===5?-s:s)*(.272*load-(projectile?.148:.226)*drive);
 base.rotation.set(0,twist,0);
 base.position.set(x,r.hip-.092*sit-(projectile?.052:.087)*settle-step*.098*load,z);

 if(step){
  strikeFootwork(r,t,stride,step,{power:k===0?1:.78,turn:k===5?-1:1})
 }else{
  for(const leg of r.legs){
   leg.foot.position.set(leg.x,.117,0);
   leg.foot.rotation.set(0,0,0)
  }
 }
 solveStance(r,.007*(sit+settle),!!step)
}
// Forefoot support distances from the ankle in each skinned boot or hoof.
const forefootZ={
 rank00:.156,rank01:.209,rank02:.178,rank06:.138,
 rank10:.133,rank11:.121,rank12:.136,rank13:.149,rank14:.207,rank15:.169,rank16:.203,
 rank20:.126,rank21:.129,rank22:.145,rank23:.158,rank24:.162,rank25:.156,
 rank50:.165,rank51:.257,niutou:.238,rank53:.172,rank55:.136,rank56:.209
};
// In model space -X is the right side. Land that foot before the shoulder
// drives through. Roll the supporting ankle around the ball, not its origin.
// Only move the support point when the left foot actually leaves the floor.
function strikeFootwork(r,t,stride,length,{power=1,turn=1,height=.102,width=.024,open=0,back=0,spread=0}={}){
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const pivot=ramp(.318,.592)*(1-ramp(.654,.829));
 const roll=ramp(.293,.516)*(1-ramp(.643,.852));
 const gather=ramp(.602,.706)*(1-ramp(.901,1));
 for(const leg of r.legs){
  const foot=leg.foot;
  if(leg.s<0){
   const lift=height*sin(PI*stride);
   foot.position.set(leg.x-width*stride,.117+lift,length*stride);
   foot.rotation.set(-lift,-.104*stride,0,'YXZ');
   continue
  }
  const yaw=.174*open+turn*.535*power*pivot;
  const pitch=.375*power*roll;
  foot.rotation.set(pitch,yaw,0,'YXZ');
  const ball=vec(0,-.117,forefootZ[r.unit]);
  const lift=.044*sin(PI*open)+power*.024*sin(PI*gather);
  foot.position.set(leg.x+spread*open+.022*power*gather,.117+lift,.082*power*gather-back*open)
   .add(ball).sub(ball.applyQuaternion(foot.quaternion))
 }
}
// A short opening step with the rear foot lets the knee turn out under
// load. The lead boot lands before the hips accelerate into the swing.
function maulStance(r,t){
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const pulse=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d));
 const rear=pulse(.006,.109,.901,.997),lead=pulse(.124,.353,.739,.887);
 const coil=pulse(.024,.276,.313,.516),push=pulse(.324,.527,.616,.84);
 const sink=pulse(.005,.242,.293,.489),brace=pulse(.236,.427,.672,.909);
 const hips=-.407*coil+.31*push+.13*pulse(.5,.659,.691,.835);
 const shift=-.132*pulse(.08,.205,.266,.442)+.124*push-.124*pulse(.646,.782,.831,.949);
 r.torso.position.set(-shift,r.hip-.167*sink-.312*brace-.064*pulse(.75,.885,.911,1),.177*lead+.181*push+.074*coil*lead-.034*sink);
 r.torso.rotation.set(0,hips,0);
 strikeFootwork(r,t,lead,.636,{power:1.19,height:.132,width:.071,open:rear,back:.173,spread:.125});
 solveStance(r,.009*brace,true);
 // The spring in the rear leg winds the hips first. The shoulder line
 // catches up later and the shaft continues even as the hips brake.
 const wind=pulse(.048,.312,.394,.653),follow=pulse(.522,.689,.712,.946);
 const twist=-1.35*ramp(.042,.314)+2.72*ramp(.354,.687)-1.37*ramp(.703,.95)-hips;
 const lean=.182*sink+.113*brace;
 r.spine.rotation.set(lean,twist,-.089*wind+.132*follow,'YXZ');
 r.head.rotation.set(-lean*.74,-.74*(twist+hips),-r.spine.rotation.z*.71)
}
// For a given shaft direction each hand constrains Grip to a sphere
// centred on its shoulder, offset by the palm and grip spacing. Choose
// a point on the common circle, retaining a small bend in both elbows.
function maulReach(r,axis,extension,slope){
 const center=arm=>arm.upper.position.clone()
  .addScaledVector(maulPalm(axis,arm.s),arm.grip.mesh.position.z)
  .addScaledVector(axis,arm.s===1?.148:0);
 const a=center(r.weaponArm),b=center(r.offArm),ab=b.clone().sub(a);
 const reach=(r.weaponArm.lower.position.length()+r.weaponArm.grip.wrist.position.length())*extension;
 const radius=Math.sqrt(reach*reach-.25*ab.lengthSq());
 return a.lerp(b,.5).addScaledVector(vec(0,slope,1).projectOnPlane(ab.normalize()).normalize(),radius)
}
function maulSwing(f,t,goal){
 const {m}=f,r=m.rig;
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const pulse=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d));
 // Solve the bearing once in the contact stance, not the moving frame.
 // Tracking the victim every frame would brake the head before contact.
 const height=(goal.y-m.position.y)/m.scale.y,range=Math.hypot(goal.x-m.position.x,goal.z-m.position.z)/m.scale.x;
 if(f.maulAim?.height!==height||f.maulAim.range!==range){
  maulStance(r,.55);
  const target=r.spine.worldToLocal(m.localToWorld(vec(0,height,range)));
  const axis=vec(0,0,1),slope=clamp((height-1.26)*.51,-.44,.04);
  for(let i=0;i<32;i++){
   const p=maulReach(r,axis,.981,slope);
   axis.lerp(target.clone().sub(p).normalize(),.74).normalize()
  }
  f.maulAim={height,range,axis,slope}
 }
 maulStance(r,t);
 const open=pulse(.024,.279,.722,.984),drive=pulse(.31,.497,.625,.851);
 const wind=pulse(.095,.332,.403,.55),follow=pulse(.551,.693,.721,.943);
 const {axis:contact,slope}=f.maulAim;
 const axis=contact.clone().applyAxisAngle(vec(0,1,0),.48*sin(clamp((t-.55)*12,-PI/2,PI/2)));
 axis.y+=.24*wind-.212*follow;axis.normalize();
 const p=maulReach(r,axis,.815+.166*drive,slope-.074*wind-.113*follow);
 const guard=vec(-.42,.86,.28).normalize();
 maulGuard(r,vec(-.095,.352,.445).lerp(p,open),guard.lerp(axis,open).normalize())
}
// Rigid two-hand binding for the staff and spear. The palms stay
// 148 mm apart, including at full extension and in the carry pose.
function wulinPole(r,t,action){
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const spear=r.unit==='rank25';
 const step=ramp(.08,.38)*(1-ramp(.713,.897));
 const wind=ramp(0,.304)*(1-ramp(.356,.55));
 const drive=ramp(.323,.55)*(1-ramp(.634,.932));
 const follow=ramp(.55,.714)*(1-ramp(.73,1));
 // Rotate the chest through the blow. A diagonal shaft in chest
 // space leaves a clear channel for the butt alongside the ribs.
 const twist=(spear?.12:-.71)*wind+.525*drive+(spear?.045:.82)*follow;
 if(action){
  r.torso.rotation.set(.088*wind+.144*drive,twist,0,'YXZ');
  r.torso.position.set(.102*wind*(1-ramp(.18,.36))-.091*drive,r.hip-(spear?.028:.125)*wind-(spear?.151:.174)*step,
    .084*step+.124*wind*step+(spear?.24:.153)*drive-.033*wind);
  r.head.rotation.set(-.063*drive,-twist*.81,0);
  strikeFootwork(r,t,step,spear?.692:.572,{height:.091,power:spear?.91:1.18});
  solveStance(r,.006*step,true)
 }
 const extension=.76+(spear?.186:.172)*drive-.085*wind;
 const slope=-.36-.082*wind-.22*drive;
 const height=action?(action.hitHeight??1.27)/action.m.scale.y:1.27;
 const axis=vec(-.53-.16*drive-.31*wind,.765-.49*wind+(-.59+clamp(height-1.12,-.41,.28))*drive,
  .38+.47*wind+.48*drive).normalize();
 maulGuard(r,maulReach(r.pole,axis,extension,slope),axis)
}
// Keep the first rising cut outside the body. Open the empty hand behind
// the lead shoulder, then carry the diagonal through to the other hip.
function swordCut(r,m,t,goal){
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const pulse=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d));
 const coil=pulse(.008,.161,.18,.351);
 const pass=pulse(.156,.308,.314,.454);
 const lift=pulse(.303,.422,.427,.549);
 const drive=pulse(.358,.567,.669,.878),follow=pulse(.55,.672,.689,.876);
 const step=pulse(.143,.367,.731,.884),low=pulse(.135,.324,.681,.917);
 const load=pulse(.018,.165,.202,.364)+pulse(.663,.785,.828,.943);
 const pelvis=-.32*coil+.173*pass-.148*lift+.325*drive;
 r.torso.position.set(.145*load-.14*drive,r.hip-.167*coil-.115*low-.079*drive-.075*pulse(.745,.88,.913,1),
  -.052*coil+.171*step+.216*drive);
 r.torso.rotation.set(0,pelvis,0);
 strikeFootwork(r,t,step,.729,{power:1.08,width:.034,open:pulse(.007,.135,.901,1),back:.247});
 solveStance(r,.006*low,true);
 const yaw=-.83*coil+.32*pass-.55*lift+.295*drive+.59*follow;
 const pitch=.274*coil-.096*lift+.38*drive;
 const roll=.18*coil-.18*lift-.135*drive;
 r.spine.rotation.set(pitch,yaw-pelvis,roll,'YXZ');
 r.head.rotation.set(-pitch*.87,-yaw*.91,-roll*.83);
 const off=r.offArm,open=pulse(.19,.343,.672,.904);
 off.upper.rotation.set(-1.26*coil,.41*coil,.074+.47*coil,'YXZ');
 const balance=vec(.83-.5*drive,.12+.12*drive,-.46-.48*drive)
  .applyQuaternion(r.torso.quaternion.clone().multiply(r.spine.quaternion).invert());
 off.upper.quaternion.slerp(new T.Quaternion().setFromUnitVectors(
  off.lower.position.clone().normalize(),balance.normalize()),open);
 off.lower.rotation.set(off.rest-.85*coil+.089*open,0,-.13*coil);
 // Specify the blade line relative to the shoulder. At the crossing
 // the actual target replaces the guide, including low animal targets.
 const arm=r.weaponArm;
 const form=pulse(.005,.189,.706,.98),reach=pulse(.113,.239,.31,.422)+pulse(.404,.519,.664,.859);
 arm.upper.rotation.set(-1.04*form,0,-.074-.43*form,'YXZ');
 arm.lower.rotation.set(arm.rest+.89*reach,0,.04*reach);
 const shoulder=arm.upper.getWorldPosition(vec());
 const direction=goal.clone().sub(shoulder).normalize().applyQuaternion(m.quaternion.clone().invert());
 const lowGuard=vec(-.3,-.56,1),highGuard=vec(.51,.38,.84);
 const line=vec(-.97,-.66,.21).lerp(lowGuard,ramp(.166,.239))
  .lerp(highGuard,ramp(.22,.324)).lerp(vec(-.55,.97,.23),ramp(.304,.428));
 // Offset the entire rising arc to meet the target without flattening
 // its tangent. The second pass cuts down across the first one.
 const rise=pulse(.195,.249,.278,.344);
 const crossing=lowGuard.lerp(highGuard,easeSlope((swordRise-.22)/.104)).normalize();
 line.normalize().addScaledVector(direction.clone().sub(crossing),rise);
 const slash=vec(.63,.777,0).normalize();
 const angle=t<.55?-1.31*sin(PI*.5*clamp((.55-t)/.127,0,1)):.834*sin(PI*.5*clamp((t-.55)/.081,0,1));
 direction.applyAxisAngle(slash,angle);
 line.normalize().lerp(direction,ramp(.407,.493)).lerp(vec(-.98,.03,.48),ramp(.701,.857));
 const length=1.43+(shoulder.distanceTo(goal)-1.43)*(rise+pulse(.424,.531,.57,.675));
 const target=shoulder.add(line.normalize().applyQuaternion(m.quaternion).multiplyScalar(length));
 aimKunlunGrip(arm,target,form,.762,.17*coil+.36*pass+.72*lift+1.24*drive-.72*follow)
}
// A strike travels through the contact plane. The weapon is still moving
// at contact, then brakes over a shorter arc while the feet stay planted.
function kunlunStrike(f,t,ramp){
 const {m,projectile}=f,r=m.rig,core=r.spine;
 const arm=r.weaponArm,off=r.offArm,{upper,lower,s,rest}=arm;
 const k=+r.unit[5],impact=projectile?.29:.55;
 const goal=(f.contactPoint||f.hit).clone();goal.y+=f.hitHeight??kunlunHeight[k];
 const weight=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d));
 if(k===2)return maulSwing(f,t,goal);
 if(k===3)return swordCut(r,m,t,goal);
 kunlunBase(r,k,t,projectile);
 const wind=projectile?weight(.005,.133,.135,.301):weight(.026,.286,.363,.55);
 const power=projectile?weight(.104,.324,.39,.845):weight(k===0?.388:.349,.58,.604,.912);
 const through=projectile?weight(.29,.413,.49,.863):weight(.526,.663,.712,.938);
 const brace=projectile?weight(.005,.18,.42,.88):weight(.025,.31,.56,.89);
 const aim=projectile?weight(.117,.29,.373,.711):weight(.34,.55,.61,.9);
 const offset=t-impact;
 function sweep(before,after,span=.178){
  return offset<0?-before*sin(Math.min(1,-offset/span)*PI*.5)
                 :after*sin(Math.min(1,offset*before/(span*after))*PI*.5)
 }
 function stance(turn,pitch,lean){
  // The rib cage follows the pelvis and the gaze stays on the victim.
  core.rotation.set(pitch,s*turn*.73,s*lean*.69,'YXZ');
  r.head.rotation.set(-pitch*.7,-.81*(r.torso.rotation.y+core.rotation.y),-core.rotation.z*.7)
 }
 function guard(raise,fold,spread,sweep=0){
  off.upper.rotation.set(-raise*.85,s*sweep,-s*(.074+spread*.75));
  off.lower.rotation.set(off.rest-fold-.33*brace,0,-s*.13*brace)
 }
 function wield(raise,fold,spread,turn,flex,bank=0){
  upper.rotation.set(-raise,s*turn,s*(.074+spread),'YXZ');
  const thrust=!projectile&&(k===0||k===1);
  const extend=thrust?weight(.451,.608,.616,.89):power;
  const elbow=projectile?-.5:[-.116,-.105,0,-.28,-.21,-.43,-.17][k];
  lower.rotation.set((rest-fold)*(1-extend)+elbow*extend,0,-s*.04*extend);
  if(thrust)bank+=.89*extend;
  aimKunlunGrip(arm,goal,thrust?weight(.185,.461,.62,.942):aim,flex,bank);
  if(!projectile&&k!==0&&k!==1){
   const angle=sweep(k===5?.89:.88,k===5?.61:.4,.168);
   const axis=k===5?vec(.13,-1,0):k===6?vec(.12,-1,0):vec(1,.09,0);
   axis.normalize().applyQuaternion(r.torso.quaternion.clone().multiply(core.quaternion).invert());
   upper.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,angle*weight(.308,.484,.64,.844)))
  }
 }
 switch(k){
 case 0:{
  // Peachwood jian: lift to parry outside, draw to the hip, step and stab.
  const parry=weight(0,.163,.17,.36),pull=weight(.125,.31,.385,.532);
  stance(.93*pull-.39*power,.155*wind+.335*power,.17*parry-.085*power);
  guard(1.28*wind-.85*power,.53*wind+.16*power,.34*wind+.91*power);
  wield(1.04*parry-.66*pull+1.03*power,.26*parry-.24*power,
        .33*parry+.12*pull-.13*power,.28*parry-.34*power,.76);
  break
 }
 case 1:{
  // The talisman staff draws a seal. In close quarters set the shaft
  // outside the opponent's guard and drive the ferrule forward.
  if(!projectile){
   stance(.53*wind-.33*power,.17*power,.08*wind);
   guard(.73*wind-.31*power,.8*wind,.47*power);
   wield(-.26*wind+.94*power,-.29*power,.56*wind+.17*power,.33*wind-.24*power,.81);
   break
  }
  const circle=sin(PI*ramp(0,.225))*wind;
  stance(.73*wind-.61*power,.22*power-.095*wind,.22*circle);
  guard(.62*brace+.38*power,.93*brace-.47*power,.14*brace,-.51*brace);
  wield(1.02*wind+.93*power+.43*circle,.27*wind-.27*power,
        .31*wind+.14*power,.286*circle-.19*power,.51,.19*wind);
  break
 }
 case 4:{
  // Raise the thunder seal skyward, then cast down from above the brow.
  const high=weight(0,projectile?.145:.32,projectile?.157:.33,projectile?.31:.57);
  if(!projectile){
   stance(.58*high-.5*power,-.14*wind+.23*power,.13*wind);
   guard(.65*wind-.26*power,.33*high,.51*power);
   wield(1.13*high+.94*power+.14*through,-.43*high-.26*power-.48*through,
         .47*high+.18*power,-.32*high-.18*power,.77,.64*power);
   break
  }
  stance(.65*wind-.71*power,-.248*high+.363*power,-.21*high);
  guard(.58*brace+.5*power,.42*high,.69*high+.33*power,.32*power);
  wield(1.53*high+.813*power+.19*through,-.402*high-.27*power-.46*through,
        .46*high+.29*power,.22*high-.14*power,.56);
  break
 }
 case 5:{
  // Whisk: a backhand flick. The ferrule changes direction first and
  // the wave runs down the fibres, opening them out across the target.
  const cross=weight(.025,.283,.32,.535);
  stance(-1.03*cross+.51*power+.79*through,.163*wind+.219*power,
         -.17*cross+.123*through);
  guard(.46*wind-.12*power,.78*wind+.33*power,.51*power+.86*through);
  wield(.52*wind+.98*power+.23*through,.06*wind-.31*power-.186*through,
        .07*wind+.05*power+.4*through,-.53*wind+.19*power+.24*through,.81,.41*power);
  r.whisk.forEach((bone,i)=>{
   const lag=i*.035,fan=weight(.29+lag,.462+lag,.545+lag,.913+lag);
   const curl=weight(.56+lag,.788+lag,.798+lag,.922+lag);
   bone.rotation.set(.18*cross-.24*fan+.17*curl,.127*fan,
     .18*cross-[1.36,1.04,.74][i]*fan+.139*curl)
  });
  break
 }
 case 6:{
  // A low circle of the sceptre under the sleeve, followed by an open
  // palm and a level release. Keep the torso upright under the crown.
  if(!projectile){
   stance(.43*wind-.208*power-.12*through,.115*power,-.115*wind);
   guard(.29*wind+.36*power,.89*brace,.59*wind+.46*power);
   wield(.16*wind+.94*power+.48*through,.13*wind-.27*power,.63*wind+.29*power+.21*through,
         .21*wind-.17*power-.32*through,.8,.64*power);
   break
  }
  const sweep=weight(0,.16,.17,.33);
  stance(-.72*wind-.42*power,.165*power,-.18*wind);
  guard(.61*wind+1.65*power,.87*wind+.17*power,.42*wind+.097*power,-.21*power);
  wield(-.32*sweep+.85*power,-.5*sweep-.17*power,1.23*sweep+.23*power,
        -.23*sweep-.22*power,.55,-.22*wind);
  break
 }
 }
}
// The knife is its own skinned rigid part. Hand it off in world space
// twice, resetting its pivot before returning to the carry pose.
function doubleThrow(f,t,ramp){
 const {m,hit}=f,r=m.rig,blade=r.knife,grip=blade.parent;
 const second=t>=.36,release=second?.405:.207,impact=second?.55:.352;
 const cast=ramp(.09,.207)*(1-ramp(.221,.312))+ramp(.312,.405)*(1-ramp(.47,.87));
 const ready=ramp(0,.12)*(1-ramp(.49,.93));
 const step=ramp(.07,.35)*(1-ramp(.687,.889));
 r.torso.position.set(.051*ready-.097*cast,r.hip-.094*step,.15*cast);
 r.torso.rotation.set(.18*cast,-.44*ready+.87*cast,.057*step);
 r.head.rotation.set(-.14*cast,-.87*r.torso.rotation.y,0);
 strikeFootwork(r,t,step,.33,{height:.096,power:.75});
 solveStance(r,.003*step,true);
 const [arm,off]=r.arms;
 off.upper.rotation.set(.66*cast-.69*ready,0,.46*ready);
 off.lower.rotation.x=off.rest-.42*ready;
 arm.upper.rotation.set(-1.18*ready,0,-.074-.89*ready+.92*cast);
 arm.lower.rotation.set(arm.rest-.83*ready+1.93*cast,0,0);
 const goal=hit.clone();goal.y+=f.hitHeight??1.12;
 aimKunlunGrip(arm,goal,cast,.81,0);
 blade.quaternion.identity();blade.position.set(0,0,0);
 blade.scale.setScalar(t<impact?1:second?ramp(.71,.79):0);
 if(t<release||t>=impact)return;
 const u=(t-release)/(impact-release);
 const start=grip.getWorldPosition(vec());
 const direction=goal.clone().sub(start).normalize();
 const center=start.lerp(goal,u).addScaledVector(direction,-.32*u*m.scale.x);
 center.y+=.134*sin(PI*u);
 blade.position.copy(grip.worldToLocal(center));
 direction.y+=.14*cos(PI*u);
 blade.quaternion.copy(grip.getWorldQuaternion(new T.Quaternion())).invert()
  .multiply(new T.Quaternion().setFromUnitVectors(vec(0,1,0),direction.normalize()))
}
function strikePose(f,t){
 const {m,hit,projectile}=f,r=m.rig;
 if(r.unit==='wolf')return wolfPounce(f,t);
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const yaw=Math.atan2(hit.x-m.position.x,hit.z-m.position.z);
 f.facing??=m.rotation.y;
 m.rotation.y=f.facing+Math.atan2(sin(yaw-f.facing),cos(yaw-f.facing))*ramp(0,r.wardens?.155:.22);
 if(r.unit==='ape'&&projectile)return wildAttack(f,t,sin(t*PI));
 if(r.beastStrike)return r.beastStrike(f,t,ramp);
 if(r.knife&&projectile)return doubleThrow(f,t,ramp);
 if(r.archer&&projectile)return bowShot(f,t,ramp);
 if(r.wardens)return wardenStrike(f,t,yaw);
 if(r.pole)return wulinPole(r,t,f);
 if(r.weaponArm)return kunlunStrike(f,t,ramp);
 const draw=ramp(0,.28)*(1-ramp(.28,.51)),drive=ramp(.27,.55)*(1-ramp(.62,1));
 const step=ramp(.18,.49)*(1-ramp(.67,1)),air=sin(PI*step);
 const follow=ramp(.42,.63)*(1-ramp(.65,1));
 const core=r.torso,base=r.hip||.92;
 if(r.unit==='rank04'){
  // Gain height on the backswing, then drive both talons through the contact.
  const climb=ramp(0,.27)*(1-ramp(.27,.55)),strike=ramp(.25,.55)*(1-ramp(.57,.92));
  core.position.set(0,base+.53*climb+.31*strike,.87*strike-.09*climb);
  core.rotation.set(.34*climb-.34*strike,.08*climb,.09*drive);
  r.head.rotation.x=.52*strike-.09*climb;
  r.fly(tau*(1.5*t+.18),.86*sin(PI*t),.53+.44*strike,strike);
  return
 }
 if(r.unit==='rank05'){
  const loose=projectile?.29:.55;
  const toss=ramp(loose-.18,loose)*(1-ramp(loose+.055,.91));
  const gather=ramp(0,loose-.13)*(1-ramp(loose-.13,loose));
  const {upper,lower}=r.arms[0];
  core.position.set(0,base+.085*gather,.12*toss);
  core.rotation.set(-.05*gather+.07*toss,.41*toss-.12*gather,.04*gather);
  r.head.rotation.y=-.79*core.rotation.y;
  upper.rotation.set(.24*gather-.19*toss,.31*toss,-.05*gather);
  lower.rotation.set(-.22*toss,.26*gather,.11*gather);
  r.glide(tau*t,.33*toss);
  return
 }
 if(r.unit==='rank36'){
  // The coil stays planted as the middle head darts between the flanking pairs.
  core.position.set(0,base,.078*drive);
  core.rotation.set(0,.08*draw-.05*drive,0);
  r.sway(t,drive-.19*draw);
  return
 }
 if(r.beast){
  const rise=r.hover?.29*sin(t*PI):.12*air;
  core.position.set(0,base*(1-.21*draw-.12*follow)+rise,(projectile?.1:.27)*drive-.078*draw);
  core.rotation.set(-.28*draw+.26*follow,.14*draw-.11*follow,.06*drive);
  if(r.tail)r.tail.rotation.y=.49*draw-.36*follow;
  r.fly?.(tau*t,1-t);
  r.sway?.(t,drive);
  plantSquad(r,.27*step,.16*air);
  return
 }
 if(r.spirit){
  // A small sliding step under the skirt. Unfurl the fan on release.
  const pulse=projectile?ramp(.06,.29)*(1-ramp(.35,.85)):drive;
  const reach=projectile?.095:r.unit==='rank32'?.714:.58;
  core.position.set(0,base+.067*draw,reach*pulse-.06*draw);
  core.rotation.set(-.038*draw+.06*pulse,.28*draw-.34*pulse,0);
  r.head.rotation.y=-.79*core.rotation.y;
  r.spirit(t,pulse);
  plantSquad(r,reach*pulse,.058*air);
  for(const {upper,lower,s,rest} of r.arms){
   const extend=(s>0?1:.52)*pulse;
   upper.rotation.set(.14*draw-(r.unit==='rank32'?.71:1.24)*extend,-s*.16*pulse,s*(.074+.24*draw+.18*extend));
   lower.rotation.set(rest-.38*draw-.098*extend,0,0)
  }
  return
 }
 if(r.unit==='rank30'){
  // Step into the strike. The paw follows the hips, then rakes across
  // the chest while the rear leg takes the weight on recovery.
  const rake=ramp(.39,.69)*(1-ramp(.7,1));
  core.position.set(-.05*draw,base-.138*draw-.147*drive,.43*drive-.105*draw);
  core.rotation.set(-.081*draw+.34*drive,.47*draw-.44*drive,.08*draw-.083*drive);
  r.head.rotation.set(.072*draw-.22*drive,-.83*core.rotation.y,0);
  plantSquad(r,.55*step,.096*air);
  for(const {upper,lower,s,rest} of r.arms){
   const lead=s>0;
   upper.rotation.set(lead?.59*draw-2.01*drive+.47*rake:-.74*draw+.51*drive,
                      lead?.34*draw-.32*rake:0,s*(.074+.49*draw+(lead?.14*drive-.32*rake:.28*drive)));
   lower.rotation.set(rest-.55*draw-(rest+.053)*drive,0,0)
  }
  return
 }
 if(r.unit==='rank34'){
  // Rear hip loads first, then the shoulders and both paws come down together.
  const wind=ramp(0,.32)*(1-ramp(.34,.56)),slam=ramp(.35,.55)*(1-ramp(.62,1));
  core.position.set(0,base-.042*wind-.22*slam,.32*slam-.059*wind);
  core.rotation.set(-.25*wind+.54*slam,.29*wind-.18*slam,0);
  r.head.rotation.set(.12*wind-.36*slam,-core.rotation.y,0);
  plantSquad(r,.43*step,.144*air,.49*slam);
  for(const {upper,lower,s,rest} of r.arms){
   upper.rotation.set(-2.26*wind-1.62*slam,-s*.26*slam,s*(.074+.44*wind-.28*slam));
   lower.rotation.set(rest-.62*wind,0,0)
  }
  return
 }
 // Load the left leg, land the right, then shift weight across the stance.
 const side=r.arms[0]?.grip?-1:1;
 const thrust=f.thrust||!!r.hand;
 const cast=ramp(.19,.35)*(1-ramp(.51,.96));
 core.position.set(side*.034*draw,base-.094*draw-.078*step,projectile?.06*cast:.17*drive-.076*draw);
 if(r.unit==='rank56')core.position.z-=.145*drive;
 if(r.knife&&!projectile)core.position.z+=.258*drive;
 core.rotation.set(-.14*draw+.22*drive,side*(.51*draw-(thrust?.27:.65)*follow),side*(.096*draw-.081*drive));
 if(r.hand){
  core.position.z+=.245*drive;
  core.rotation.y=.43*draw-.42*drive;
  r.head.rotation.y=-core.rotation.y*.78
 }
 if(side<0){
  const stride=projectile?ramp(.045,.237)*(1-ramp(.665,.895)):ramp(.088,.393)*(1-ramp(.724,.897));
  const length=projectile?.15:(r.unit==='niutou'||r.knife)?.545:.433;
  const power=projectile?.48:thrust?.8:r.unit==='niutou'?1.14:1;
  const load=ramp(.012,.172)*(1-ramp(.206,.378));
  core.position.x+=power*(.126*load-.087*drive+.082*ramp(.645,.782)*(1-ramp(.826,.94)));
  if(!projectile){
   // Carry the pelvis over the landing foot while the shoulders are
   // still winding up. Waiting for the cut forces a locked front knee.
   const land=ramp(.152,.373)*(1-ramp(.392,.54));
   core.position.z+=length*.438*land;
   core.position.y-=.068*land
  }
  strikeFootwork(r,t,stride,length,{height:projectile?.065:.105,power});
  solveStance(r,.002*stride,true)
 }else plantSquad(r,(projectile?.12:.37)*step,.101*air,0,-1);
 for(const arm of r.arms){
  const {upper,lower,s,rest=0}=arm;
  const active=s===side;
  const extend=projectile?cast:drive;
  const swing=projectile?-1.32*cast:thrust?-1.47*drive:-2.19*drive+.91*follow;
  upper.rotation.set(active?.74*draw+swing:-.78*draw+.46*extend,side*(active?-.36*follow:.16*draw),
   s*((rest?.074:0)+.54*draw+(active&&!thrust?.49:.22)*extend));
  lower.rotation.set(rest-(active?1.03:.5)*draw-(rest+.12)*extend,0,s*.12*extend)
  if(r.hand&&active){
   // Point the forearm and hand at the target without scaling either
   // bone. Rotate about the shoulder in the torso's reference frame.
   upper.rotation.set(.09*draw-1.34*drive,0,.074+.23*draw-.25*drive);
   lower.rotation.set(rest-1.11*draw+.22*drive,0,0);
   if(drive){
    const target=hit.clone();target.y+=f.hitHeight??1.03;
    const aim=core.worldToLocal(target).sub(upper.position).normalize();
    const hand=r.hand.clone().applyQuaternion(lower.quaternion).add(lower.position)
     .applyQuaternion(upper.quaternion).normalize();
    const turn=new T.Quaternion().setFromUnitVectors(hand,aim);
    upper.quaternion.premultiply(new T.Quaternion().slerp(turn,drive))
   }
   continue
  }
  if(r.shield&&!active){
   // Counter-rotate the strapped shield to keep its boss facing the opponent.
   upper.rotation.set(-.32*draw-.14*drive,.08*drive,.19*draw+.22*drive);
   lower.rotation.set(rest-.49*draw-.14*drive,0,0);
   const inverse=core.quaternion.clone().multiply(upper.quaternion).multiply(lower.quaternion).invert();
   const guard=new T.Quaternion().setFromEuler(new T.Euler(-.11,.23,-.03));
   r.shield.quaternion.identity().slerp(inverse.multiply(guard),ramp(0,.22)*(1-ramp(.7,1)));
   continue
  }
  if(r.swordsman&&active){
   const weight=ramp(0,.31)*(1-ramp(.63,1)),cut=ramp(.31,.62);
   upper.rotation.set((-1.96+1.31*cut)*weight,.37*cut*weight,-.074-(.54-.64*cut)*weight);
   lower.rotation.set(rest+.38*weight+.49*cut*weight,0,-.08*weight);
   // Place the edge on the descending diagonal at contact, then follow through.
   const target=hit.clone();target.y+=f.hitHeight??1.03;
   const sweep=clamp((t-.55)/.14,-1,1);
   target.addScaledVector(vec(.68*sweep,-.89*sweep,0).applyQuaternion(m.quaternion),m.scale.y);
   const strike=ramp(.33,.495)*(1-ramp(.63,.91));
   aimKunlunGrip(arm,target,strike,.64,.28*strike);
   arm.grip.wrist.rotateX(.39*weight*(1-strike));
   r.portrait.expression(.38*(1-weight),0,0);
   r.head.rotation.set(-.09*draw+.11*drive,-core.rotation.y*.85,0);
   continue
  }
  if(r.unit==='niutou'&&active){
   // Wind the weapon up outside the horns, then lead with the cutting edge.
   const load=ramp(0,.31),cut=ramp(.31,.6),settle=ramp(.64,1);
   const weight=load*(1-settle);
   upper.rotation.set((-2.25+1.79*cut)*weight,.28*weight,-.074-.46*weight+.48*cut*weight);
   lower.rotation.set(rest+(.63+.42*cut)*weight,0,-.045*weight);
   const grip=arm.grip.wrist;
   const pose=new T.Quaternion().setFromEuler(new T.Euler(1.47+.25*cut,-.26+.42*cut,.14-.68*cut,'ZXY'));
   grip.quaternion.copy(arm.grip.neutral).slerp(pose,weight);
   r.head.rotation.x=-.113*draw+.154*drive;
   continue
  }
  if(arm.grip?.wrist){
   const phase=projectile?.29:.55;
   if(projectile){
    // Keep the staff clear of the cheek. Open the elbow on the planted
    // foot before the spell leaves the tip, then draw back to guard.
    const send=ramp(.073,.29)*(1-ramp(.412,.84));
    upper.rotation.set(-1.16*send,.13*send,s*(.074+.19*send));
    lower.rotation.set(rest+(.24-rest)*send,0,0)
   }
   const goal=hit.clone();goal.y+=f.hitHeight??1.03;
   const weight=ramp(phase-.18,phase)*(1-ramp(phase+.063,.89));
   aimKunlunGrip(arm,goal,weight,.722,.39*weight,projectile&&r.tips?.[0].point);
   continue
  }
  if(arm.grip){
   const {mesh,lean}=arm.grip;
   if(projectile&&r.tips){
    mesh.rotation.set(lean+.46*draw,-.24,-.21);
    const aim=ramp(.15,.29)*(1-ramp(.45,.84));
    if(aim){
     const target=hit.clone();target.y+=f.hitHeight??1.03;
     const axis=r.tips[0].point.clone().normalize();
     const turn=new T.Quaternion().setFromUnitVectors(axis,mesh.worldToLocal(target).normalize());
     mesh.quaternion.multiply(new T.Quaternion().slerp(turn,aim))
    }
    continue
   }
   if(['rank00','rank01','rank02','rank56'].includes(r.unit)){
    // Set the axis of the long weapon from the reconstructed fist to the target.
    mesh.rotation.set(lean+.46*draw,-.24,-.21);
    const aim=ramp(.3,.55)*(1-ramp(.61,.97));
    if(aim){
     const target=hit.clone();target.y+=f.hitHeight??1.03;
     const direction=mesh.worldToLocal(target).normalize();
     const turn=new T.Quaternion().setFromUnitVectors(vec(0,1,0),direction);
     mesh.quaternion.multiply(new T.Quaternion().slerp(turn,aim))
    }
    continue
   }
   // Counter-rotate the grip as the elbow rises, then turn the point into the hit.
   const reach=projectile?.55*cast:drive;
   mesh.rotation.x=lean+.37*draw+reach*(1.62-lean-upper.rotation.x-lower.rotation.x-core.rotation.x);
   mesh.rotation.z=(r.archer?-.34:-.21)+.26*reach
  }
 }
}
// Two-link solve in model coordinates. Use the actual lengths in the GLB,
// keeping the off hand on the string and the bow vertical through the draw.
function bowShot(f,t,ramp){
 const rig=f.m.rig,{bones:b,rest,serving,wrist:relaxed,expression}=rig.archer;
 const lift=ramp(0,.21)*(1-ramp(.62,1));
 const draw=ramp(.145,.32),loose=ramp(.38,.42),kick=loose*(1-ramp(.42,.59));
 const curl=ramp(.092,.198)*(1-ramp(.37,.423));
 expression(.79*(1-lift),.23*draw*(1-loose),0,.76*(1-curl)+.22*kick);
 const twist=lift*(.86+.34*draw);
 b.Core.position.set(0,rig.hip-.031*lift,0);b.Core.rotation.set(0,twist,0);
 b.Head.rotation.set(-.046*lift,-twist,-.04*lift);
 b.Pony.rotation.set(-.12*lift,.13*lift,.07*lift);
 b.Sash.rotation.set(-.065*lift,0,.13*lift);
 plantSquad(rig,.16*lift,.063*sin(PI*lift),0,1);
 const Q=T.Quaternion;
 function reach(arm,hand,goal,pole){
  const {upper,lower}=arm;
  const shoulder=upper.position.clone().applyQuaternion(b.Core.quaternion).add(b.Core.position);
  const bow=hand===b.WristR;
  const vertical=new Q().setFromEuler(new T.Euler(-.07*kick,0,bow?-.065:.16));
  if(bow)goal.sub(b.Grip.position.clone().applyQuaternion(vertical));
  const axis=goal.sub(shoulder),h=lower.position.length(),l=hand.position.length();
  const d=clamp(axis.length(),Math.abs(h-l)+.001,h+l-.001);
  axis.normalize();
  const mid=(h*h-l*l+d*d)/(2*d),height=Math.sqrt(Math.max(0,h*h-mid*mid));
  const elbow=axis.clone().multiplyScalar(mid).addScaledVector(pole.addScaledVector(axis,-axis.dot(pole)).normalize(),height);
  const orient=(from,to)=>new Q().setFromUnitVectors(from.clone().normalize(),to.normalize());
  const u=orient(lower.position,elbow.clone()),v=orient(hand.position,axis.multiplyScalar(d).sub(elbow));
  const inverse=b.Core.quaternion.clone().invert();
  upper.quaternion.identity().slerp(inverse.multiply(u),lift);
  lower.rotation.set(arm.rest,0,0);
  lower.quaternion.slerp(u.clone().invert().multiply(v),lift);
  const wrist=v.invert().multiply(vertical);
  hand.quaternion.copy(bow?rest:relaxed);
  hand.quaternion.slerp(wrist,lift)
 }
 reach(rig.arms[0],b.WristR,vec(.105,1.635,.53+.168*draw),vec(-.45,-1,0));
 reach(rig.arms[1],b.Draw,vec(.118+.08*loose,1.678-.067*loose,.385-.294*draw-.16*loose),vec(1,.24,-.7));
 b.Nock.position.copy(serving);
 const bend=.287*draw*(1-loose)-.027*sin(PI*ramp(.42,.48));
 b.TipUpper.rotation.x=-bend;b.TipLower.rotation.x=bend;
 if(lift>0){
  const anchor=b.Draw.getWorldPosition(vec());
  b.Nock.position.lerp(b.Grip.worldToLocal(anchor),ramp(.13,.21)*(1-loose));
  b.Nock.position.z+=.027*sin(PI*ramp(.42,.46))
 }
}
function damagePose(v,t){
 const {m,origin,direction,dead}=v,r=m.rig,hip=r.hip||.92;
 if(r.spine)r.spine.quaternion.identity();
 const ramp=(a,b)=>easeSlope((t-a)/(b-a));
 const shock=ramp(0,dead?.16:.24)*(1-ramp(dead?.22:.26,dead?.51:1));
 const fold=dead?ramp(.11,.64):0;
 const drop=dead?ramp(.24,.72):0;
 const bounce=dead?.043*sin(PI*ramp(.72,.86)):0;
 const side=v.side,front=r.beast;
 if(r.portrait)r.portrait.expression((r.archer?.79:.38)*(1-shock),dead?ramp(.04,.27):shock,0,.76);
 const y=front?Math.min(.23,hip*.54):.195;
 m.position.copy(origin).addScaledVector(direction,shock*.14*(v.force||1)+drop*.19);
 const yaw=Math.atan2(-direction.x,-direction.z);
 m.rotation.y=v.yaw+Math.atan2(sin(yaw-v.yaw),cos(yaw-v.yaw))*ramp(0,.33);
 r.torso.position.set(side*(front?.13:.075)*drop,
  hip+(y-hip)*(.47*fold+.53*drop)+.025*shock+bounce,-.081*shock-(front?.02:.195)*fold);
 r.torso.rotation.set(-.25*shock*Math.sqrt(v.force||1)+(front?.19:-1.54)*drop,side*(.14*shock*(v.force||1)**2+.13*fold),side*(.11*shock+(front&&!r.hover?1.32:.1)*drop));
 if(r.head)r.head.rotation.x=.19*fold-.12*shock;
 if(r.tail)r.tail.rotation.y=side*(.43*drop+.24*shock);
 if(r.hover)r.fly(PI*.5,shock-.35*drop);
 if(!r.maul)for(const arm of r.arms||[]){
  arm.upper.rotation.set(-.61*shock-.14*drop,.14*side*shock,arm.s*((arm.rest?.074:0)+.42*shock+.83*fold));
  arm.lower.rotation.x=(arm.rest||0)*(1-drop)-.53*shock+.12*drop
  if(arm.grip?.wrist){
   const {wrist,neutral}=arm.grip;
   wrist.quaternion.copy(neutral);
   if(dead)wrist.rotateX(-.43*drop)
  }else if((r.unit==='niutou'||/^rank[05]/.test(r.unit))&&arm.grip&&dead){
   const inverse=r.torso.quaternion.clone().multiply(arm.upper.quaternion).multiply(arm.lower.quaternion).invert();
   const axe=r.unit==='niutou';
   const flat=new T.Quaternion().setFromEuler(new T.Euler(-1.54,axe?.23:-.48,0));
   const grip=arm.grip.mesh;grip.rotation.set(arm.grip.lean,axe?-.49:-.24,-.21);
   grip.quaternion.slerp(inverse.multiply(flat),drop)
  }
 }
 plantSquad(r,-.12*shock,.032*shock,fold);
 if(!dead)return;
 if(t>.71){
  // The GLB material is shared with other placements. Fade just this instance.
  if(!v.materials){
   v.materials=new Set();
   m.traverse(o=>{
    if(!o.isMesh||o===m.userData.halo)return;
    if(o.userData.sharedUnit){
     o.material=o.material.clone();o.userData.ownsFinish=true
    }
    for(const material of [o.material].flat()){
     material.transparent=true;material.needsUpdate=true;
     v.materials.add(material)
    }
   })
  }
  for(const mat of v.materials)mat.opacity=1-ramp(.81,1)
 }
 if(t===1)m.visible=false
}
// The dragon breathes along the attack line. The bird releases a fan
// of feathers that bursts across the target column. Rules stay in combat.js.
function beastBreath(start,end,f,world){
 const r=f.m.rig,dragon=r.unit==='rank46',o=new T.Group();
 const palette=dragon?['#daffff','#6be8ff','#427bea']:['#fff1a6','#ff9821','#ec3913'];
 const g=new T.SphereGeometry(1,8,5);
 const mist=new T.InstancedMesh(g,new T.MeshBasicMaterial({
  transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false
 }),126);
 mist.frustumCulled=false;
 o.add(mist);world.add(o);
 const delta=end.clone().sub(start),side=vec(delta.z,0,-delta.x).normalize();
 const target=end.clone();target.y+=f.hitHeight;
 const seed=new T.Object3D();
 for(let i=0;i<mist.count;i++)mist.setColorAt(i,new T.Color(palette[i%3]));
 let origin;
 function pose(t){
  const u=(t-(dragon?.41:.29))/(dragon?.14:.26);
  mist.visible=u>=0&&t<.87;
  if(!mist.visible)return;
  const mouth=r.head.localToWorld(r.breath.clone());
  if(!origin||dragon)origin=mouth;
  const length=dragon&&r.inFormation?3:1;
  const fade=1-easeSlope((t-.63)/.24);
  let count=0;
  for(let i=0;i<126;i++){
   const j=i/126,a=i*2.39996;
   const v=dragon?(u-j*(length+.82))*1.03:u-j*.58;
   if(v<=0||dragon&&v>length)continue;
   if(dragon){
    const tip=target.clone().addScaledVector(delta,Math.min(2,v-1));
    if(v<1)tip.lerpVectors(origin,target,v);
    const width=(.025+.14*Math.min(1,v))*(.35+.65*j);
    seed.position.copy(tip).addScaledVector(side,width*cos(a+t*14));
    seed.position.y+=width*sin(a+t*14)+.051*sin(v*6);
    seed.scale.set(.042,.041,.13+.11*j).multiplyScalar(fade*(.47+.53*sin(i*1.74)**2));
   }else{
    const flight=Math.min(v,1),burst=Math.max(0,v-1);
    seed.position.lerpVectors(origin,target,flight);
    seed.position.y+=.28*sin(PI*flight)+.093*sin(a+flight*7)+burst*(.46*sin(a)-.41*burst);
    seed.position.addScaledVector(side,.19*(i%3-1)*sin(PI*flight));
    seed.position.z+=burst*(i%3-1)*(r.inFormation?1.42:.6);
    seed.scale.set(.032,.027,.147).multiplyScalar(fade*(1-.72*j));
   }
   seed.lookAt(seed.position.clone().add(delta));
   seed.updateMatrix();mist.setMatrixAt(count++,seed.matrix)
  }
  mist.count=count;mist.instanceMatrix.needsUpdate=true
 }
 return {o,pose}
}
function addBlast(start,end,f,world=stage){
 if(f.m.rig.breath)return beastBreath(start,end,f,world);
 if(f.m.rig.weaponArm)return kunlunBlast(start,end,f,world);
 const o=new T.Group(),g=new T.SphereGeometry(1,8,6);
 const mat=new T.MeshBasicMaterial({color:f.sound[0]==='spell'?'#84ffed':'#fff0a6'});
 const hot=new T.MeshBasicMaterial({color:'#ff9338'});
 const aura={rank11:['#ffe881','#fe7936'],rank14:['#e7dfff','#947aff'],rank16:['#b3f8ff','#ffdc86'],
  rank31:['#ceff67','#72922c'],rank33:['#f0d8ff','#a855ee'],rank35:['#ffdae0','#ff7655'],rank55:['#ffda96','#de341f']}[f.m.rig.unit];
 if(aura&&f.projectile){mat.color.set(aura[0]);hot.color.set(aura[1])}
 if(f.m.rig.unit==='rank05'){
  mat.color.set('#ff93ab');hot.color.set('#ffdf8e')
 }
 if(f.tip){
  mat.color.set(f.index?'#fff8dc':'#9261e4');
  hot.color.set(f.index?'#adefff':'#433462')
 }
 for(let i=0;i<30;i++)o.add(new T.Mesh(g,i%3?mat:hot));
 if(f.projectile&&f.m.rig.unit==='rank33'){
  // Eight spokes, with the middle of each silk span drawn inward.
  const silk=new Batch();
  const point=(i,r)=>vec(r*cos(i*PI/4),r*sin(i*PI/4),.19*r*r);
  const link=(a,b)=>silk.bar(a.x,a.y,a.z,b.x,b.y,b.z,.008,'#efdaff');
  for(let i=0;i<8;i++){
   link(vec(),point(i,1));
   for(const r of [.28,.56,.85]){
    const mid=point(i+.5,r*.79);
    link(point(i,r),mid);link(mid,point(i+1,r))
   }
  }
  f.web=silk.mesh();f.web.visible=false;o.add(f.web)
 }
 if(f.projectile&&f.m.rig.unit==='ape'){
  f.rock=new T.Mesh(new T.IcosahedronGeometry(.102,1),new T.MeshStandardMaterial({color:'#695846',roughness:.91,flatShading:true}));
  f.rock.castShadow=true;o.add(f.rock)
 }else if(f.projectile&&f.sound[0]==='arrow'){
  const arrow=new Batch();
  arrow.bar(0,0,-.82,0,0,-.047,.012,'#895126');
  arrow.bar(0,0,-.12,0,0,-.055,.015,'#d4af6a');
  for(const s of [-1,1]){
   arrow.quad([0,0,-.628],[0,.03*s,-.693],[0,.031*s,-.792],[0,0,-.769],'#bb3924');
   for(const side of [-1,1])arrow.tri([0,0,0],[0,.012*s,-.075],[.032*side,0,-.092],'#c9d3dd')
  }
  f.arrow=arrow.mesh();o.add(f.arrow)
 }
 world.add(o);return {o,start,end}
}
// Sample the actual rotating staff instead of drawing a fixed sword arc.
// Keep a short, time-based history even when playback skips a frame.
function weaponTrail(f,t){
 const {bone,point}=f.tip;
 const path=f.trail??=[];
 if(path[0]?.t!==t)path.unshift({t,p:bone.localToWorld(point.clone())});
 while(path.length>2&&path.at(-2).t<t-.135)path.pop();
 const sparks=f.sparks.o.children;
 let j=0;
 for(let i=0;i<sparks.length;i++){
  const spark=sparks[i],age=i/sparks.length,when=t-.135*age;
  while(j+1<path.length&&path[j+1].t>when)j++;
  const a=path[j],b=path[j+1];
  spark.visible=!!b&&t>.16;
  if(!spark.visible)continue;
  spark.position.lerpVectors(a.p,b.p,(a.t-when)/(a.t-b.t));
  spark.scale.setScalar((.018+.024*easeSlope((t-.28)/.19))*(1-age))
 }
}
function animateBlast(f,t){
 if(f.sparks.pose)return f.sparks.pose(t);
 if(f.m.rig.unit==='wolf')return wolfImpact(f,t);
 if(f.tip&&!f.projectile&&t<.55)return weaponTrail(f,t);
 const {o,start,end}=f.sparks;
 const dx=end.x-start.x,dz=end.z-start.z,length=Math.hypot(dx,dz)||1;
 const y=f.m.rig.beast?(f.m.rig.hip+.14):1.36;
 const archery=f.m.rig.archer&&f.arrow;
 const tips=f.projectile&&(f.tip?[f.tip]:f.m.rig.tips);
 const flight=archery?(t-.38)/.17:(t-.29)/.26;
 if(tips&&flight>=0&&!f.origins){
  f.m.updateMatrixWorld(true);
  f.origins=tips.map(({bone,point})=>bone.localToWorld(point.clone()))
 }
 if(f.web){
  f.web.visible=flight>=0&&t<.91;
  if(f.web.visible){
   const u=clamp(flight,0,1),v=clamp((t-.55)/.36,0,1);
   const target=end.clone().add(vec(0,f.hitHeight,0));
   f.web.position.lerpVectors(f.origins[0],target,u);
   f.web.position.y+=.27*sin(PI*u)-.65*v;
   f.web.rotation.set(-1.2*v,Math.atan2(dx,dz),.72*u,'YXZ');
   f.web.scale.setScalar((.024+.56*u+.27*sin(PI*v))*(1-v**3))
  }
 }
 if(archery){
  const {Nock,Grip}=f.m.rig.archer.bones;
  if(flight<0||!f.releasePoint){
   const nock=Nock.getWorldPosition(vec());
   const tip=Grip.localToWorld(vec(.021,.035,.017));
   f.releasePoint=nock.clone().addScaledVector(tip.sub(nock).normalize(),.82*f.m.scale.y);
   f.arrow.position.copy(f.releasePoint);
   f.arrow.quaternion.setFromUnitVectors(vec(0,0,1),tip);
   f.arrow.scale.setScalar(f.m.scale.y)
  }
  f.arrow.visible=t>=.19&&flight<1;
  if(flight>=0){
   const target=end.clone().add(vec(0,f.hitHeight,0));
   f.arrow.position.lerpVectors(f.releasePoint,target,flight);
   f.arrow.position.y+=.16*sin(PI*flight);
   f.arrow.lookAt(f.arrow.position.clone().add(target.sub(f.releasePoint)).add(vec(0,.16*PI*cos(PI*flight),0)))
  }
 }
 else if(f.arrow){
  f.arrow.visible=flight>=0&&flight<1;
  f.arrow.position.lerpVectors(start,end,flight);
  f.arrow.position.y+=y+(f.hitHeight-y)*flight+.27*sin(PI*flight);
  f.arrow.lookAt(f.arrow.position.clone().add(vec(dx,f.hitHeight-y+.27*PI*cos(PI*flight),dz)))
 }
 for(let i=0;i<30;i++){
  const spark=o.children[i],a=i*2.4;
  if(t<.55){
   const u=flight-i*.014;
   spark.visible=!archery&&!f.m.rig.knife&&!f.rock&&u>=0&&(!f.m.rig.beast||f.projectile);
   if(!spark.visible)continue;
   if(f.projectile){
    const width=(1-i/32)*(f.arrow?.026:.099);
    const origin=f.origins?.[i%f.origins.length];
    spark.position.lerpVectors(origin||start,end,u);
    spark.position.y+=(origin?0:y*(1-u))+f.hitHeight*u+.27*sin(PI*u)+width*.46*cos(a);
    if(f.m.rig.unit==='rank35'){
     const phase=i*2.094+u*5.9,radius=.22*sin(PI*u);
     spark.position.x+=radius*dz/length*cos(phase);
     spark.position.z-=radius*dx/length*cos(phase);
     spark.position.y+=radius*sin(phase);
     spark.scale.set(width*.7,width*.7,width*1.7);
     spark.rotation.y=Math.atan2(dx,dz)
    }else if(f.m.rig.unit==='rank05'){
     const curl=.18*sin(PI*u);
     spark.position.x+=curl*cos(a);spark.position.z+=curl*sin(a);
     spark.rotation.set(a+tau*u,a*.43,tau*u);
     spark.scale.set(width*.76,width*.21,width*1.27)
    }else spark.scale.setScalar(width)
   }else{
    const sweep=clamp((u-.34)/.66,0,1);
    const side=f.thrust?0:.54*cos(PI*sweep);
    const d=.42+.45*sweep;
    spark.position.lerpVectors(start,end,d);
    spark.position.x+=side*dz/length;spark.position.z-=side*dx/length;
    spark.position.y+=f.hitHeight+(f.thrust?.02:.62)*(1-sweep);
    spark.scale.setScalar(.039*sin(PI*sweep)*(1-i/32))
   }
  }else{
   const v=clamp((t-.55-i%4*.012)/.36,0,1);
   spark.visible=v>0&&v<1;
   const radius=(.22+.104*(i%6))*v;
   spark.position.set(end.x+radius*cos(a),end.y+f.hitHeight+v*(.28+.16*(i%5))-.84*v*v,end.z+radius*sin(a));
   spark.rotation.set(0,-a,.8-1.52*v);
   spark.scale.set(.109*(1-v),.021*(1-v),.02*(1-v))
  }
 }
}
// A counterattack has its own contact time. Resolve rules once, then play
// the two sets of health changes in the order in which they occurred.
function stageStrike(actor,target,start,hit,walk,march,before,after,counter=false){
 // The longest melee gap is sqrt(2) tiles, the shortest shot is two.
 const m=chars[actor.id],projectile=!!hit&&ranged(actor.f,actor.k)&&start.distanceTo(hit)>spacing*1.5;
 const pace=autoPlay?.48:counter?.77:1;
 const style=m.rig.weaponArm&&kunlunDuration[actor.k];
 const standard=m.rig.knife&&projectile?1230:m.rig.pole?1270:m.rig.wardens?1160:m.rig.unit==='wolf'?692:projectile?(m.rig.archer?1390:738):586;
 const act=(hit?style||m.rig.strikeTime||standard:136)*pace;
 const f={m,walk,march,act,pace,elapsed:0,hit,projectile,impact:false,reactions:[],duration:act};
 if(hit){
  const victim=chars[target.id];
  f.hitHeight=victim.rig.beast?victim.rig.hip+.13:1.03;
  if(m.rig.pole)f.hitHeight=victim.rig.beast?victim.rig.hip+.18:1.27;
  if(style){
   // Low targets present their near shoulder, not the centre of the tile.
   if(!victim.rig.beast)f.hitHeight=kunlunHeight[actor.k];
   else if(!projectile){
    f.hitHeight+=.12;
    f.contactPoint=hit.clone().addScaledVector(start.clone().sub(hit).normalize(),.21)
   }
  }
  f.sound=gameAudio.attack(actor,projectile);
  f.thrust=is(actor,2,5)||is(actor,5,1)||is(actor,1,0);
  if(after[target.id]<before[target.id])f.victim=victim;
  if(m.rig.wardens){
   if(!projectile){
    // Aim at the near shoulder or the crest of the animal's neck.
    const toward=start.clone().sub(hit).normalize();
    f.contactPoint=hit.clone().addScaledVector(toward,victim.rig.beast?.41:.18);
    f.hitHeight+=victim.rig.beast?.3:.34
   }
   f.blows=wardenBlows(f)
  }
  for(const blow of f.blows||[f]){
   blow.sparks=addBlast(start,f.contactPoint||hit,blow);blow.sparks.o.visible=false
  }
 }
 for(const u of BT.us){
  const amount=before[u.id]-after[u.id];
  if(amount<=0)continue;
  const dead=after[u.id]===0;
  const contact=f.blows?wardenLag+.55*(1-wardenLag):.55;
  const delay=u===actor?act*.91:act*contact;
  const duration=(dead?944:294)*pace;
  // Both strikes are queued before the approach has played. On a counter,
  // the target model is still at its pre-march position, not the contact tile.
  const origin=(u===actor?start:u===target?hit:chars[u.id].position).clone();
  const direction=origin.clone().sub(start);
  if(direction.lengthSq()<.01)direction.set(u.s?1:-1,0,0);
  const reaction={m:chars[u.id],origin,direction:direction.normalize(),amount,dead,delay,duration,side:u.id%2?1:-1};
  if(style&&u===target)reaction.force=kunlunForce[actor.k];
  if(style&&actor.k===3&&u===target){
   f.reactions.push({...reaction,dead:false,flinch:true,force:.76,delay:act*swordRise,duration:act*.194})
  }
  if(f.blows&&u===target){
   // Flinch only. Damage text, defeat and retaliation belong to the final blow.
   f.reactions.push({...reaction,dead:false,flinch:true,delay:act*.55*(1-wardenLag),duration:act*.26})
  }
  f.reactions.push(reaction);
  f.duration=Math.max(f.duration,delay+duration)
 }
 fx.push(f)
}
function showHit(v){
 const {m,origin}=v;
 m.userData.reacting=true;v.yaw=m.rotation.y;
 if(v.flinch)return;
 if(v.dead){m.userData.falling=true;m.userData.halo.visible=false}
 const p=project(origin.x,origin.y+m.userData.labelHeight,origin.z);
 const o=document.createElement('div');o.className='float';o.textContent='−'+v.amount;
 o.style.left=p[0]+'px';o.style.top=p[1]+'px';hud.appendChild(o);setTimeout(()=>o.remove(),810)
}
function showPrediction(u,spot){
 const o=get('battleTip');if(!o||!BT||BT.done||combatLock||spellMode||Bphase!=='fight')return;
 if(!o.dataset.base)o.dataset.base=o.textContent;
 // Never clone a live battle's audiovisual callback into a prediction.
 const a=BT.u,copy=structuredClone({...BT,onCast:null}),b=copy.us[u.id],actor=copy.u;
 turnAction(copy,spot,b);
 o.textContent='预计击倒 '+nameOf(u)+' × '+(count(u)-count(b))+'　己方损失 '+(count(a)-count(actor))+' 人'
}
function refineHero(id,k){
 let m=fighter(id,k),b=new Batch(),cream='#faf2ce';
 if(id===4&&k===1){
  let c='#a76335';b.rock(0,1.04,0,.324,.39,.313,c,2);
  b.rock(0,1.08,.158,.269,.242,.223,cream,1);
  for(let a of [-1,1]){
   b.rock(a*.311,1.12,.041,.118,.123,.081,c,1);
   b.rock(a*.104,1.13,.372,.037,.048,.036,umber,1);
   b.bar(a*.222,.79,.03,a*.419,.461,.261,.178,c);
   b.rock(a*.393,.401,.283,.091,.114,.132,cream)
  }
  b.rock(0,.996,.365,.101,.06,.05,umber,1);b.rock(0,1.5,.025,.206,.176,.21,'#83816f',1);
  b.cyl(0,.771,0,.33,.29,.13,crimson);
 }else if(id===4){
  for(let a of [-1,1]){
   b.rock(a*.235,.85,.672,.077,.046,.033,gold,1);
   b.bar(a*.065,.495,.731,a*.071,.638,.723,.043,cream)
  }
 }else{
  if(k===2){b.cyl(-.33,.615,.26,.32,.32,.105,'#804029',12,PI/2,PI/2);b.cyl(-.33,.615,.332,.21,.26,.053,gold,8,PI/2,PI/2)}
  if(k===3||k===5){b.box(0,1.386,.002,.57,.061,.384,gold);b.cyl(0,1.435,0,.148,.254,.161,silk[id])}
  if(k>=4){for(let a of [-1,1])b.cyl(a*.303,.96,.027,.012,.104,.29,gold,6,0,-a*.73)}
  if(k===6){let halo=new T.Mesh(new T.TorusGeometry(.49,.026,8,40),new T.MeshBasicMaterial({color:'#fff199'}));put(halo,0,1.33,-.291,m)}
 }
 if(b.p.length)m.add(b.mesh());return m
}
